use crate::{
    auth::middleware::{bearer_token, validate_access_token},
    AppState,
};
use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        Path, State,
    },
    http::HeaderMap,
    response::IntoResponse,
};
use tracing::{info, warn};

pub async fn ws_live_handler(
    ws: WebSocketUpgrade,
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(token_from_path): Path<String>,
) -> impl IntoResponse {
    info!(
        "ws_live_handler hit: token_path_len={}, auth_header_present={}",
        token_from_path.len(),
        headers.get("authorization").is_some()
    );

    let token = bearer_token(&headers).or(Some(token_from_path));

    let Some(token) = token else {
        warn!("ws_live unauthorized: no token found");
        return axum::http::StatusCode::UNAUTHORIZED.into_response();
    };

    match validate_access_token(&token, &state.config.auth.jwt_secret) {
        Ok(claims) => {
            info!(
                "ws_live authorized: sub={}, role={}, kind={:?}, exp={}",
                claims.sub, claims.role, claims.kind, claims.exp
            );
        }
        Err(_) => {
            warn!("ws_live unauthorized: token validation failed");
            return axum::http::StatusCode::UNAUTHORIZED.into_response();
        }
    }

    info!("ws_live upgrading connection");
    ws.on_upgrade(move |socket| handle_browser(socket, state))
}

async fn handle_browser(mut socket: WebSocket, state: AppState) {
    let mut rx = state.event_tx.subscribe();
    info!("Browser WS connected");

    loop {
        tokio::select! {
            event = rx.recv() => {
                match event {
                    Ok(ev) => {
                        let json = match serde_json::to_string(&*ev) {
                            Ok(j) => j,
                            Err(e) => {
                                warn!("Serialize error: {e}");
                                continue;
                            }
                        };

                        if let Err(e) = socket.send(Message::Text(json.into())).await {
                            warn!("Browser WS send failed: {e}");
                            break;
                        }
                    }
                    Err(tokio::sync::broadcast::error::RecvError::Lagged(n)) => {
                        warn!("Browser WS lagged {n} events");
                    }
                    Err(e) => {
                        warn!("Browser WS recv broadcast error: {e}");
                        break;
                    }
                }
            }
            msg = socket.recv() => {
                match msg {
                    Some(Ok(_)) => {}
                    Some(Err(e)) => {
                        warn!("Browser WS socket recv error: {e}");
                        break;
                    }
                    None => break,
                }
            }
        }
    }

    info!("Browser WS disconnected");
}
