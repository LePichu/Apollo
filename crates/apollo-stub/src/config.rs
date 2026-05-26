use clap::Parser;

#[derive(Parser, Debug, Clone)]
#[command(name = "apollo-stub", about = "Hardware stub for Apollo sensor nodes")]
pub struct Config {
    /// Backend base URL
    #[arg(long, default_value = "http://localhost:8080")]
    pub backend_url: String,

    /// Number of simulated sensor nodes
    #[arg(long, default_value_t = 4)]
    pub nodes: u8,

    /// Telemetry push interval in milliseconds
    #[arg(long, default_value_t = 3000)]
    pub interval_ms: u64,

    /// JWT secret — must match the server config
    #[arg(long, default_value = "supersecret")]
    pub jwt_secret: String,

    /// Node auth token (pre-shared key sent in Authorization header)
    #[arg(long, default_value = "stub-node-psk")]
    pub psk: String,
}
