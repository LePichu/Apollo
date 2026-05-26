use crate::{db, error::AppResult, AppState};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct PatientRow {
    pub id: String,
    pub name: String,
    pub dob: String,
    pub room: String,
    pub admitted_at: String,
}

pub async fn list_patients(state: &AppState) -> AppResult<Vec<PatientRow>> {
    db::query_json(
        &state.db,
        "SELECT Patient {
             id,
             name,
             dob,
             room,
             admitted_at
         }",
        &(),
    )
    .await
}

pub async fn get_patient(state: &AppState, id: &str) -> AppResult<Option<PatientRow>> {
    db::query_json_single(
        &state.db,
        "SELECT Patient {
             id,
             name,
             dob,
             room,
             admitted_at
         }
         FILTER .id = <uuid><str>$0",
        &(id.to_string(),),
    )
    .await
}

#[derive(Deserialize)]
pub struct CreatePatientInput {
    pub name: String,
    pub dob: String,
    pub room: String,
}

pub async fn create_patient(state: &AppState, input: &CreatePatientInput) -> AppResult<PatientRow> {
    db::mutate_json(
        &state.db,
        "SELECT (
             INSERT Patient {
                 name := <str>$0,
                 dob := <cal::local_date><str>$1,
                 room := <str>$2
             }
         ) {
             id,
             name,
             dob,
             room,
             admitted_at
         }",
        &(input.name.clone(), input.dob.clone(), input.room.clone()),
    )
    .await
}

#[derive(Deserialize)]
pub struct UpdatePatientInput {
    pub name: Option<String>,
    pub room: Option<String>,
}

pub async fn update_patient(
    state: &AppState,
    id: &str,
    input: &UpdatePatientInput,
) -> AppResult<PatientRow> {
    db::mutate_json(
        &state.db,
        "SELECT (
             UPDATE Patient
             FILTER .id = <uuid><str>$0
             SET {
                 name := <str>$1 IF <bool>$3 ELSE .name,
                 room := <str>$2 IF <bool>$4 ELSE .room
             }
         ) {
             id,
             name,
             dob,
             room,
             admitted_at
         }",
        &(
            id.to_string(),
            input.name.clone().unwrap_or_default(),
            input.room.clone().unwrap_or_default(),
            input.name.is_some(),
            input.room.is_some(),
        ),
    )
    .await
}

#[derive(Serialize, Deserialize, Debug)]
pub struct NoteRow {
    pub id: String,
    pub created_at: String,
    pub draft: String,
    pub raw_transcript: Option<String>,
    pub verified_at: Option<String>,
}

pub async fn list_notes(state: &AppState, patient_id: &str) -> AppResult<Vec<NoteRow>> {
    db::query_json(
        &state.db,
        "SELECT (SELECT Patient FILTER .id = <uuid><str>$0).notes {
             id,
             created_at,
             draft,
             raw_transcript,
             verified_at
         }",
        &(patient_id.to_string(),),
    )
    .await
}

pub async fn verify_note(
    state: &AppState,
    _patient_id: &str,
    note_id: &str,
    staff_id: &str,
) -> AppResult<()> {
    state
        .db
        .execute(
            "UPDATE ConsultationNote
             FILTER .id = <uuid><str>$0
             SET {
                 verified_at := datetime_current(),
                 verified_by := (
                     SELECT StaffMember
                     FILTER .id = <uuid><str>$1
                     LIMIT 1
                 )
             }",
            &(note_id.to_string(), staff_id.to_string()),
        )
        .await
        .map_err(crate::error::AppError::Database)?;
    Ok(())
}
