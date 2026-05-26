use crate::AppState;
use axum::{
    routing::{get, patch, post},
    Router,
};
use tower_http::{cors::CorsLayer, services::ServeDir};

pub fn build(state: AppState) -> Router {
    let api = Router::new()
        .route("/auth/login", post(crate::auth::handlers::login))
        .route("/auth/refresh", post(crate::auth::handlers::refresh))
        .route(
            "/patients",
            get(crate::patients::handlers::get_all).post(crate::patients::handlers::create),
        )
        .route(
            "/patients/:id",
            get(crate::patients::handlers::get_one).patch(crate::patients::handlers::update),
        )
        .route(
            "/patients/:id/notes",
            get(crate::patients::handlers::get_notes),
        )
        .route(
            "/patients/:id/notes/:nid/verify",
            post(crate::patients::handlers::verify_note_handler),
        )
        .route("/telemetry/:node_id", get(telemetry_handler))
        .route("/nodes", get(nodes_handler))
        .route(
            "/inventory",
            get(crate::inventory::handlers::list).post(crate::inventory::handlers::create),
        )
        .route("/inventory/alerts", get(crate::inventory::handlers::alerts))
        .route(
            "/inventory/reorders",
            get(crate::inventory::handlers::list_reorders_handler),
        )
        .route(
            "/inventory/:id",
            patch(crate::inventory::handlers::update).delete(crate::inventory::handlers::delete),
        )
        .route(
            "/inventory/:id/reorder",
            post(crate::inventory::handlers::reorder),
        )
        .route("/beds", get(crate::assets::handlers::list))
        .route("/beds/:id", patch(crate::assets::handlers::update))
        .route("/coldchain", get(crate::coldchain::handlers::list))
        .route(
            "/coldchain/:id/history",
            get(crate::coldchain::handlers::history),
        )
        .route(
            "/coldchain/:id/thresholds",
            patch(crate::coldchain::handlers::update_thresholds_handler),
        )
        .route(
            "/admin/staff",
            get(crate::admin::handlers::list_staff).post(crate::admin::handlers::create_staff),
        )
        .route(
            "/admin/staff/:id",
            patch(crate::admin::handlers::update_staff)
                .delete(crate::admin::handlers::delete_staff),
        )
        .route("/admin/system", get(crate::admin::handlers::system_status));

    Router::new()
        .nest("/api/v1", api)
        .route("/ws/live/:token", get(crate::ws::client::ws_live_handler))
        .route(
            "/ws/scribe/:patient_id/:token",
            get(crate::ai::ws_scribe::ws_scribe_handler),
        )
        .route("/ws/node", get(crate::ws::node::ws_node_handler))
        .fallback_service(ServeDir::new(&state.config.server.static_dir))
        .layer(CorsLayer::permissive())
        .with_state(state)
}

use crate::{
    auth::middleware::AuthUser,
    db,
    error::{AppError, AppResult},
};
use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct TelemetryQuery {
    pub from: Option<i64>,
    pub to: Option<i64>,
    pub limit: Option<i64>,
}

#[derive(serde::Serialize, serde::Deserialize, Debug)]
struct TelemetryRow {
    pub node_id: String,
    pub ts: String,
    pub temperature_c: f32,
    pub humidity_pct: f32,
}

async fn telemetry_handler(
    _u: AuthUser,
    State(s): State<AppState>,
    Path(node_id): Path<String>,
    Query(q): Query<TelemetryQuery>,
) -> AppResult<Json<Vec<TelemetryRow>>> {
    let limit = q.limit.unwrap_or(100);

    let rows = match (q.from, q.to) {
        (Some(from), Some(to)) => {
            db::query_json(
                &s.db,
                "SELECT TelemetryReading {
                 node_id, ts := <str>.ts, temperature_c, humidity_pct
             }
             FILTER .node_id = <str>$0
                AND .ts >= <datetime>to_datetime(<float64>$1)
                AND .ts <= <datetime>to_datetime(<float64>$2)
             ORDER BY .ts DESC LIMIT <int64>$3",
                &(node_id, from as f64, to as f64, limit),
            )
            .await?
        }
        (Some(from), None) => {
            db::query_json(
                &s.db,
                "SELECT TelemetryReading {
                 node_id, ts := <str>.ts, temperature_c, humidity_pct
             }
             FILTER .node_id = <str>$0
                AND .ts >= <datetime>to_datetime(<float64>$1)
             ORDER BY .ts DESC LIMIT <int64>$2",
                &(node_id, from as f64, limit),
            )
            .await?
        }
        (None, Some(to)) => {
            db::query_json(
                &s.db,
                "SELECT TelemetryReading {
                 node_id, ts := <str>.ts, temperature_c, humidity_pct
             }
             FILTER .node_id = <str>$0
                AND .ts <= <datetime>to_datetime(<float64>$1)
             ORDER BY .ts DESC LIMIT <int64>$2",
                &(node_id, to as f64, limit),
            )
            .await?
        }
        (None, None) => {
            db::query_json(
                &s.db,
                "SELECT TelemetryReading {
                 node_id, ts := <str>.ts, temperature_c, humidity_pct
             }
             FILTER .node_id = <str>$0
             ORDER BY .ts DESC LIMIT <int64>$1",
                &(node_id, limit),
            )
            .await?
        }
    };

    Ok(Json(rows))
}

#[derive(serde::Serialize, serde::Deserialize, Debug)]
pub struct NodeRow {
    pub node_id: String,
    pub room: String,
    pub firmware_version: String,
    pub is_online: bool,
    pub last_seen_text: Option<String>,
    pub temperature_c: Option<f32>,
    pub humidity_pct: Option<f32>,
    pub telemetry_ts_text: Option<String>,
}

async fn nodes_handler(
    u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    if u.0.role != "Admin" {
        return Err(AppError::Forbidden);
    }

    Ok(Json(
        db::query_json::<NodeRow, _>(
            &s.db,
            r#"
            WITH
                N := SensorNode
            SELECT N {
                node_id,
                room,
                firmware_version,
                is_online,
                last_seen_text := (
                    IF EXISTS .last_seen
                    THEN <str>.last_seen
                    ELSE <optional str>{}
                ),
                temperature_c := (
                    SELECT TelemetryReading.temperature_c
                    FILTER TelemetryReading.node_id = N.node_id
                    ORDER BY TelemetryReading.ts DESC
                    LIMIT 1
                ),
                humidity_pct := (
                    SELECT TelemetryReading.humidity_pct
                    FILTER TelemetryReading.node_id = N.node_id
                    ORDER BY TelemetryReading.ts DESC
                    LIMIT 1
                ),
                telemetry_ts_text := (
                    SELECT <str>TelemetryReading.ts
                    FILTER TelemetryReading.node_id = N.node_id
                    ORDER BY TelemetryReading.ts DESC
                    LIMIT 1
                )
            }
            ORDER BY .room THEN .node_id
            "#,
            &(),
        )
        .await?,
    ))
}
