use apollo_common::{NodeMessage, ServerMessage};
use futures::{SinkExt, StreamExt};
use std::sync::{
    atomic::{AtomicU64, Ordering},
    Arc,
};
use tokio::sync::mpsc;
use tokio_tungstenite::{connect_async, tungstenite::Message};
use tracing::{debug, error, info, warn};

use crate::config::Config;

pub async fn run(
    config: Config,
    node_id: String,
    mut rx: mpsc::Receiver<NodeMessage>,
    poll_interval_ms: Arc<AtomicU64>,
    mut shutdown: tokio::sync::watch::Receiver<bool>,
) {
    loop {
        if *shutdown.borrow() {
            break;
        }

        let ws_stream = match connect_async(&config.server.url).await {
            Ok((stream, _)) => {
                info!(url = %config.server.url, "Connected to server");
                stream
            }
            Err(e) => {
                warn!("Connection failed: {e}. Reconnecting in 5s");
                tokio::select! {
                    _ = tokio::time::sleep(std::time::Duration::from_secs(5)) => {}
                    _ = shutdown.changed() => break,
                }
                continue;
            }
        };

        let (mut sink, mut stream) = ws_stream.split();

        let handshake = NodeMessage::Handshake {
            node_id: node_id.clone(),
            room: config.node.room.clone(),
            secret: config.server.secret.clone(),
            firmware_version: env!("CARGO_PKG_VERSION").to_string(),
        };
        if let Err(e) = sink
            .send(Message::Text(
                serde_json::to_string(&handshake).unwrap_or_default().into(),
            ))
            .await
        {
            warn!("Failed to send handshake: {e}. Reconnecting in 5s");
            tokio::time::sleep(std::time::Duration::from_secs(5)).await;
            continue;
        }

        let ack = tokio::time::timeout(std::time::Duration::from_secs(10), stream.next()).await;

        match ack {
            Ok(Some(Ok(Message::Text(txt)))) => match serde_json::from_str::<ServerMessage>(&txt) {
                Ok(ServerMessage::HandshakeAck {
                    poll_interval_ms: ms,
                }) => {
                    poll_interval_ms.store(ms, Ordering::Relaxed);
                    info!(poll_interval_ms = ms, "Handshake acknowledged");
                }
                other => {
                    warn!("Expected HandshakeAck, got: {other:?}. Reconnecting in 5s");
                    tokio::time::sleep(std::time::Duration::from_secs(5)).await;
                    continue;
                }
            },
            _ => {
                warn!("HandshakeAck timeout or error. Reconnecting in 5s");
                tokio::time::sleep(std::time::Duration::from_secs(5)).await;
                continue;
            }
        }

        loop {
            tokio::select! {
                msg = rx.recv() => {
                    match msg {
                        Some(m) => {
                            let txt = match serde_json::to_string(&m) {
                                Ok(t)  => t,
                                Err(e) => { error!("Serialize error: {e}"); continue; }
                            };
                            if let Err(e) = sink.send(Message::Text(txt.into())).await {
                                warn!("WS send error: {e}");
                                break;
                            }
                            debug!("Telemetry sent");
                        }
                        None => {
                            let _ = sink.send(Message::Close(None)).await;
                            return;
                        }
                    }
                }

                msg = stream.next() => {
                    match msg {
                        Some(Ok(Message::Text(txt))) => {
                            match serde_json::from_str::<ServerMessage>(&txt) {
                                Ok(ServerMessage::Reconfigure { poll_interval_ms: ms }) => {
                                    poll_interval_ms.store(ms, Ordering::Relaxed);
                                    info!(poll_interval_ms = ms, "Poll interval reconfigured");
                                }
                                Ok(other) => {
                                    debug!("Unhandled server message: {other:?}");
                                }
                                Err(e) => {
                                    warn!("Failed to parse server message: {e}");
                                }
                            }
                        }
                        Some(Ok(Message::Close(_))) | None => {
                            warn!("Server closed connection. Reconnecting in 5s");
                            break;
                        }
                        Some(Ok(_)) => {}
                        Some(Err(e)) => {
                            warn!("WS error: {e}. Reconnecting in 5s");
                            break;
                        }
                    }
                }

                _ = shutdown.changed() => {
                    info!("Shutdown signal received, closing WebSocket");
                    let _ = sink.send(Message::Close(None)).await;
                    let _ = sink.flush().await;
                    return;
                }
            }
        }

        warn!("Reconnecting in 5s");
        tokio::select! {
            _ = tokio::time::sleep(std::time::Duration::from_secs(5)) => {}
            _ = shutdown.changed() => break,
        }
    }
}
