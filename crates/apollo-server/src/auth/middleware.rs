//! JWT extractor — validates Authorization: Bearer <token> and injects Claims.

use crate::{error::AppError, AppState};
use axum::{
    async_trait,
    extract::{FromRef, FromRequestParts},
    http::{request::Parts, HeaderMap},
};
use jsonwebtoken::{decode, Algorithm, DecodingKey, Validation};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: String,
    pub role: String,
    pub exp: usize,
    pub kind: TokenKind,
}

#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum TokenKind {
    Access,
    Refresh,
}

/// Axum extractor: pulls a valid ACCESS JWT from the Authorization header.
pub struct AuthUser(pub Claims);

#[async_trait]
impl<S> FromRequestParts<S> for AuthUser
where
    AppState: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let token = bearer_token(&parts.headers).ok_or(AppError::Unauthorized)?;
        let app_state = AppState::from_ref(state);
        let claims = validate_access_token(&token, &app_state.config.auth.jwt_secret)?;
        Ok(AuthUser(claims))
    }
}

pub fn bearer_token(headers: &HeaderMap) -> Option<String> {
    let val = headers.get("Authorization")?.to_str().ok()?;
    val.strip_prefix("Bearer ").map(str::to_string)
}

pub fn validate_access_token(token: &str, secret: &str) -> Result<Claims, AppError> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.validate_exp = true;
    let data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &validation,
    )
    .map_err(|_| AppError::Unauthorized)?;

    if data.claims.kind != TokenKind::Access {
        return Err(AppError::Unauthorized);
    }

    Ok(data.claims)
}

pub fn validate_refresh_token(token: &str, secret: &str) -> Result<Claims, AppError> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.validate_exp = true;
    let data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &validation,
    )
    .map_err(|_| AppError::Unauthorized)?;

    if data.claims.kind != TokenKind::Refresh {
        return Err(AppError::Unauthorized);
    }

    Ok(data.claims)
}
