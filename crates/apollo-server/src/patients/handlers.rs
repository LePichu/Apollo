//! HTTP handlers for the /api/v1/patients routes.

use crate::{
    auth::middleware::AuthUser,
    error::{AppError, AppResult},
    patients::queries::{
        create_patient, get_patient, list_notes, list_patients, update_patient, verify_note,
        CreatePatientInput, UpdatePatientInput,
    },
    AppState,
};
use axum::{
    extract::{Path, State},
    Json,
};

pub async fn get_all(
    _user: AuthUser,
    State(state): State<AppState>,
) -> AppResult<impl axum::response::IntoResponse> {
    Ok(Json(list_patients(&state).await?))
}

pub async fn get_one(
    _user: AuthUser,
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> AppResult<impl axum::response::IntoResponse> {
    let patient = get_patient(&state, &id).await?.ok_or(AppError::NotFound)?;
    Ok(Json(patient))
}

pub async fn create(
    user: AuthUser,
    State(state): State<AppState>,
    Json(body): Json<CreatePatientInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    if user.0.role != "Doctor" && user.0.role != "Admin" {
        return Err(AppError::Forbidden);
    }
    Ok(Json(create_patient(&state, &body).await?))
}

pub async fn update(
    user: AuthUser,
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(body): Json<UpdatePatientInput>,
) -> AppResult<impl axum::response::IntoResponse> {
    if user.0.role != "Doctor" && user.0.role != "Nurse" {
        return Err(AppError::Forbidden);
    }
    Ok(Json(update_patient(&state, &id, &body).await?))
}

pub async fn get_notes(
    _user: AuthUser,
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> AppResult<impl axum::response::IntoResponse> {
    Ok(Json(list_notes(&state, &id).await?))
}

pub async fn verify_note_handler(
    user: AuthUser,
    State(state): State<AppState>,
    Path((patient_id, note_id)): Path<(String, String)>,
) -> AppResult<impl axum::response::IntoResponse> {
    if user.0.role != "Doctor" {
        return Err(AppError::Forbidden);
    }
    verify_note(&state, &patient_id, &note_id, &user.0.sub).await?;
    Ok(Json(serde_json::json!({ "ok": true })))
}
