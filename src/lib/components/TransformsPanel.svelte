<script lang="ts">
  import { graph } from "$lib/graph/graph.svelte";
  import { getCurrentUser } from "$lib/auth";
  import TransformButton from "$lib/components/TransformButton.svelte";
  import { Card, IconButton, Separator } from "$lib/components/primitives";
  import { Zap, Clock, CheckCircle2, XCircle, Loader2, RefreshCw } from "lucide-svelte";

  type StageItem = {
    stage: string;
    status: "running" | "done" | "error";
    detail: string;
    duration_ms: number | null;
  };

  type TransformRun = {
    run_id: string;
    node_id: string;
    source_name: string;
    query: string;
    status: string;
    stages: StageItem[];
    created_at: number;
  };

  const WS_BASE_URL = import.meta.env.VITE_OSINT_WS_URL || "ws://localhost:8080/ingest";
  const HTTP_BASE_URL =
    import.meta.env.VITE_OSINT_API_URL ||
    WS_BASE_URL.replace(/^wss:/, "https:").replace(/^ws:/, "http:");

  let showTimeline = $state(false);
  let runs = $state<TransformRun[]>([]);
  let loadingRuns = $state(false);

  const primarySelectedNode = $derived(graph.selectedNodes[0] ?? null);

  const nodesWithActions = $derived(
    graph.selectedNodes
      .map((node) => ({
        node,
        actions: graph.getActionsForNode(node.primaryLabel),
      }))
      .filter((entry) => entry.actions.length > 0),
  );

  async function fetchRuns(nodeId: string) {
    loadingRuns = true;
    try {
      const token = getCurrentUser()?.access_token || "";
      const res = await fetch(`${HTTP_BASE_URL}/transform-runs/${encodeURIComponent(nodeId)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const json = await res.json();
      const data = json?.data ?? json;
      runs = Array.isArray(data?.runs) ? data.runs : [];
    } catch {
      // ignore network errors
    } finally {
      loadingRuns = false;
    }
  }

  $effect(() => {
    if (!showTimeline || !primarySelectedNode) {
      return;
    }
    const nodeId = primarySelectedNode.id;
    fetchRuns(nodeId);

    const token = getCurrentUser()?.access_token || "";
    const ws = new WebSocket(`${WS_BASE_URL}/ws/transforms/${encodeURIComponent(nodeId)}?token=${encodeURIComponent(token)}`);
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        const d = payload?.data;
        if (!d?.run_id) return;
        const idx = runs.findIndex((r) => r.run_id === d.run_id);
        const updated: TransformRun = {
          run_id: d.run_id,
          node_id: nodeId,
          source_name: d.source_name ?? "unknown",
          query: d.query ?? "",
          status: payload.status ?? "RUNNING",
          stages: d.stages ?? [],
          created_at: idx >= 0 ? runs[idx].created_at : Date.now() / 1000,
        };
        if (idx >= 0) {
          runs = runs.map((r, i) => (i === idx ? updated : r));
        } else {
          runs = [updated, ...runs];
        }
      } catch {
        // ignore malformed ws message
      }
    };

    return () => ws.close();
  });

  function formatStageName(stage: string) {
    if (stage === "TOOL_CALL") return "Tool Call";
    if (stage === "PARSING") return "Parse Output";
    if (stage === "SAVING_TO_DB") return "Save to Neo4j";
    return stage;
  }
</script>

<aside class="flex h-full w-72 shrink-0 flex-col border-l border-border bg-background">
  <div class="flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-3">
    <div class="flex items-center gap-2">
      <Zap size={15} class="text-accent-foreground" />
      <span class="text-xs font-bold uppercase tracking-wider text-foreground">
        {showTimeline ? "Timeline" : "Transforms"}
      </span>
    </div>
    <IconButton
      size="xs"
      variant={showTimeline ? "secondary" : "ghost"}
      label={showTimeline ? "Back to Transforms" : "Transform Timeline"}
      onclick={() => (showTimeline = !showTimeline)}
    >
      {#snippet icon()}<Clock />{/snippet}
    </IconButton>
  </div>

  <div class="custom-scrollbar flex-1 overflow-y-auto p-4">
    {#if showTimeline}
      {#if !primarySelectedNode}
        <p class="text-xs text-muted-foreground">
          Select a node to view its transform timeline.
        </p>
      {:else}
        <div class="mb-3 flex items-center justify-between">
          <p class="truncate text-xs font-semibold text-foreground">{primarySelectedNode.label}</p>
          <IconButton
            size="xs"
            variant="ghost"
            label="Refresh timeline"
            onclick={() => fetchRuns(primarySelectedNode.id)}
          >
            {#snippet icon()}<RefreshCw class={loadingRuns ? "animate-spin" : ""} />{/snippet}
          </IconButton>
        </div>

        {#if runs.length === 0 && !loadingRuns}
          <p class="text-xs text-muted-foreground">No transforms run on this node yet.</p>
        {:else}
          <div class="space-y-3">
            {#each runs as run (run.run_id)}
              <Card class="p-2.5 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="truncate font-semibold text-foreground">{run.source_name}</span>
                  <span
                    class="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] {run.status === 'COMPLETED'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : run.status === 'FAILED'
                        ? 'bg-red-500/15 text-red-400'
                        : 'bg-amber-500/15 text-amber-400'}"
                  >
                    {run.status}
                  </span>
                </div>
                <p class="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">{run.query}</p>

                <div class="mt-2 space-y-1.5 border-l border-border pl-2.5">
                  {#each run.stages as st}
                    <div class="flex items-start gap-1.5">
                      {#if st.status === "done"}
                        <CheckCircle2 size={12} class="mt-0.5 shrink-0 text-emerald-400" />
                      {:else if st.status === "error"}
                        <XCircle size={12} class="mt-0.5 shrink-0 text-red-400" />
                      {:else}
                        <Loader2 size={12} class="mt-0.5 shrink-0 animate-spin text-amber-400" />
                      {/if}
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-1">
                          <span class="font-medium text-foreground">{formatStageName(st.stage)}</span>
                          {#if st.duration_ms !== null}
                            <span class="font-mono text-[10px] text-muted-foreground">{st.duration_ms}ms</span>
                          {/if}
                        </div>
                        {#if st.detail}
                          <p class="break-words text-[10px] text-muted-foreground">{st.detail}</p>
                        {/if}
                      </div>
                    </div>
                  {/each}
                </div>
              </Card>
            {/each}
          </div>
        {/if}
      {/if}
    {:else if graph.selectedNodes.length === 0}
      <p class="text-xs text-muted-foreground">
        Select a node to see available transforms.
      </p>
    {:else if nodesWithActions.length === 0}
      <p class="text-xs text-muted-foreground">
        No transforms available for the selected node type.
      </p>
    {:else}
      <div class="space-y-4">
        {#each nodesWithActions as { node, actions }, idx (node.id)}
          {#if idx > 0}
            <Separator />
          {/if}
          <section class="space-y-2">
            <div class="min-w-0">
              <p class="truncate text-xs font-semibold text-foreground">{node.label}</p>
              <p class="truncate font-mono text-[10px] text-accent-foreground/70">{node.primaryLabel}</p>
            </div>
            <div class="grid gap-2">
              {#each actions as action}
                <TransformButton
                  text={action.label}
                  source={action.tool}
                  nodeID={node.id}
                  query={node.properties?.[action.queryField]}
                />
              {/each}
            </div>
          </section>
        {/each}
      </div>
    {/if}
  </div>
</aside>

<style>
  .custom-scrollbar::-webkit-scrollbar { width: 4px; }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }
</style>
