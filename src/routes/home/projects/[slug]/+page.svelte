<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";
  import { listen, type UnlistenFn } from "@tauri-apps/api/event";
  import Toolbar from "$lib/components/Toolbar.svelte";
  import { onMount, onDestroy } from "svelte";
  import Table from "$lib/components/Table.svelte";
  import GraphCanvas from "$lib/components/GraphCanvas.svelte";
  import GraphTabs from "$lib/components/projects/graph/GraphTabs.svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";
  import { graph } from "$lib/graph/graph.svelte";
  import NodeDetails from "$lib/components/NodeDetails.svelte";
  import TransformsPanel from "$lib/components/TransformsPanel.svelte";
  import { IconButton } from "$lib/components/primitives";
  import { CheckCircle2, Loader2, X, XCircle } from "lucide-svelte";
  import { getCurrentUser } from "$lib/auth";

  const projectId = $derived($page.params.slug);

  let isLoading = $state(true);
  let viewMode = $state<"graph" | "table">("graph");
  let isExploreView = $state(false);
  let unlistenMenu: UnlistenFn | null = null;
  let selectedCount = $state(0);
  let activeFilters = $state<string[]>([]);

  let availableLabels = $derived([
    ...new Set(graph.nodes.flatMap((n) => n.labels)),
  ]);

  async function handleDelete() {
    const targetNodes = graph.selectedNodes;
    if (targetNodes.length === 0) return;

    const msg =
      targetNodes.length === 1
        ? `Delete ${targetNodes[0].label || "this node"}?`
        : `Delete ${targetNodes.length} selected nodes?`;

    if (!confirm(msg)) return;

    try {
      const user = getCurrentUser();
      if (!user) {
        await goto("/");
        return;
      }
      isLoading = true;
      const idsToDelete = targetNodes.map((n) => n.id);
      const activeGraphId = graph.activeGraphId ?? projectId;
      await invoke("delete_node_from_graph", {
        userId: String(user.user_id),
        projectId,
        graphId: activeGraphId,
        ids: idsToDelete,
      });
      graph.clearSelection();
      selectedCount = 0;
      await graph.loadData(projectId, activeGraphId);
    } catch (e) {
      console.error("Bulk delete failed:", e);
    } finally {
      isLoading = false;
    }
  }

  async function handleDuplicate() {
    const targetNodes = graph.selectedNodes;
    if (targetNodes.length === 0) return;
    try {
      isLoading = true;
      await graph.duplicateNodes(targetNodes.map((n) => n.id));
    } catch (e) {
      console.error("Duplicate failed:", e);
      alert(typeof e === "string" ? e : "Failed to duplicate node(s)");
    } finally {
      isLoading = false;
    }
  }

  async function handleMoveToGraph(targetGraphId: string) {
    const targetNodes = graph.selectedNodes;
    if (targetNodes.length === 0) return;
    try {
      isLoading = true;
      await graph.moveNodes(
        targetNodes.map((n) => n.id),
        targetGraphId,
      );
      selectedCount = 0;
    } catch (e) {
      console.error("Move failed:", e);
      alert(typeof e === "string" ? e : "Failed to move node(s)");
    } finally {
      isLoading = false;
    }
  }

  async function handleMoveToNewGraph(name: string) {
    const targetNodes = graph.selectedNodes;
    if (targetNodes.length === 0) return;
    isLoading = true;
    try {
      await graph.moveNodesToNewGraph(
        targetNodes.map((n) => n.id),
        name,
      );
      selectedCount = 0;
    } finally {
      isLoading = false;
    }
  }

  async function handleCopyToGraph(targetGraphId: string) {
    const targetNodes = graph.selectedNodes;
    if (targetNodes.length === 0) return;
    try {
      isLoading = true;
      await graph.copyNodes(
        targetNodes.map((n) => n.id),
        targetGraphId,
      );
    } catch (e) {
      console.error("Copy failed:", e);
      alert(typeof e === "string" ? e : "Failed to copy node(s)");
    } finally {
      isLoading = false;
    }
  }

  async function handleCopyToNewGraph(name: string) {
    const targetNodes = graph.selectedNodes;
    if (targetNodes.length === 0) return;
    isLoading = true;
    try {
      await graph.copyNodesToNewGraph(
        targetNodes.map((n) => n.id),
        name,
      );
      selectedCount = 0;
    } finally {
      isLoading = false;
    }
  }

  let elements = $state<{ nodes: any[]; edges: any[] }>({
    nodes: [],
    edges: [],
  });
  let graphCanvas: GraphCanvas | undefined = $state();
  let isSelectMode = $state(false);

  function closeInspector() {
    graph.clearSelection();
    graphCanvas?.unselectAll();
    selectedCount = 0;
  }

  function toggleView() {
    viewMode = viewMode === "graph" ? "table" : "graph";
    if (viewMode === "table") closeInspector();
  }

  function toggleSelectMode() {
    isSelectMode = !isSelectMode;
  }

  async function fetchGraphData() {
    const user = getCurrentUser();
    if (!user) {
      await goto("/");
      return;
    }
    const activeGraphId = graph.activeGraphId ?? projectId;
    if (!activeGraphId) return;
    try {
      isLoading = true;
      await graph.loadData(projectId, activeGraphId);
    } catch (error) {
      console.error("Error fetching graph:", error);
    } finally {
      isLoading = false;
    }
  }

  $effect(() => {
    elements = {
      nodes: graph.elements.nodes,
      edges: graph.elements.edges,
    };
  });

  $effect(() => {
    const graphs = graph.graphs.map((g) => ({ id: g.id, name: g.name }));
    invoke("set_graph_menu", { graphs }).catch((e) => {
      console.error("Failed to update native menu:", e);
    });
  });

  onMount(async () => {
    graph.nodes = [];
    graph.edges = [];
    graph.clearSelection();
    isLoading = true;
    try {
      unlistenMenu = await listen<string>("menu-action", (event) => {
        if (event.payload === "view_explore") {
          isExploreView = true;
          viewMode = "graph";
        } else if (event.payload === "view_standard") {
          isExploreView = false;
        } else if (event.payload.startsWith("open_graph:")) {
          const gid = event.payload.slice("open_graph:".length);
          if (gid) graph.openGraphTab(gid);
        }
      });
    } catch (e) {
      console.error("Failed to listen to native menu:", e);
    }
    try {
      await graph.loadGraphs(projectId);
      if (graph.activeGraphId) {
        await graph.loadData(projectId, graph.activeGraphId);
      }
    } finally {
      isLoading = false;
    }
  });

  onDestroy(() => {
    unlistenMenu?.();
    unlistenMenu = null;
    invoke("clear_graph_menu").catch(() => {});
  });
</script>

<div
  class="w-screen h-screen relative flex flex-col bg-background overflow-hidden"
>
  <div class="shrink-0 z-30">
    <Toolbar
      {isSelectMode}
      {selectedCount}
      selectedNode={graph.selectedNode}
      onToggleView={toggleView}
      onToggleSelect={toggleSelectMode}
      onDuplicate={handleDuplicate}
      onMoveToGraph={handleMoveToGraph}
      onMoveToNewGraph={handleMoveToNewGraph}
      onCopyToGraph={handleCopyToGraph}
      onCopyToNewGraph={handleCopyToNewGraph}
      onDelete={handleDelete}
      availableGraphs={graph.graphs}
      activeGraphId={graph.activeGraphId}
      onReset={() => fetchGraphData()}
      onFit={() => graphCanvas?.fit()}
      onAddNode={() =>
        goto(
          `/home/projects/addNode?projectId=${encodeURIComponent(projectId)}&graphId=${encodeURIComponent(graph.activeGraphId ?? projectId)}`,
        )}
      onSearch={() => goto("search")}
      {availableLabels}
      bind:activeFilters
    />
  </div>

  <div class="relative grow w-full min-h-0 flex overflow-hidden">
    {#if !isExploreView}
      <NodeDetails />
    {/if}

    <GraphTabs hideTabs={isExploreView}>
      <GraphCanvas
        bind:this={graphCanvas}
        {activeFilters}
        {isSelectMode}
        isLoading={isLoading || graph.isLoading}
        hidden={viewMode !== "graph"}
        onSelectionChange={(count) => (selectedCount = count)}
      />

      {#if viewMode === "table"}
        <div class="absolute inset-0 z-10 bg-background">
          <Table bind:data={elements} />
        </div>
      {/if}

      {#if isLoading || graph.isLoading}
        <div
          class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/20"
        >
          <div
            class="w-12 h-12 border-4 border-primary/20 border-t-ring rounded-full animate-spin"
          ></div>
        </div>
      {/if}
    </GraphTabs>

    {#if !isExploreView}
      <TransformsPanel />
    {/if}
  </div>

  {#if !isExploreView}
  <footer class="flex h-8 w-full shrink-0 items-center justify-between gap-3 border-t border-border bg-card px-4 text-xs">
    <div class="flex min-w-0 items-center gap-2">
      {#if graph.transformStatus.status === "running"}
        <Loader2 size={13} class="shrink-0 animate-spin text-amber-400" />
        <span class="shrink-0 font-semibold text-foreground">{graph.transformStatus.source}</span>
        {#if graph.transformStatus.query}
          <span class="shrink-0 font-mono text-[11px] text-muted-foreground">({graph.transformStatus.query})</span>
        {/if}
        {#if graph.transformStatus.stage}
          <span class="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-400">
            {graph.transformStatus.stage === "TOOL_CALL"
              ? "Tool Call"
              : graph.transformStatus.stage === "PARSING"
                ? "Parse Output"
                : graph.transformStatus.stage === "SAVING_TO_DB"
                  ? "Save to Neo4j"
                  : graph.transformStatus.stage}
          </span>
        {/if}
        <span class="truncate text-muted-foreground" title={graph.transformStatus.message}>
          {graph.transformStatus.message}
        </span>
      {:else if graph.transformStatus.status === "completed"}
        <CheckCircle2 size={13} class="shrink-0 text-emerald-400" />
        <span class="shrink-0 font-semibold text-foreground">{graph.transformStatus.source}</span>
        {#if graph.transformStatus.query}
          <span class="shrink-0 font-mono text-[11px] text-muted-foreground">({graph.transformStatus.query})</span>
        {/if}
        <span class="truncate text-emerald-400/90" title={graph.transformStatus.message}>
          {graph.transformStatus.message || "Completed"}
        </span>
      {:else if graph.transformStatus.status === "failed"}
        <XCircle size={13} class="shrink-0 text-red-400" />
        <span class="shrink-0 font-semibold text-foreground">{graph.transformStatus.source}</span>
        {#if graph.transformStatus.query}
          <span class="shrink-0 font-mono text-[11px] text-muted-foreground">({graph.transformStatus.query})</span>
        {/if}
        <span class="truncate text-red-400" title={graph.transformStatus.message}>
          {graph.transformStatus.message || "Failed"}
        </span>
      {:else}
        <span class="h-2 w-2 shrink-0 rounded-full bg-muted-foreground/40"></span>
        <span class="text-muted-foreground">Ready</span>
      {/if}
    </div>

    <div class="flex shrink-0 items-center gap-2">
      {#if graph.isTransformRunning}
        <span class="font-mono text-[10px] text-muted-foreground">1 action in progress</span>
      {:else if graph.transformStatus.status !== "idle"}
        <IconButton
          size="xs"
          variant="ghost"
          label="Clear status"
          onclick={() => graph.clearTransformStatus()}
        >
          {#snippet icon()}<X />{/snippet}
        </IconButton>
      {/if}
    </div>
  </footer>
  {/if}
</div>
