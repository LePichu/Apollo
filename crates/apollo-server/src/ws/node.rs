use crate::AppState;
use apollo_common::{AlertCategory, AlertSeverity, NodeMessage, ServerEvent, ServerMessage};
use axum::extract::ws::{Message, WebSocket};
use axum::extract::{State, WebSocketUpgrade};
use axum::response::IntoResponse;
use futures::{SinkExt, StreamExt};
use std::sync::Arc;
use tracing::{error, info, warn};

pub async fn ws_node_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle(socket, state))
}

async fn handle(socket: WebSocket, state: AppState) {
    let (mut sink, mut stream) = socket.split();

    let (node_id, room, firmware_version) = match stream.next().await {
        Some(Ok(Message::Text(txt))) => match serde_json::from_str::<NodeMessage>(&txt) {
            Ok(NodeMessage::Handshake {
                node_id,
                room,
                secret,
                firmware_version,
            }) => {
                if state.config.nodes.get(&node_id).map(|s| s.as_str()) != Some(secret.as_str()) {
                    warn!(node_id, "Node handshake rejected: bad secret");
                    return;
                }
                (node_id, room, firmware_version)
            }
            _ => {
                warn!("Expected Handshake as first message, closing");
                return;
            }
        },
        _ => return,
    };

    info!(node_id, room, firmware_version, "Node connected");

    let _ = state.db.execute(
        "INSERT SensorNode { node_id := <str>$0, room := <str>$1, firmware_version := <str>$2, is_online := true, last_seen := datetime_current() }
         UNLESS CONFLICT ON .node_id
         ELSE (UPDATE SensorNode SET { room := <str>$1, firmware_version := <str>$2, is_online := true, last_seen := datetime_current() })",
        &(node_id.clone(), room.clone(), firmware_version.clone()),
    ).await;

    let _ = state.event_tx.send(Arc::new(ServerEvent::NodeOnline {
        node_id: node_id.clone(),
        room: room.clone(),
    }));

    state
        .node_count
        .fetch_add(1, std::sync::atomic::Ordering::Relaxed);

    let ack = ServerMessage::HandshakeAck {
        poll_interval_ms: 5000,
    };
    if let Err(e) = sink
        .send(Message::Text(
            serde_json::to_string(&ack).unwrap_or_default().into(),
        ))
        .await
    {
        error!(node_id, "Failed to send HandshakeAck: {e}");
        return;
    }

    while let Some(Ok(msg)) = stream.next().await {
        match msg {
            Message::Text(txt) => match serde_json::from_str::<NodeMessage>(&txt) {
                Ok(NodeMessage::TelemetryReading {
                    node_id: ref nid,
                    ts,
                    temperature_c,
                    humidity_pct,
                }) => {
                    let _ = state.db.execute(
                            "INSERT TelemetryReading { node_id := <str>$0, ts := <datetime>to_datetime(<float64>$1), temperature_c := <float32>$2, humidity_pct := <float32>$3 }",
                            &(nid.clone(), ts as f64 / 1000.0, temperature_c, humidity_pct),
                        ).await;

                    let _ = state.db.execute(
                            "UPDATE SensorNode FILTER .node_id = <str>$0 SET { last_seen := datetime_current() }",
                            &(nid.clone(),),
                        ).await;

                    let _ = state.event_tx.send(Arc::new(ServerEvent::Telemetry {
                        node_id: nid.clone(),
                        ts,
                        temperature_c,
                        humidity_pct,
                    }));
                }

                Ok(NodeMessage::SensorFault {
                    ref node_id,
                    ts,
                    ref sensor,
                    ref description,
                }) => {
                    warn!(node_id, sensor, description, "Sensor fault from node");

                    let _ = state.event_tx.send(Arc::new(ServerEvent::Alert {
                        id: uuid::Uuid::new_v4().to_string(),
                        severity: AlertSeverity::Warning,
                        category: AlertCategory::Sensor,
                        message: format!(
                            "Sensor fault on node {node_id}: {sensor} — {description}"
                        ),
                        ts,
                    }));
                }

                _ => {}
            },
            Message::Close(_) => break,
            _ => {}
        }
    }

    let _ = state
        .db
        .execute(
            "UPDATE SensorNode FILTER .node_id = <str>$0 SET { is_online := false }",
            &(node_id.clone(),),
        )
        .await;

    let _ = state.event_tx.send(Arc::new(ServerEvent::NodeOffline {
        node_id: node_id.clone(),
    }));

    state
        .node_count
        .fetch_sub(1, std::sync::atomic::Ordering::Relaxed);

    info!(node_id, "Node disconnected");
}
