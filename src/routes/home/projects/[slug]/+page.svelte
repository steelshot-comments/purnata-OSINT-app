<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";
  import Toolbar from "$lib/components/Toolbar.svelte";
  import { onMount, onDestroy, tick } from "svelte";
  import type { Core } from "cytoscape";
  import Table from "$lib/components/Table.svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";
  import { graph, createCy, setSelectionMode } from "$lib/graph/graph.svelte";
  import NodeDetails from "$lib/components/NodeDetails.svelte";
  import TransformsPanel from "$lib/components/TransformsPanel.svelte";
  import { getCurrentUser } from "$lib/auth";

  const projectId = $derived($page.params.slug);

  let isLoading = $state(true);
  let viewMode = $state<"graph" | "table">("graph");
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
      await invoke("delete_node_from_graph", {
        userId: String(user.user_id),
        projectId,
        ids: idsToDelete,
      });
      graph.clearSelection();
      selectedCount = 0;
      await graph.loadData(projectId);
      await fetchGraphData();
    } catch (e) {
      console.error("Bulk delete failed:", e);
    } finally {
      isLoading = false;
    }
  }

  let elements = $state<{ nodes: any[]; edges: any[] }>({
    nodes: [],
    edges: [],
  });
  let container = $state<HTMLDivElement | null>(null);
  let isSelectMode = $state(false);
  let cy: Core | null = null;

  function closeInspector() {
    graph.clearSelection();
    cy?.$(":selected").unselect();
  }

  function toggleView() {
    viewMode = viewMode === "graph" ? "table" : "graph";
    if (viewMode === "table") closeInspector();
  }

  function toggleSelectMode() {
    isSelectMode = !isSelectMode;
    setSelectionMode(cy, isSelectMode);
  }

  function updateSelectionCount() {
    if (!cy) return;
    const selected = cy.$(":selected");
    selectedCount = selected.length;
    // Map all selected elements to the global graph state
    graph.selectedNodes = selected.map((node) => node.data());
  }

  async function fetchGraphData() {
    const user = getCurrentUser();
    if (!user) {
      await goto("/");
      return;
    }
    try {
      isLoading = true;
      const data: string = await invoke("fetch_graph", {
        userId: String(user.user_id),
        projectId,
      });
      const graphData = JSON.parse(data);
      graph.nodes=graphData.nodes;
      graph.edges=graphData.edges;

      const newElements = { nodes: [], edges: [] };

      graphData.nodes.forEach((node: any) => {
        newElements.nodes.push({
          group: "nodes",
          data: {
            id: node.id,
            label: node.properties.name || node.labels[0] || node.id,
            primaryLabel: node.labels[0],
            properties: node.properties || {},
          },
          classes: node.labels.join(" "),
        });
      });

      graphData.edges.forEach((edge: any) => {
        newElements.edges.push({
          group: "edges",
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.rel_type,
            properties: edge.properties,
          },
          classes: edge.rel_type,
        });
      });
      elements = newElements;
    } catch (error) {
      console.error("Error fetching graph:", error);
    } finally {
      isLoading = false;
    }
  }

  $effect(() => {
    if (!container) return;

    if (cy) {
      cy.destroy();
      cy = null;
    }

    if (!graph.elements.nodes.length) return;

    tick().then(() => {
      cy = createCy(container!, graph.elements);
      
      // Re-apply existing filters immediately upon recreation
      applyFilters();

      cy.on("select unselect", () => updateSelectionCount());
      cy.on("tap", (evt) => {
        if (evt.target === cy) {
          graph.clearSelection();
          updateSelectionCount();
        }
      });
    });
  });

  // Effect B: Filtering (Reactive to activeFilters)
  $effect(() => {
    // Dependency: this effect re-runs whenever activeFilters changes
    const _ = activeFilters; 
    applyFilters();
  });

  // Helper function to handle the actual styling
  function applyFilters() {
    if (!cy) return; // The crucial guard

    cy.batch(() => {
      if (activeFilters.length === 0) {
        cy.elements().style("display", "element");
      } else {
        cy.elements().style("display", "none");
        // Selector: matches nodes with ANY of the active labels as classes
        const selector = activeFilters.map((l) => `node.${l}`).join(", ");
        const matchingNodes = cy.$(selector);

        matchingNodes.style("display", "element");
        matchingNodes.connectedEdges().style("display", "element");
      }
    });
  }

  onMount(() => {
    graph.nodes = [];
    graph.edges = [];
    graph.clearSelection();
    graph.loadData(projectId);
    fetchGraphData();
  });

  onDestroy(() => {
    if (cy) cy.destroy();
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
      onDelete={handleDelete}
      onReset={() => fetchGraphData()}
      onFit={() => cy?.fit()}
      onChangeLayout={(n) => cy?.layout({ name: n }).run()}
      onAddNode={() => goto(`/home/projects/addNode?projectId=${encodeURIComponent(projectId)}`)}
      onSearch={() => goto("search")}
      zoomIn={() => cy?.zoom(cy.zoom() * 1.2)}
      zoomOut={() => cy?.zoom(cy.zoom() * 0.8)}
      {availableLabels}
      bind:activeFilters
    />
  </div>

  <div class="relative grow w-full min-h-0 flex overflow-hidden">
    <NodeDetails />

    <div class="relative min-w-0 flex-1 h-full overflow-hidden">
      <div
        bind:this={container}
        class="w-full h-full bg-muted"
        class:hidden={viewMode !== "graph"}
        class:opacity-50={isLoading}
      ></div>

      {#if viewMode === "table"}
        <div class="absolute inset-0 z-10 bg-background">
          <Table bind:data={elements} />
        </div>
      {/if}

      {#if isLoading}
        <div
          class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/20"
        >
          <div
            class="w-12 h-12 border-4 border-primary/20 border-t-ring rounded-full animate-spin"
          ></div>
        </div>
      {/if}
    </div>

    <TransformsPanel />
  </div>
</div>
