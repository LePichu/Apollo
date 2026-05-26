use axum::extract::ws::{Message, WebSocket};
use axum::{
    extract::{Path, State, WebSocketUpgrade},
    response::IntoResponse,
};
use futures::{SinkExt, StreamExt};
use tracing::{error, info};

use crate::ai::{drafter, scribe};
use crate::AppState;

pub async fn ws_scribe_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
    Path(patient_id): Path<String>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle(socket, state, patient_id))
}

async fn handle(socket: WebSocket, state: AppState, patient_id: String) {
    let (mut sender, mut receiver) = socket.split();
    info!("Scribe WS opened for patient {patient_id}");

    while let Some(Ok(msg)) = receiver.next().await {
        let audio_bytes = match msg {
            Message::Binary(b) => b,
            Message::Close(_) => break,
            _ => continue,
        };

        let transcript = match scribe::transcribe(&state, audio_bytes.to_vec()).await {
            Ok(t) => t,
            Err(e) => {
                error!("Transcription error: {e}");
                let _ = sender
                    .send(Message::Text(
                        serde_json::json!({ "error": e.to_string() })
                            .to_string()
                            .into(),
                    ))
                    .await;
                continue;
            }
        };

        let _ = sender
            .send(Message::Text(
                serde_json::json!({ "type": "transcript", "text": transcript })
                    .to_string()
                    .into(),
            ))
            .await;

        let (tok_tx, mut tok_rx) = tokio::sync::mpsc::unbounded_channel::<String>();
        let state_clone = state.clone();
        let transcript_for_draft = transcript.clone();

        let draft_handle = tokio::spawn(async move {
            drafter::draft_note(&state_clone, &transcript_for_draft, move |token| {
                let _ = tok_tx.send(token);
            })
            .await
        });

        while let Some(token) = tok_rx.recv().await {
            let _ = sender
                .send(Message::Text(
                    serde_json::json!({ "type": "token", "text": token })
                        .to_string()
                        .into(),
                ))
                .await;
        }

        let soap = match draft_handle.await {
            Ok(Ok(note)) => note,
            Ok(Err(e)) => {
                error!("Drafter error: {e}");
                let _ = sender
                    .send(Message::Text(
                        serde_json::json!({ "error": e.to_string() })
                            .to_string()
                            .into(),
                    ))
                    .await;
                continue;
            }
            Err(e) => {
                error!("Drafter task panicked: {e}");
                continue;
            }
        };

        let draft_text = format!(
            "Subjective: {}\nObjective: {}\nAssessment: {}\nPlan: {}",
            soap.subjective, soap.objective, soap.assessment, soap.plan
        );

        if let Err(e) = state
            .db
            .execute(
                "INSERT ConsultationNote {
                 patient        := (SELECT Patient FILTER .id = <uuid><str>$0 LIMIT 1),
                 raw_transcript := <str>$1,
                 draft          := <str>$2
             }",
                &(patient_id.clone(), transcript.clone(), draft_text.clone()),
            )
            .await
        {
            error!("Failed to persist ConsultationNote: {e}");
            let _ = sender
                .send(Message::Text(
                    serde_json::json!({ "error": format!("DB persist failed: {e}") })
                        .to_string()
                        .into(),
                ))
                .await;
            continue;
        }

        let _ = sender
            .send(Message::Text(
                serde_json::json!({
                    "type": "done",
                    "draft": draft_text,
                    "soap": {
                        "subjective": soap.subjective,
                        "objective":  soap.objective,
                        "assessment": soap.assessment,
                        "plan":       soap.plan,
                    }
                })
                .to_string()
                .into(),
            ))
            .await;
    }

    info!("Scribe WS closed for patient {patient_id}");
}
