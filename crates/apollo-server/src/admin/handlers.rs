use crate::{
    auth::middleware::AuthUser,
    db,
    error::{AppError, AppResult},
    AppState,
};
use axum::{
    extract::{Path, State},
    Json,
};
use serde::{Deserialize, Serialize};

fn require_admin(role: &str) -> AppResult<()> {
    if role == "Admin" {
        Ok(())
    } else {
        Err(AppError::Forbidden)
    }
}

#[derive(Serialize, Deserialize, Debug)]
pub struct StaffRow {
    pub id: String,
    pub name: String,
    pub username: String,
    pub role: String,
}

pub async fn list_staff(
    u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin(&u.0.role)?;
    Ok(Json(
        db::query_json::<StaffRow, _>(
            &s.db,
            "SELECT StaffMember { id, name, username, role := <str>.role }",
            &(),
        )
        .await?,
    ))
}

#[derive(Deserialize)]
pub struct CreateStaffInput {
    pub name: String,
    pub username: String,
    pub password: String,
    pub role: String,
}

pub async fn create_staff(
    u: AuthUser,
    State(s): State<AppState>,
    Json(b): Json<CreateStaffInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin(&u.0.role)?;
    let hash = bcrypt::hash(&b.password, bcrypt::DEFAULT_COST)
        .map_err(|e| AppError::Internal(e.into()))?;
    Ok(Json(
        db::mutate_json::<StaffRow, _>(
            &s.db,
            "INSERT StaffMember {
             name := <str>$0, username := <str>$1,
             password_hash := <str>$2, role := <Role><str>$3
         } { id, name, username, role := <str>.role }",
            &(b.name, b.username, hash, b.role),
        )
        .await?,
    ))
}

#[derive(Deserialize)]
pub struct UpdateStaffInput {
    pub name: Option<String>,
    pub role: Option<String>,
}

pub async fn update_staff(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
    Json(b): Json<UpdateStaffInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin(&u.0.role)?;
    Ok(Json(
        db::mutate_json::<StaffRow, _>(
            &s.db,
            "UPDATE StaffMember FILTER .id = <uuid><str>$0
         SET {
             name := <str>$1 IF <bool>$3 ELSE .name,
             role := <Role><str>$2 IF <bool>$4 ELSE .role
         } { id, name, username, role := <str>.role }",
            &(
                id,
                b.name.clone().unwrap_or_default(),
                b.role.clone().unwrap_or_default(),
                b.name.is_some(),
                b.role.is_some(),
            ),
        )
        .await?,
    ))
}

pub async fn delete_staff(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin(&u.0.role)?;
    s.db.execute("DELETE StaffMember FILTER .id = <uuid><str>$0", &(id,))
        .await
        .map_err(AppError::Database)?;
    Ok(Json(serde_json::json!({ "ok": true })))
}

#[derive(Serialize)]
pub struct SystemStatus {
    pub uptime_secs: u64,
    pub connected_nodes: usize,
    pub db_ok: bool,
    pub ai_ok: bool,
}

pub async fn system_status(
    u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    require_admin(&u.0.role)?;
    let db_ok =
        s.db.query_required_single::<i64, _>("SELECT 1", &())
            .await
            .is_ok();
    let ai_ok = s
        .http_client
        .get(format!("{}/health", s.config.ai.base_url))
        .send()
        .await
        .map(|r| r.status().is_success())
        .unwrap_or(false);
    Ok(Json(SystemStatus {
        uptime_secs: s.started_at.elapsed().as_secs(),
        connected_nodes: s.node_count.load(std::sync::atomic::Ordering::Relaxed),
        db_ok,
        ai_ok,
    }))
}
