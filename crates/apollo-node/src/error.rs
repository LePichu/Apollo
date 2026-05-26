#[derive(thiserror::Error, Debug)]
pub enum NodeError {
    #[error("I2C error: {0}")]
    I2c(#[from] rppal::i2c::Error),
    #[error("Sensor read failed: {0}")]
    SensorRead(String),
    #[error("WebSocket error: {0}")]
    WebSocket(String),
    #[error("Config error: {0}")]
    Config(#[from] config::ConfigError),
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
}
