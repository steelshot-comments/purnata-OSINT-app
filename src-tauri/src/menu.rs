use serde::Deserialize;
#[cfg(desktop)]
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem, Submenu},
    AppHandle, WebviewWindow,
};

#[derive(Deserialize)]
pub struct GraphMenuItem {
    pub id: String,
    pub name: String,
}

#[tauri::command]
pub fn set_graph_menu(
    app: AppHandle,
    window: WebviewWindow,
    graphs: Option<Vec<GraphMenuItem>>,
) -> Result<(), String> {
    #[cfg(desktop)]
    {
        let standard = MenuItem::with_id(&app, "view_standard", "Standard View", true, None::<&str>)
            .map_err(|e| e.to_string())?;
        let explore = MenuItem::with_id(&app, "view_explore", "Explore View", true, None::<&str>)
            .map_err(|e| e.to_string())?;

        let view_menu = Submenu::with_items(&app, "View", true, &[&standard, &explore])
            .map_err(|e| e.to_string())?;

        let graph_list = graphs.unwrap_or_default();
        if !graph_list.is_empty() {
            let sep = PredefinedMenuItem::separator(&app).map_err(|e| e.to_string())?;
            view_menu.append(&sep).map_err(|e| e.to_string())?;

            for g in graph_list {
                let item = MenuItem::with_id(
                    &app,
                    format!("open_graph:{}", g.id),
                    g.name,
                    true,
                    None::<&str>,
                )
                .map_err(|e| e.to_string())?;
                view_menu.append(&item).map_err(|e| e.to_string())?;
            }
        }

        let menu = Menu::with_items(&app, &[&view_menu]).map_err(|e| e.to_string())?;

        #[cfg(target_os = "macos")]
        app.set_menu(menu).map_err(|e| e.to_string())?;

        #[cfg(not(target_os = "macos"))]
        window.set_menu(menu).map_err(|e| e.to_string())?;
    }

    #[cfg(not(desktop))]
    {
        let _ = (app, window, graphs);
    }

    Ok(())
}

#[tauri::command]
pub fn clear_graph_menu(app: AppHandle, window: WebviewWindow) -> Result<(), String> {
    #[cfg(desktop)]
    {
        #[cfg(target_os = "macos")]
        app.remove_menu().map_err(|e| e.to_string())?;

        #[cfg(not(target_os = "macos"))]
        window.remove_menu().map_err(|e| e.to_string())?;
    }

    #[cfg(not(desktop))]
    {
        let _ = (app, window);
    }

    Ok(())
}
