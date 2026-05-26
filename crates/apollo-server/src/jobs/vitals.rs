//! Triggered inline by ws/node.rs on every TelemetryReading ingestion.
//! Checks humidity and temperature against clinical thresholds.

use crate::AppState;
use apollo_common::{AlertCategory, AlertSeverity, ServerEvent};
use std::sync::Arc;
use uuid::Uuid;

pub async fn check_vitals(
    state: &AppState,
    node_id: &str,
    temperature_c: f32,
    humidity_pct: f32,
    ts: i64,
) {
    let mut alerts = Vec::new();

    if temperature_c > 28.0 {
        alerts.push((
            AlertSeverity::Warning,
            format!("Node {node_id}: temperature {temperature_c:.1}°C above clinical comfort threshold (>28°C)"),
        ));
    } else if temperature_c < 16.0 {
        alerts.push((
            AlertSeverity::Warning,
            format!(
                "Node {node_id}: temperature {temperature_c:.1}°C below clinical standard (<16°C)"
            ),
        ));
    }

    if humidity_pct > 80.0 {
        alerts.push((
            AlertSeverity::Warning,
            format!("Node {node_id}: humidity {humidity_pct:.1}% — mold risk in clinical environment (>80%)"),
        ));
    }

    for (severity, message) in alerts {
        let _ = state.event_tx.send(Arc::new(ServerEvent::Alert {
            id: Uuid::new_v4().to_string(),
            severity,
            category: AlertCategory::Sensor,
            message,
            ts,
        }));
    }
}
