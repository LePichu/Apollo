//! POST /api/v1/auth/login
//! POST /api/v1/auth/refresh

use crate::{
    auth::middleware::{validate_refresh_token, Claims, TokenKind},
    error::{AppError, AppResult},
    AppState,
};
use axum::{extract::State, Json};
use jsonwebtoken::{encode, EncodingKey, Header};
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Deserialize)]
pub struct LoginRequest {
    pub username: String,
    pub password: String,
}

#[derive(Serialize)]
pub struct LoginResponse {
    pub access_token: String,
    pub refresh_token: String,
}

#[derive(Deserialize)]
struct StaffRow {
    id: String,
    password_hash: String,
    role: String,
}

pub async fn login(
    State(state): State<AppState>,
    Json(body): Json<LoginRequest>,
) -> AppResult<Json<LoginResponse>> {
    let result: Vec<StaffRow> = state
        .db
        .query_json(
            "SELECT StaffMember { id, password_hash, role }
             FILTER .username = <str>$0
             LIMIT 1",
            &(body.username.clone(),),
        )
        .await
        .map_err(AppError::Database)
        .and_then(|json| {
            serde_json::from_str(json.as_ref()).map_err(|e| AppError::Internal(e.into()))
        })?;

    let row = result.into_iter().next().ok_or(AppError::Unauthorized)?;

    let valid = bcrypt::verify(&body.password, &row.password_hash)
        .map_err(|e| AppError::Internal(e.into()))?;
    if !valid {
        return Err(AppError::Unauthorized);
    }

    let now = now_secs();
    let access_claims = Claims {
        sub: row.id.to_string(),
        role: row.role.clone(),
        exp: (now + state.config.auth.access_ttl_secs) as usize,
        kind: TokenKind::Access,
    };
    let refresh_claims = Claims {
        sub: row.id.to_string(),
        role: row.role,
        exp: (now + state.config.auth.refresh_ttl_secs) as usize,
        kind: TokenKind::Refresh,
    };

    let key = EncodingKey::from_secret(state.config.auth.jwt_secret.as_bytes());
    let access_token = encode(&Header::default(), &access_claims, &key)
        .map_err(|e| AppError::Internal(e.into()))?;
    let refresh_token = encode(&Header::default(), &refresh_claims, &key)
        .map_err(|e| AppError::Internal(e.into()))?;

    Ok(Json(LoginResponse {
        access_token,
        refresh_token,
    }))
}

#[derive(Deserialize)]
pub struct RefreshRequest {
    pub refresh_token: String,
}

#[derive(Serialize)]
pub struct RefreshResponse {
    pub access_token: String,
}

pub async fn refresh(
    State(state): State<AppState>,
    Json(body): Json<RefreshRequest>,
) -> AppResult<Json<RefreshResponse>> {
    let claims = validate_refresh_token(&body.refresh_token, &state.config.auth.jwt_secret)?;

    let now = now_secs();
    let new_claims = Claims {
        sub: claims.sub,
        role: claims.role,
        exp: (now + state.config.auth.access_ttl_secs) as usize,
        kind: TokenKind::Access,
    };

    let key = EncodingKey::from_secret(state.config.auth.jwt_secret.as_bytes());
    let access_token =
        encode(&Header::default(), &new_claims, &key).map_err(|e| AppError::Internal(e.into()))?;

    Ok(Json(RefreshResponse { access_token }))
}

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs()
}
