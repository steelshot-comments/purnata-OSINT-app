use crate::commands::auth::apply_bearer;
use crate::AppState;
// use serde::{Deserialize, Serialize};

// #[derive(Deserialize, Serialize)]
// #[serde(rename_all = "camelCase")]
// pub struct Project {
//     pub id: i32,
//     pub user_id: i32,
// }

#[tauri::command]
pub async fn get_projects(
    state: tauri::State<'_, AppState>,
    user_id: i32,
) -> Result<serde_json::Value, String> {
    let req = reqwest::Client::new()
        .get(format!("{}/projects/", state.mobile_auth_ip))
        .json(&serde_json::json!({"userID": user_id}));
    let res = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    res.json().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn add_project(
    state: tauri::State<'_, AppState>,
    user_id: i32,
    username: String,
    name: String,
    description: Option<String>,
    visibility: String,
) -> Result<serde_json::Value, String> {
    let req = reqwest::Client::new()
        .post(format!("{}/projects/add", state.mobile_auth_ip))
        .json(&serde_json::json!({
            "userID": user_id,
            "username": username,
            "name": name,
            "description": description,
            "visibility": visibility,
        }));
    let res = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !res.status().is_success() {
        let status = res.status();
        let body = res.text().await.unwrap_or_default();
        return Err(format!("Failed to create project ({}): {}", status, body));
    }

    res.json().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_project(state: tauri::State<'_, AppState>, id: i32) -> Result<(), String> {
    let req = reqwest::Client::new()
        .post(format!("{}/projects/delete", state.mobile_auth_ip))
        .json(&serde_json::json!({"projectID": id}));
    let res = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !res.status().is_success() {
        return Err(format!("Failed to delete project ({})", res.status()));
    }
    Ok(())
}