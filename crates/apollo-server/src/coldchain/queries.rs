use crate::{
    db,
    error::{AppError, AppResult},
    AppState,
};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct ColdChainUnitRow {
    pub id: String,
    pub name: String,
    pub location: String,
    pub min_temp_c: f32,
    pub max_temp_c: f32,
    pub latest_temp: Option<f32>,
}

pub async fn list_units(state: &AppState) -> AppResult<Vec<ColdChainUnitRow>> {
    db::query_json(
        &state.db,
        "SELECT ColdChainUnit {
             id, name, location, min_temp_c, max_temp_c,
             latest_temp := (SELECT .readings ORDER BY .ts DESC LIMIT 1).temp_c
         }",
        &(),
    )
    .await
}

#[derive(Serialize, Deserialize, Debug)]
pub struct ColdChainReadingRow {
    pub ts: String,
    pub temp_c: f32,
}

pub async fn unit_history(
    state: &AppState,
    id: &str,
    _from: Option<i64>,
    _to: Option<i64>,
) -> AppResult<Vec<ColdChainReadingRow>> {
    db::query_json(
        &state.db,
        "SELECT (SELECT ColdChainUnit FILTER .id = <uuid><str>$0).readings
         { ts := <str>.ts, temp_c } ORDER BY .ts",
        &(id.to_string(),),
    )
    .await
}

#[derive(Deserialize)]
pub struct UpdateThresholdsInput {
    pub min_temp_c: f32,
    pub max_temp_c: f32,
}

pub async fn update_thresholds(
    state: &AppState,
    id: &str,
    u: &UpdateThresholdsInput,
) -> AppResult<()> {
    state
        .db
        .execute(
            "UPDATE ColdChainUnit FILTER .id = <uuid><str>$0
         SET { min_temp_c := <float32>$1, max_temp_c := <float32>$2 }",
            &(id.to_string(), u.min_temp_c, u.max_temp_c),
        )
        .await
        .map_err(AppError::Database)?;
    Ok(())
}

pub async fn out_of_range_units(state: &AppState) -> AppResult<Vec<ColdChainUnitRow>> {
    db::query_json(
        &state.db,
        "SELECT ColdChainUnit {
             id, name, location, min_temp_c, max_temp_c,
             latest_temp := (SELECT .readings ORDER BY .ts DESC LIMIT 1).temp_c
         }
         FILTER EXISTS .readings
           AND (
               (SELECT .readings ORDER BY .ts DESC LIMIT 1).temp_c < .min_temp_c
               OR
               (SELECT .readings ORDER BY .ts DESC LIMIT 1).temp_c > .max_temp_c
           )",
        &(),
    )
    .await
}
