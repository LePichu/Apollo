use crate::{error::AppError, AppState};
use futures::StreamExt;
use serde_json::json;

const SYSTEM_PROMPT: &str =
    "You are a clinical documentation assistant. Given the transcript of a \
     doctor-patient consultation, produce a SOAP note as valid JSON with exactly \
     these keys: subjective, objective, assessment, plan. Use concise medical \
     terminology. Output only the JSON object, no preamble, no markdown.";

#[derive(serde::Deserialize)]
pub struct SoapNote {
    pub subjective: String,
    pub objective: String,
    pub assessment: String,
    pub plan: String,
}

pub async fn draft_note<F>(
    state: &AppState,
    transcript: &str,
    on_token: F,
) -> Result<SoapNote, AppError>
where
    F: Fn(String) + Send + 'static,
{
    let body = json!({
        "model":  state.config.ai.llama_model,
        "stream": true,
        "messages": [
            { "role": "system", "content": SYSTEM_PROMPT },
            { "role": "user",   "content": transcript }
        ]
    });

    let resp = state
        .http_client
        .post(format!("{}/v1/chat/completions", state.config.ai.base_url))
        .json(&body)
        .send()
        .await
        .map_err(|e| AppError::AiService(e.to_string()))?;

    if !resp.status().is_success() {
        return Err(AppError::AiService(format!("llama HTTP {}", resp.status())));
    }

    let mut accumulated = String::new();
    let mut stream = resp.bytes_stream();

    while let Some(chunk) = stream.next().await {
        let chunk = chunk.map_err(|e| AppError::AiService(e.to_string()))?;
        let text = String::from_utf8_lossy(&chunk);
        for line in text.lines() {
            let line = line.trim();
            if line == "data: [DONE]" {
                break;
            }
            if let Some(data) = line.strip_prefix("data: ") {
                if let Ok(v) = serde_json::from_str::<serde_json::Value>(data) {
                    if let Some(token) = v["choices"][0]["delta"]["content"].as_str() {
                        accumulated.push_str(token);
                        on_token(token.to_string());
                    }
                }
            }
        }
    }

    serde_json::from_str::<SoapNote>(&accumulated)
        .map_err(|e| AppError::AiService(format!("Invalid SOAP JSON: {e}")))
}
