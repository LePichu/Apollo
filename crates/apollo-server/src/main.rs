//! apollo-server — entry point.
//!
//! Startup sequence:
//! 1. Init tracing
//! 2. Load Config
//! 3. Connect to Gel/EdgeDB
//! 4. Build broadcast channel
//! 5. Build axum Router
//! 6. Spawn background jobs
//! 7. Bind and serve

mod admin;
mod ai;
mod assets;
mod auth;
mod coldchain;
mod config;
mod db;
mod error;
mod inventory;
mod jobs;
mod patients;
mod router;
mod ws;

use std::{
    net::SocketAddr,
    sync::{atomic::AtomicUsize, Arc},
    time::Instant,
};
use tracing::info;
use tracing_subscriber::{fmt, EnvFilter};
use ws::broker::EventSender;

/// Shared application state — cheaply cloneable (all fields are Arc or Copy).
#[derive(Clone)]
pub struct AppState {
    pub config: config::Config,
    pub db: edgedb_tokio::Client,
    pub event_tx: EventSender,
    pub http_client: reqwest::Client,
    pub node_count: Arc<AtomicUsize>,
    pub started_at: Arc<Instant>,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    fmt()
        .json()
        .with_env_filter(EnvFilter::from_default_env())
        .init();

    let cfg = config::Config::load()?;
    info!(port = cfg.server.port, "Configuration loaded");

    let db = {
        let mut builder = edgedb_tokio::Builder::new();
        if let Some(inst) = &cfg.database.instance {
            builder.instance(inst)?;
        } else if let Some(dsn) = &cfg.database.dsn {
            builder.dsn(dsn)?;
        }
        edgedb_tokio::Client::new(&builder.build_env().await?)
    };
    db.ensure_connected().await.map_err(|e| {
        tracing::error!("Cannot connect to Gel/EdgeDB: {e}");
        e
    })?;
    info!("Connected to Gel/EdgeDB");

    let (tx, _rx) = ws::broker::new_channel(512);

    let state = AppState {
        config: cfg.clone(),
        db,
        event_tx: tx,
        http_client: reqwest::Client::new(),
        node_count: Arc::new(AtomicUsize::new(0)),
        started_at: Arc::new(Instant::now()),
    };

    tokio::spawn(jobs::inventory::run(state.clone()));
    tokio::spawn(jobs::coldchain::run(state.clone()));

    let app = router::build(state);

    let addr: SocketAddr = format!("{}:{}", cfg.server.bind_address, cfg.server.port).parse()?;
    info!("Apollo server listening on {addr}");

    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;

    Ok(())
}
