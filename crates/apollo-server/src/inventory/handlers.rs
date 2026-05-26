use crate::{
    auth::middleware::AuthUser,
    error::{AppError, AppResult},
    inventory::queries::*,
    AppState,
};
use axum::{
    extract::{Path, State},
    Json,
};

fn require_admin_or_pharmacist(role: &str) -> AppResult<()> {
    if role == "Admin" || role == "Pharmacist" {
        Ok(())
    } else {
        Err(AppError::Forbidden)
    }
}

pub async fn list(
    _u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    Ok(Json(list_items(&s).await?))
}

pub async fn alerts(
    u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin_or_pharmacist(&u.0.role)?;
    Ok(Json(
        alert_items(&s, s.config.alerts.inventory_expiry_warn_days).await?,
    ))
}

pub async fn create(
    u: AuthUser,
    State(s): State<AppState>,
    Json(b): Json<CreateItemInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin_or_pharmacist(&u.0.role)?;
    Ok(Json(create_item(&s, &b).await?))
}

pub async fn update(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
    Json(b): Json<UpdateItemInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin_or_pharmacist(&u.0.role)?;
    Ok(Json(update_item(&s, &id, &b).await?))
}

pub async fn delete(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
) -> AppResult<impl axum::response::IntoResponse> {
    if u.0.role != "Admin" {
        return Err(AppError::Forbidden);
    }
    delete_item(&s, &id).await?;
    Ok(Json(serde_json::json!({ "ok": true })))
}

pub async fn reorder(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
    Json(b): Json<serde_json::Value>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin_or_pharmacist(&u.0.role)?;
    let qty = b["quantity"].as_i64().unwrap_or(1) as i32;
    Ok(Json(create_reorder(&s, &id, qty).await?))
}

pub async fn list_reorders_handler(
    u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin_or_pharmacist(&u.0.role)?;
    Ok(Json(list_reorders(&s).await?))
}
