mod config;
mod error;
mod sensor;
mod ws;

use apollo_common::NodeMessage;
use std::sync::{
    atomic::{AtomicU64, Ordering},
    Arc,
};
use tokio::sync::mpsc;
use tracing::{debug, info, warn};
use uuid::Uuid;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| tracing_subscriber::EnvFilter::new("info")),
        )
        .compact()
        .init();

    let cfg = config::Config::load().expect("Failed to load /etc/apollo-node/config.toml");

    let id_path = "/etc/apollo-node/id";
    let node_id = match std::fs::read_to_string(id_path) {
        Ok(s) => s.trim().to_string(),
        Err(_) => {
            let id = Uuid::new_v4().to_string();
            std::fs::write(id_path, &id).expect("Failed to write node ID file");
            id
        }
    };

    info!(node_id = %node_id, room = %cfg.node.room, "Node starting");

    let poll_interval_ms = Arc::new(AtomicU64::new(cfg.telemetry.poll_interval_ms));

    let (tx, rx) = mpsc::channel::<NodeMessage>(64);

    let (shutdown_tx, shutdown_rx) = tokio::sync::watch::channel(false);

    let mut sensor = sensor::bme280::Bme280::init(cfg.sensor.i2c_bus, cfg.sensor.bme280_address)
        .expect("Failed to initialise BME280");

    let poll_for_sensor = Arc::clone(&poll_interval_ms);
    let node_id_sensor = node_id.clone();

    let sensor_task = tokio::spawn(async move {
        loop {
            let interval = poll_for_sensor.load(Ordering::Relaxed);
            tokio::time::sleep(std::time::Duration::from_millis(interval)).await;

            match sensor.read() {
                Ok((temp, hum)) => {
                    debug!(temp, humidity = hum, "Telemetry sent");
                    let msg = NodeMessage::TelemetryReading {
                        node_id: node_id_sensor.clone(),
                        ts: chrono::Utc::now().timestamp_millis(),
                        temperature_c: temp,
                        humidity_pct: hum,
                    };
                    if tx.send(msg).await.is_err() {
                        break;
                    }
                }
                Err(e) => {
                    warn!(sensor = "BME280", description = %e, "Sensor fault");
                    let msg = NodeMessage::SensorFault {
                        node_id: node_id_sensor.clone(),
                        ts: chrono::Utc::now().timestamp_millis(),
                        sensor: "BME280".to_string(),
                        description: e.to_string(),
                    };
                    let _ = tx.send(msg).await;
                }
            }
        }
    });

    let ws_task = tokio::spawn(ws::client::run(
        cfg.clone(),
        node_id.clone(),
        rx,
        Arc::clone(&poll_interval_ms),
        shutdown_rx,
    ));

    tokio::select! {
        _ = tokio::signal::ctrl_c() => {
            info!("SIGINT received, shutting down");
        }
        _ = async {
            let mut sig = tokio::signal::unix::signal(
                tokio::signal::unix::SignalKind::terminate()
            ).expect("Failed to register SIGTERM handler");
            sig.recv().await
        } => {
            info!("SIGTERM received, shutting down");
        }
    }

    let _ = shutdown_tx.send(true);

    let _ = tokio::time::timeout(
        std::time::Duration::from_secs(3),
        futures::future::join(sensor_task, ws_task),
    )
    .await;
}
