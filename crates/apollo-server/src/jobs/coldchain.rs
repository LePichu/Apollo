//! Periodic job: checks cold-chain units for out-of-range temperatures.

use crate::AppState;
use apollo_common::{AlertCategory, AlertSeverity, ServerEvent};
use std::{sync::Arc, time::Duration};
use tracing::{error, info};
use uuid::Uuid;

pub async fn run(state: AppState) {
    let interval = Duration::from_secs(state.config.alerts.coldchain_check_interval_secs);
    info!("Cold-chain job started (interval {}s)", interval.as_secs());

    loop {
        tokio::time::sleep(interval).await;

        match crate::coldchain::queries::out_of_range_units(&state).await {
            Ok(units) => {
                for unit in units {
                    let temp = unit.latest_temp.unwrap_or(0.0);
                    let msg = format!(
                        "Cold-chain ALERT: '{}' ({}) — temp {:.1}°C outside [{:.1}, {:.1}]",
                        unit.name, unit.location, temp, unit.min_temp_c, unit.max_temp_c
                    );
                    let _ = state.event_tx.send(Arc::new(ServerEvent::Alert {
                        id: Uuid::new_v4().to_string(),
                        severity: AlertSeverity::Critical,
                        category: AlertCategory::ColdChain,
                        message: msg,
                        ts: chrono::Utc::now().timestamp_millis(),
                    }));
                }
            }
            Err(e) => error!("Cold-chain job query error: {e}"),
        }
    }
}
