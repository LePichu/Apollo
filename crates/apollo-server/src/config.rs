//! Config — parsed from /etc/apollo/config.toml (falls back to ./.config.toml).

use serde::Deserialize;
use std::collections::HashMap;

#[derive(Debug, Deserialize, Clone)]
pub struct Config {
    pub server: ServerConfig,
    pub database: DatabaseConfig,
    pub ai: AiConfig,
    pub auth: AuthConfig,
    pub nodes: HashMap<String, String>,
    pub alerts: AlertsConfig,
}

#[derive(Debug, Deserialize, Clone)]
pub struct ServerConfig {
    pub bind_address: String,
    pub port: u16,
    pub static_dir: String,
}

#[derive(Debug, Deserialize, Clone)]
pub struct DatabaseConfig {
    pub dsn: Option<String>,
    pub instance: Option<String>,
}

#[derive(Debug, Deserialize, Clone)]
pub struct AiConfig {
    pub base_url: String,
    pub whisper_url: String,
    pub llama_model: String,
    pub whisper_model: String,
}

#[derive(Debug, Deserialize, Clone)]
pub struct AuthConfig {
    pub jwt_secret: String,
    pub access_ttl_secs: u64,
    pub refresh_ttl_secs: u64,
}

#[derive(Debug, Deserialize, Clone)]
pub struct AlertsConfig {
    pub inventory_expiry_warn_days: i64,
    pub inventory_low_stock_check_interval_secs: u64,
    pub coldchain_check_interval_secs: u64,
}

impl Config {
    pub fn load() -> anyhow::Result<Self> {
        let cfg = config::Config::builder()
            .add_source(config::File::with_name("/etc/apollo/config").required(false))
            .add_source(config::File::with_name("config").required(false))
            .add_source(config::Environment::with_prefix("APOLLO"))
            .build()?;

        Ok(cfg.try_deserialize()?)
    }
}
