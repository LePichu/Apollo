use crate::{error::AppError, AppState};
use reqwest::multipart;

pub async fn transcribe(state: &AppState, audio_wav: Vec<u8>) -> Result<String, AppError> {
    let part = multipart::Part::bytes(audio_wav)
        .file_name("audio.wav")
        .mime_str("audio/wav")
        .map_err(|e| AppError::AiService(e.to_string()))?;

    let form = multipart::Form::new()
        .part("file", part)
        .text("model", state.config.ai.whisper_model.clone());

    let resp = state
        .http_client
        .post(format!(
            "{}/v1/audio/transcriptions",
            state.config.ai.whisper_url
        ))
        .multipart(form)
        .timeout(std::time::Duration::from_secs(30))
        .send()
        .await
        .map_err(|e| AppError::AiService(e.to_string()))?;

    if !resp.status().is_success() {
        return Err(AppError::AiService(format!(
            "whisper HTTP {}",
            resp.status()
        )));
    }

    let body: serde_json::Value = resp
        .json()
        .await
        .map_err(|e| AppError::AiService(e.to_string()))?;

    Ok(body["text"].as_str().unwrap_or("").to_string())
}
