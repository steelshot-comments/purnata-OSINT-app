use crate::Serialize;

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
) -> Result<String, String> {
    let payload = BasePayload {
        user_id,
        graph_id: project_id.clone(),
        project_id,
    };

    let response = reqwest::Client::new()
        .get(format!("{}/graph", state.mobile_neo4j_api))
        .json(&payload)
        .header("Content-Type", "application/json")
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
    label: String, // Incoming from Svelte
    properties: HashMap<String, String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();

    let base = BasePayload {
        user_id,
        graph_id: project_id.clone(),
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

    let response = client
        .post(format!("{}/add-node", state.mobile_neo4j_api))
        .json(&payload)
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
    ids: Vec<String>,
) -> Result<String, String> {
    let client = reqwest::Client::new();

    // let uuid_list: Vec<Uuid> = ids
    //     .iter()
    //     .map(|id| Uuid::parse_str(id).map_err(|_| format!("Invalid UUID format: {}", id)))
    //     .collect::<Result<Vec<Uuid>, String>>()?;
    
    let payload = serde_json::json!({
        "user_id": user_id,
        "graph_id": project_id,
        "project_id": project_id,
        "ids": ids
    });

    
    let url = format!("{}/delete-node", state.mobile_neo4j_api.trim_end_matches('/'));

    let response = client
        .delete(url)
        .json(&payload)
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
pub async fn clone_node(state: tauri::State<'_, AppState>, id: String) -> Result<(), String> {
    reqwest::Client::new()
        .put(format!("{}/clone-node", state.mobile_neo4j_api))
        .json(&serde_json::json!({ "id": id }))
        .send()
        .await
        .map_err(|e| e.to_string())?;
    Ok(())
}
