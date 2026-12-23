use crate::commands::auth::apply_bearer;
use crate::AppState;

#[tauri::command]
pub async fn run_transform(
    state: tauri::State<'_, AppState>,
    source: String,
    node_id: String,
    query: String,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
) -> Result<(), String> {
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());
    let req = reqwest::Client::new()
        .post(format!("{}/run/{}", state.osint_api_url, source))
        .json(&serde_json::json!({
            "query": query,
            "node_id": node_id,
            "user_id": user_id,
            "project_id": project_id,
            "graph_id": effective_graph_id,
        }));
    let res = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !res.status().is_success() {
        let status = res.status();
        let body = res.text().await.unwrap_or_default();
        return Err(format!("Transform request failed ({}): {}", status, body));
    }
    Ok(())
}

#[tauri::command]
pub async fn get_action_map(state: tauri::State<'_, AppState>) -> Result<String, String> {
    let url = format!("{}/action-map", state.osint_api_url);
    let req = reqwest::Client::new().get(url);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    response.text().await.map_err(|e| e.to_string())
}