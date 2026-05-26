use crate::{
    assets::queries::*,
    auth::middleware::AuthUser,
    error::{AppError, AppResult},
    AppState,
};
use axum::{
    extract::{Path, State},
    Json,
};

pub async fn list(
    _u: AuthUser,
    State(s): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    Ok(Json(list_beds(&s).await?))
}

pub async fn update(
    u: AuthUser,
    State(s): State<AppState>,
    Path(id): Path<String>,
    Json(b): Json<UpdateBedInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    if u.0.role != "Nurse" && u.0.role != "Admin" {
        return Err(AppError::Forbidden);
    }

    Ok(Json(update_bed(&s, &id, &b).await?))
}
