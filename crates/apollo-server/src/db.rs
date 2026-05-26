//! Thin helpers around edgedb-tokio that deserialise query results via
//! `edgedb_protocol::model::Json` → serde_json → our own structs.
//!
//! edgedb-tokio 0.5 only implements QueryResult for a fixed set of scalar
//! types plus types that derive `edgedb_derive::Queryable`. Rather than
//! annotating every row struct with a proc-macro that generates EdgeDB-specific
//! field accessors, we ask EdgeDB to return JSON and deserialise on our side.

use crate::error::{AppError, AppResult};
use edgedb_protocol::model::Json as EdbJson;

/// Wraps the query in `SELECT <json>array_agg(...)` and deserialises to Vec<T>.
pub async fn query_json<T, A>(
    client: &edgedb_tokio::Client,
    query: &str,
    args: &A,
) -> AppResult<Vec<T>>
where
    T: serde::de::DeserializeOwned,
    A: edgedb_protocol::query_arg::QueryArgs,
{
    let wrapped = format!("SELECT <json>array_agg(({query}))");
    let raw: EdbJson = client
        .query_required_single(&wrapped, args)
        .await
        .map_err(AppError::Database)?;

    serde_json::from_str(raw.as_ref()).map_err(|e| AppError::Internal(e.into()))
}

/// Returns Option<T> — None when no row matched.
pub async fn query_json_single<T, A>(
    client: &edgedb_tokio::Client,
    query: &str,
    args: &A,
) -> AppResult<Option<T>>
where
    T: serde::de::DeserializeOwned,
    A: edgedb_protocol::query_arg::QueryArgs,
{
    let wrapped = format!("SELECT <json>({query} LIMIT 1)");
    let raw: Option<EdbJson> = client
        .query_single(&wrapped, args)
        .await
        .map_err(AppError::Database)?;

    match raw {
        None => Ok(None),
        Some(j) => serde_json::from_str(j.as_ref())
            .map(Some)
            .map_err(|e| AppError::Internal(e.into())),
    }
}

/// For INSERT/UPDATE that return a single shaped object.
pub async fn mutate_json<T, A>(client: &edgedb_tokio::Client, query: &str, args: &A) -> AppResult<T>
where
    T: serde::de::DeserializeOwned,
    A: edgedb_protocol::query_arg::QueryArgs,
{
    let wrapped = format!("SELECT <json>({query})");
    let raw: EdbJson = client
        .query_required_single(&wrapped, args)
        .await
        .map_err(AppError::Database)?;

    serde_json::from_str(raw.as_ref()).map_err(|e| AppError::Internal(e.into()))
}
