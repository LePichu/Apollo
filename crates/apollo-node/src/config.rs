use serde::Deserialize;

#[derive(Deserialize, Debug, Clone)]
pub struct Config {
    pub server: ServerConfig,
    pub node: NodeConfig,
    pub sensor: SensorConfig,
    pub telemetry: TelemetryConfig,
}

#[derive(Deserialize, Debug, Clone)]
pub struct ServerConfig {
    pub url: String,
    pub secret: String,
}

#[derive(Deserialize, Debug, Clone)]
pub struct NodeConfig {
    pub room: String,
}

#[derive(Deserialize, Debug, Clone)]
pub struct SensorConfig {
    pub i2c_bus: u8,
    pub bme280_address: u16,
}

#[derive(Deserialize, Debug, Clone)]
pub struct TelemetryConfig {
    pub poll_interval_ms: u64,
}

impl Config {
    pub fn load() -> Result<Self, config::ConfigError> {
        config::Config::builder()
            .add_source(config::File::with_name("/etc/apollo-node/config"))
            .build()?
            .try_deserialize()
    }
}
