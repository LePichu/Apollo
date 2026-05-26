use crate::AppState;
use apollo_common::{AlertCategory, AlertSeverity, ServerEvent};
use std::{sync::Arc, time::Duration};
use tracing::{error, info};
use uuid::Uuid;

pub async fn run(state: AppState) {
    let interval = Duration::from_secs(state.config.alerts.inventory_low_stock_check_interval_secs);
    info!("Inventory job started (interval {}s)", interval.as_secs());

    loop {
        tokio::time::sleep(interval).await;

        match crate::inventory::queries::alert_items(
            &state,
            state.config.alerts.inventory_expiry_warn_days,
        )
        .await
        {
            Ok(items) => {
                for item in items {
                    let _ = state.event_tx.send(Arc::new(ServerEvent::Alert {
                        id: Uuid::new_v4().to_string(),
                        severity: AlertSeverity::Warning,
                        category: AlertCategory::Inventory,
                        message: format!(
                            "Inventory alert: '{}' — qty {}, expires {:?}",
                            item.name, item.quantity, item.expiry_date
                        ),
                        ts: chrono::Utc::now().timestamp_millis(),
                    }));

                    if let (Some(rq), Some(threshold)) =
                        (item.reorder_quantity, item.reorder_threshold)
                    {
                        if item.quantity <= threshold
                            && !crate::inventory::queries::pending_reorder_exists(&state, &item.id)
                                .await
                        {
                            match crate::inventory::queries::create_reorder(&state, &item.id, rq)
                                .await
                            {
                                Ok(_) => info!("Auto-created reorder for '{}'", item.name),
                                Err(e) => error!("Auto-reorder failed for '{}': {e}", item.name),
                            }
                        }
                    }
                }
            }
            Err(e) => error!("Inventory job query error: {e}"),
        }
    }
}
