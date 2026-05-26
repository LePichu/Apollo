mod config;
mod node;

use clap::Parser;
use config::Config;
use node::{run_node, SimNode};
use tracing::info;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "apollo_stub=info".parse().unwrap()),
        )
        .init();

    let cfg = Config::parse();

    info!(
        nodes = cfg.nodes,
        backend = %cfg.backend_url,
        interval_ms = cfg.interval_ms,
        "apollo-stub starting"
    );

    let handles: Vec<_> = (0..cfg.nodes)
        .map(|i| {
            let node = SimNode::new(i);
            let backend = cfg.backend_url.clone();
            let psk = cfg.psk.clone();
            let interval_ms = cfg.interval_ms;

            info!(node_id = %node.node_id, room = %node.room, "spawning node");

            tokio::spawn(run_node(node, backend, psk, interval_ms))
        })
        .collect();

    futures::future::join_all(handles).await;
}
