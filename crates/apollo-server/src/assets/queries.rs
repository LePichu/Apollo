use crate::{db, error::AppResult, AppState};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct BedRow {
    pub id: String,
    pub room: String,
    pub bed_id: String,
    pub status_text: String,
    pub patient_id: Option<String>,
    pub admitted_at_text: Option<String>,
    pub predicted_discharge_text: Option<String>,
}

pub async fn list_beds(state: &AppState) -> AppResult<Vec<BedRow>> {
    db::query_json(
        &state.db,
        r#"
        SELECT BedAsset {
            id,
            room,
            bed_id,
            status_text := <str>.status,
            patient_id := (
                IF EXISTS .patient
                THEN <str>.patient.id
                ELSE <optional str>{}
            ),
            admitted_at_text := (
                IF EXISTS .admitted_at
                THEN <str>.admitted_at
                ELSE <optional str>{}
            ),
            predicted_discharge_text := (
                IF EXISTS .predicted_discharge
                THEN <str>.predicted_discharge
                ELSE <optional str>{}
            )
        }
        "#,
        &(),
    )
    .await
}

#[derive(Deserialize)]
pub struct UpdateBedInput {
    pub status: Option<String>,
    pub patient_id: Option<String>,
    pub predicted_discharge: Option<String>,
}

pub async fn update_bed(state: &AppState, id: &str, u: &UpdateBedInput) -> AppResult<BedRow> {
    db::mutate_json(
        &state.db,
        r#"
        SELECT (
            UPDATE BedAsset
            FILTER .id = <uuid><str>$0
            SET {
                status := <default::BedStatus><str>$1 IF <bool>$2 ELSE .status,
                patient := (
                    SELECT Patient
                    FILTER .id = <uuid><str>$3
                    LIMIT 1
                ) IF <bool>$4 ELSE .patient,
                predicted_discharge := (
                    <datetime><str>$5
                ) IF <bool>$6 ELSE .predicted_discharge
            }
        ) {
            id,
            room,
            bed_id,
            status_text := <str>.status,
            patient_id := (
                IF EXISTS .patient
                THEN <str>.patient.id
                ELSE <optional str>{}
            ),
            admitted_at_text := (
                IF EXISTS .admitted_at
                THEN <str>.admitted_at
                ELSE <optional str>{}
            ),
            predicted_discharge_text := (
                IF EXISTS .predicted_discharge
                THEN <str>.predicted_discharge
                ELSE <optional str>{}
            )
        }
        "#,
        &(
            id.to_string(),
            u.status.clone().unwrap_or_default(),
            u.status.is_some(),
            u.patient_id.clone().unwrap_or_default(),
            u.patient_id.is_some(),
            u.predicted_discharge.clone().unwrap_or_default(),
            u.predicted_discharge.is_some(),
        ),
    )
    .await
}
