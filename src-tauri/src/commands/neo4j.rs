use crate::Serialize;

use crate::commands::auth::apply_bearer;
use crate::AppState;
use std::collections::HashMap;

#[derive(Serialize)]
struct BasePayload {
    user_id: String,
    graph_id: String,
    project_id: String,
}

#[derive(Serialize)]
struct NodeCreateRequest {
    #[serde(flatten)]
    base: BasePayload,
    nodes: Vec<InternalNodeData>,
}

#[derive(Serialize)]
struct InternalNodeData {
    labels: Vec<String>, // Note: FastAPI uses "labels" (plural)
    properties: HashMap<String, String>,
}

#[derive(Serialize)]
struct DeletePayload {
    label: String,
    id_property: String,
    id_value: String,
}

#[tauri::command]
pub async fn fetch_graph(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
) -> Result<String, String> {
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());
    let payload = BasePayload {
        user_id,
        graph_id: effective_graph_id,
        project_id,
    };

    let req = reqwest::Client::new()
        .get(format!("{}/graph", state.mobile_neo4j_api))
        .json(&payload)
        .header("Content-Type", "application/json");
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Failed to send request: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("API error: {}", response.status()));
    }

    response
        .text()
        .await
        .map_err(|e| format!("Failed to read body: {}", e))
}

#[tauri::command]
pub async fn add_node_to_graph(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
    label: String, // Incoming from Svelte
    properties: HashMap<String, String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());

    let base = BasePayload {
        user_id,
        graph_id: effective_graph_id,
        project_id,
    };

    // Construct the request matching the FastAPI NodeCreateRequest model
    let payload = NodeCreateRequest {
        base,
        nodes: vec![InternalNodeData {
            labels: vec![label],
            properties,
        }],
    };

    let req = client
        .post(format!("{}/add-node", state.mobile_neo4j_api))
        .json(&payload);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Request failed: {}", e))?;

    if response.status().is_success() {
        Ok("Node successfully created in Neo4j".into())
    } else {
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());
        Err(format!("Failed to create node: {}", error_text))
    }
}

#[tauri::command]
pub async fn delete_node_from_graph(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
    ids: Vec<String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());

    // let uuid_list: Vec<Uuid> = ids
    //     .iter()
    //     .map(|id| Uuid::parse_str(id).map_err(|_| format!("Invalid UUID format: {}", id)))
    //     .collect::<Result<Vec<Uuid>, String>>()?;
    
    let payload = serde_json::json!({
        "user_id": user_id,
        "graph_id": effective_graph_id,
        "project_id": project_id,
        "ids": ids
    });

    
    let url = format!("{}/delete-node", state.mobile_neo4j_api.trim_end_matches('/'));

    let req = client.delete(url).json(&payload);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Request failed: {}", e))?;

    if response.status().is_success() {
        Ok(format!("{} nodes successfully deleted", ids.len()))
    } else {
        let status = response.status();
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());
        Err(format!("Delete failed ({}): {}", status, error_text))
    }
}

#[tauri::command]
pub async fn update_node(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
    id: String,
    updates: HashMap<String, String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());
    let url = format!("{}/edit-nodes", state.mobile_neo4j_api.trim_end_matches('/'));
    let payload = serde_json::json!({
        "user_id": user_id,
        "project_id": project_id,
        "graph_id": effective_graph_id,
        "id": id,
        "updates": updates,
    });

    let req = client.put(url).json(&payload);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Request failed: {}", e))?;

    if response.status().is_success() {
        response
            .text()
            .await
            .map_err(|e| format!("Failed to read body: {}", e))
    } else {
        let status = response.status();
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());
        Err(format!("Update failed ({}): {}", status, error_text))
    }
}

#[tauri::command]
pub async fn clone_node(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
    target_graph_id: Option<String>,
    ids: Vec<String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());
    let url = format!("{}/clone-node", state.mobile_neo4j_api.trim_end_matches('/'));
    let mut payload = serde_json::json!({
        "user_id": user_id,
        "project_id": project_id,
        "graph_id": effective_graph_id,
        "ids": ids,
    });
    if let Some(target) = target_graph_id {
        payload["target_graph_id"] = serde_json::Value::String(target);
    }

    let req = client.post(url).json(&payload);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Request failed: {}", e))?;

    if response.status().is_success() {
        response
            .text()
            .await
            .map_err(|e| format!("Failed to read body: {}", e))
    } else {
        let status = response.status();
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());
        Err(format!("Duplicate failed ({}): {}", status, error_text))
    }
}

#[tauri::command]
pub async fn move_nodes(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    graph_id: Option<String>,
    target_graph_id: String,
    ids: Vec<String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();
    let effective_graph_id = graph_id.unwrap_or_else(|| project_id.clone());
    let url = format!("{}/move-nodes", state.mobile_neo4j_api.trim_end_matches('/'));
    let payload = serde_json::json!({
        "user_id": user_id,
        "project_id": project_id,
        "graph_id": effective_graph_id,
        "target_graph_id": target_graph_id,
        "ids": ids,
    });

    let req = client.post(url).json(&payload);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Request failed: {}", e))?;

    if response.status().is_success() {
        response
            .text()
            .await
            .map_err(|e| format!("Failed to read body: {}", e))
    } else {
        let status = response.status();
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());
        Err(format!("Move failed ({}): {}", status, error_text))
    }
}

#[tauri::command]
pub async fn list_graphs(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
) -> Result<String, String> {
    let url = format!(
        "{}/graphs",
        state.mobile_neo4j_api.trim_end_matches('/')
    );
    let req = reqwest::Client::new()
        .get(url)
        .query(&[("user_id", user_id), ("project_id", project_id)]);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Failed to list graphs: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("API error: {}", response.status()));
    }

    response
        .text()
        .await
        .map_err(|e| format!("Failed to read body: {}", e))
}

#[tauri::command]
pub async fn create_graph(
    state: tauri::State<'_, AppState>,
    user_id: String,
    project_id: String,
    name: String,
) -> Result<String, String> {
    let url = format!(
        "{}/graphs",
        state.mobile_neo4j_api.trim_end_matches('/')
    );
    let payload = serde_json::json!({
        "user_id": user_id,
        "project_id": project_id,
        "name": name,
    });
    let req = reqwest::Client::new().post(url).json(&payload);
    let response = apply_bearer(req, &state)
        .send()
        .await
        .map_err(|e| format!("Failed to create graph: {}", e))?;

    if !response.status().is_success() {
        let error_text = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());
        return Err(format!("Failed to create graph: {}", error_text));
    }

    response
        .text()
        .await
        .map_err(|e| format!("Failed to read body: {}", e))
}
