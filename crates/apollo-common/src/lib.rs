use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum NodeMessage {
    Handshake {
        node_id: String,
        room: String,
        secret: String,
        firmware_version: String,
    },
    TelemetryReading {
        node_id: String,
        ts: i64,
        temperature_c: f32,
        humidity_pct: f32,
    },
    SensorFault {
        node_id: String,
        ts: i64,
        sensor: String,
        description: String,
    },
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum ServerMessage {
    HandshakeAck { poll_interval_ms: u64 },
    Reconfigure { poll_interval_ms: u64 },
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum ServerEvent {
    Telemetry {
        node_id: String,
        ts: i64,
        temperature_c: f32,
        humidity_pct: f32,
    },
    SensorFault {
        node_id: String,
        ts: i64,
        sensor: String,
        description: String,
    },
    Alert {
        id: String,
        severity: AlertSeverity,
        category: AlertCategory,
        message: String,
        ts: i64,
    },
    NodeOnline {
        node_id: String,
        room: String,
    },
    NodeOffline {
        node_id: String,
    },
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "snake_case")]
pub enum AlertSeverity {
    Info,
    Warning,
    Critical,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "snake_case")]
pub enum AlertCategory {
    Inventory,
    ColdChain,
    Vitals,
    Sensor,
    System,
}
