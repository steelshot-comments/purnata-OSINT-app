use crate::AppState;

pub fn get_bearer_token(state: &AppState) -> Option<String> {
    state.auth_token.lock().ok().and_then(|g| g.clone())
}

pub fn apply_bearer(req: reqwest::RequestBuilder, state: &AppState) -> reqwest::RequestBuilder {
    if let Some(token) = get_bearer_token(state) {
        req.bearer_auth(token)
    } else {
        req
    }
}

#[tauri::command]
pub fn set_auth_token(state: tauri::State<'_, AppState>, token: Option<String>) {
    if let Ok(mut guard) = state.auth_token.lock() {
        *guard = token.filter(|t| !t.trim().is_empty());
    }
}

#[tauri::command]
pub async fn local_login(
    state: tauri::State<'_, AppState>,
    identifier: String,
    password: String,
) -> Result<serde_json::Value, String> {
    let res = reqwest::Client::new()
        .post(format!("{}/login", state.mobile_auth_ip))
        .json(&serde_json::json!({
            "username": identifier,
            "password": password,
        }))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let status = res.status();
    let data: serde_json::Value = res.json().await.map_err(|e| e.to_string())?;
    if !status.is_success() {
        let msg = data["message"]
            .as_str()
            .or_else(|| data["detail"].as_str())
            .unwrap_or("Login failed");
        return Err(msg.to_string());
    }

    let token = data["data"]["access_token"]
        .as_str()
        .or_else(|| data["access_token"].as_str())
        .map(|s| s.to_string());
    if let Ok(mut guard) = state.auth_token.lock() {
        *guard = token;
    }

    Ok(data)
}

#[tauri::command]
pub async fn local_signup(
    state: tauri::State<'_, AppState>,
    username: String,
    email: String,
    password: String,
) -> Result<serde_json::Value, String> {
    let res = reqwest::Client::new()
        .post(format!("{}/register", state.mobile_auth_ip))
        .json(&serde_json::json!({
            "username": username,
            "email": email,
            "password": password,
        }))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let status = res.status();
    let data: serde_json::Value = res.json().await.map_err(|e| e.to_string())?;
    if !status.is_success() {
        let msg = data["message"]
            .as_str()
            .or_else(|| data["detail"].as_str())
            .unwrap_or("Signup failed");
        return Err(msg.to_string());
    }
    Ok(data)
}

#[tauri::command]
pub async fn logout(state: tauri::State<'_, AppState>) -> Result<(), String> {
    if let Ok(mut guard) = state.auth_token.lock() {
        *guard = None;
    }
    let _ = reqwest::Client::new()
        .post(format!("{}/logout/", state.mobile_auth_ip))
        .send()
        .await;
    Ok(())
}