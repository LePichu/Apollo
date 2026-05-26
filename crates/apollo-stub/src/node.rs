use apollo_common::{NodeMessage, ServerMessage};
use futures::{SinkExt, StreamExt};
use rand::Rng;
use std::time::{SystemTime, UNIX_EPOCH};
use tokio::time::{self, Duration};
use tokio_tungstenite::{
    connect_async,
    tungstenite::{client::IntoClientRequest, Message},
};
use tracing::{info, warn};

#[derive(Debug, Clone)]
pub struct SimNode {
    pub node_id: String,
    pub room: String,
    pub firmware_version: String,
    temp_base: f32,
    hum_base: f32,
}

impl SimNode {
    pub fn new(index: u8) -> Self {
        let mut rng = rand::thread_rng();
        let rooms = [
            "ICU-A", "ICU-B", "Ward-1", "Ward-2", "CCU", "PICU", "ER-1", "ER-2",
        ];
        let room = rooms[index as usize % rooms.len()].to_string();

        Self {
            node_id: format!("stub-node-{:02}", index + 1),
            room,
            firmware_version: "stub-0.1.0".into(),
            temp_base: rng.gen_range(20.0_f32..26.0_f32),
            hum_base: rng.gen_range(40.0_f32..60.0_f32),
        }
    }

    pub fn telemetry_message(&self) -> NodeMessage {
        let mut rng = rand::thread_rng();
        let temperature_c = self.temp_base + rng.gen_range(-1.5_f32..1.5_f32);
        let humidity_pct = (self.hum_base + rng.gen_range(-5.0_f32..5.0_f32)).clamp(20.0, 95.0);

        NodeMessage::TelemetryReading {
            node_id: self.node_id.clone(),
            ts: unix_now_ms(),
            temperature_c: (temperature_c * 10.0).round() / 10.0,
            humidity_pct: (humidity_pct * 10.0).round() / 10.0,
        }
    }

    pub fn handshake_message(&self, psk: &str) -> NodeMessage {
        NodeMessage::Handshake {
            node_id: self.node_id.clone(),
            room: self.room.clone(),
            firmware_version: self.firmware_version.clone(),
            secret: psk.to_string(),
        }
    }
}

fn unix_now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as i64
}

fn ws_url_from_backend(backend: &str) -> String {
    let trimmed = backend.trim_end_matches('/');

    if trimmed.ends_with("/ws/node") {
        trimmed.to_string()
    } else if let Some(rest) = trimmed.strip_prefix("http://") {
        format!("ws://{rest}/ws/node")
    } else if let Some(rest) = trimmed.strip_prefix("https://") {
        format!("wss://{rest}/ws/node")
    } else if trimmed.starts_with("ws://") || trimmed.starts_with("wss://") {
        format!("{trimmed}/ws/node")
    } else {
        format!("ws://{trimmed}/ws/node")
    }
}

pub async fn run_node(node: SimNode, backend: String, psk: String, interval_ms: u64) {
    let ws_url = ws_url_from_backend(&backend);

    loop {
        match run_node_session(&node, &ws_url, &psk, interval_ms).await {
            Ok(()) => warn!(node_id = %node.node_id, "node session ended, reconnecting"),
            Err(e) => warn!(node_id = %node.node_id, err = %e, "node session failed, reconnecting"),
        }

        time::sleep(Duration::from_secs(5)).await;
    }
}

async fn run_node_session(
    node: &SimNode,
    ws_url: &str,
    psk: &str,
    interval_ms: u64,
) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let mut request = ws_url.into_client_request()?;
    request
        .headers_mut()
        .insert("Authorization", format!("Bearer {psk}").parse()?);

    let (ws_stream, _) = connect_async(request).await?;
    let (mut write, mut read) = ws_stream.split();

    let handshake = serde_json::to_string(&node.handshake_message(psk))?;
    write.send(Message::Text(handshake.into())).await?;

    let mut current_interval_ms = interval_ms;

    match time::timeout(Duration::from_secs(10), read.next()).await {
        Ok(Some(Ok(Message::Text(text)))) => match serde_json::from_str::<ServerMessage>(&text)? {
            ServerMessage::HandshakeAck { poll_interval_ms } => {
                current_interval_ms = poll_interval_ms;
                info!(
                    node_id = %node.node_id,
                    room = %node.room,
                    poll_interval_ms,
                    "handshake acknowledged"
                );
            }
            other => {
                warn!(node_id = %node.node_id, msg = ?other, "unexpected first server message");
            }
        },
        Ok(Some(Ok(other))) => {
            warn!(node_id = %node.node_id, frame = ?other, "unexpected non-text handshake response");
        }
        Ok(Some(Err(e))) => return Err(Box::new(e)),
        Ok(None) => return Err("websocket closed before handshake ack".into()),
        Err(_) => return Err("timed out waiting for handshake ack".into()),
    }

    let mut interval = time::interval(Duration::from_millis(current_interval_ms));

    loop {
        tokio::select! {
            _ = interval.tick() => {
                let msg = node.telemetry_message();

                if let NodeMessage::TelemetryReading {
                    temperature_c,
                    humidity_pct,
                    ..
                } = &msg {
                    let text = serde_json::to_string(&msg)?;
                    write.send(Message::Text(text.into())).await?;

                    info!(
                        node_id = %node.node_id,
                        room = %node.room,
                        temp = *temperature_c,
                        hum = *humidity_pct,
                        "telemetry pushed"
                    );
                }
            }

            incoming = read.next() => {
                match incoming {
                    Some(Ok(Message::Text(text))) => {
                        match serde_json::from_str::<ServerMessage>(&text) {
                            Ok(ServerMessage::Reconfigure { poll_interval_ms }) => {
                                info!(
                                    node_id = %node.node_id,
                                    poll_interval_ms,
                                    "received reconfigure"
                                );
                                current_interval_ms = poll_interval_ms;
                                interval = time::interval(Duration::from_millis(current_interval_ms));
                            }
                            Ok(other) => {
                                info!(node_id = %node.node_id, msg = ?other, "received server message");
                            }
                            Err(e) => {
                                warn!(node_id = %node.node_id, err = %e, body = %text, "failed to parse server message");
                            }
                        }
                    }
                    Some(Ok(Message::Ping(payload))) => {
                        write.send(Message::Pong(payload)).await?;
                    }
                    Some(Ok(Message::Pong(_))) => {}
                    Some(Ok(Message::Close(frame))) => {
                        warn!(node_id = %node.node_id, frame = ?frame, "websocket closed by server");
                        break;
                    }
                    Some(Ok(_)) => {}
                    Some(Err(e)) => return Err(Box::new(e)),
                    None => return Err("websocket stream ended".into()),
                }
            }
        }
    }

    Ok(())
}
