<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";
  import { Play } from "lucide-svelte";
  import { Button } from "$lib/components/primitives";
  import { getCurrentUser } from "$lib/auth";
  import { graph } from "$lib/graph/graph.svelte";
  const WS_BASE_URL = import.meta.env.VITE_OSINT_WS_URL;

  let { text, source, query, nodeID } = $props<{
    text: string;
    source: string;
    query: string;
    nodeID: string;
  }>();

  let isLoading = $state(false);
  let wsMessage = $state('');
  let socket: WebSocket | null = null;

  async function startTransform() {
    isLoading = true;
    wsMessage = 'Starting...';

    try {
      const user = getCurrentUser();
      const projectId = graph.currentProjectId;
      if (!user || !projectId) {
        wsMessage = "Missing user or project context";
        isLoading = false;
        return;
      }
      if (!query) {
        wsMessage = "Node is missing required property";
        isLoading = false;
        return;
      }

      // Connect WebSocket before triggering so we don't miss early status updates
      const wsUrl = `${WS_BASE_URL}/ws/transforms/${encodeURIComponent(nodeID)}`;
      socket?.close();
      socket = new WebSocket(wsUrl);

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          wsMessage = payload?.data?.message || payload?.status || event.data;
          if (payload?.status === "completed") {
            isLoading = false;
            socket?.close();
            graph.loadData(projectId);
          }
        } catch {
          wsMessage = event.data;
        }
      };

      socket.onerror = (error) => {
        console.error("WS Error:", error);
        wsMessage = "WebSocket connection failed";
        isLoading = false;
      };

      socket.onclose = () => {
        isLoading = false;
      };

      await invoke("run_transform", {
        source,
        nodeId: nodeID,
        query: String(query),
        userId: String(user.user_id),
        projectId,
      });
    } catch (e) {
      console.error("Transform Error:", e);
      wsMessage = typeof e === "string" ? e : "Transform failed";
      socket?.close();
      isLoading = false;
    }
  }
</script>

<div class="flex flex-col items-center gap-2 rounded-xl border border-border bg-white/5 p-2.5">
  <Button
    variant="accent"
    size="sm"
    fullWidth
    loading={isLoading}
    loadingText="Processing..."
    onclick={startTransform}
  >
    {#snippet leftIcon()}<Play fill="currentColor" />{/snippet}
    {text}
  </Button>

  <span class="w-full truncate text-center text-xs italic text-muted-foreground" title={wsMessage}>
    {wsMessage || (isLoading ? 'Processing...' : source)}
  </span>
</div>
