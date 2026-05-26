use crate::{
    auth::middleware::AuthUser,
    coldchain::queries::*,
    error::{AppError, AppResult},
    AppState,
};
use axum::{
    extract::{Path, Query, State},
    Json,
};
use serde::Deserialize;

#[derive(Deserialize)]
pub struct HistoryParams {
    pub from: Option<i64>,
    pub to: Option<i64>,
}

pub async fn list(
    _u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    Ok(Json(list_units(&s).await?))
}

pub async fn history(
    _u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
    Query(p): Query<HistoryParams>,
) -> AppResult<impl axum::response::IntoResponse> {
    Ok(Json(unit_history(&s, &id, p.from, p.to).await?))
}

pub async fn update_thresholds_handler(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
    Json(b): Json<UpdateThresholdsInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    if u.0.role != "Admin" && u.0.role != "Pharmacist" {
        return Err(AppError::Forbidden);
    }
    update_thresholds(&s, &id, &b).await?;
    Ok(Json(serde_json::json!({ "ok": true })))
}
