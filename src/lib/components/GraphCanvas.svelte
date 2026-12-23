<script lang="ts">
  import { onDestroy, tick, untrack } from "svelte";
  import type { Core } from "cytoscape";
  import { graph, createCy, setSelectionMode } from "$lib/graph/graph.svelte";
  import { IconButton, Separator } from "$lib/components/primitives";
  import {
    LayoutGrid,
    Network,
    Orbit,
    CirclePile,
    Shuffle,
    ZoomIn,
    ZoomOut,
  } from "lucide-svelte";

  let {
    activeFilters = [],
    isSelectMode = false,
    isLoading = false,
    hidden = false,
    onSelectionChange,
  }: {
    activeFilters?: string[];
    isSelectMode?: boolean;
    isLoading?: boolean;
    hidden?: boolean;
    onSelectionChange?: (count: number) => void;
  } = $props();

  let container = $state<HTMLDivElement | null>(null);
  let cy: Core | null = null;
  let currentGraphId: string | null = null;

  function updateSelection() {
    if (!cy) return;
    const selected = cy.$(":selected");
    graph.selectedNodes = selected.map((node) => node.data());
    onSelectionChange?.(selected.length);
  }

  function applyFilters() {
    if (!cy) return;

    cy.batch(() => {
      if (activeFilters.length === 0) {
        cy.elements().style("display", "element");
      } else {
        cy.elements().style("display", "none");
        const selector = activeFilters.map((l) => `node.${l}`).join(", ");
        const matchingNodes = cy.$(selector);

        matchingNodes.style("display", "element");
        matchingNodes.connectedEdges().style("display", "element");
      }
    });
  }

  function syncElements(targetCy: Core, elements: { nodes: any[]; edges: any[] }) {
    const nextNodeIds = new Set(elements.nodes.map((n) => n.data.id));
    const nextEdgeIds = new Set(elements.edges.map((e) => e.data.id));
    const addedNodeIds = new Set<string>();
    let keptExistingNodes = 0;

    targetCy.batch(() => {
      // Remove edges and nodes no longer present
      targetCy.edges().forEach((edge) => {
        if (!nextEdgeIds.has(edge.id())) edge.remove();
      });
      targetCy.nodes().forEach((node) => {
        if (!nextNodeIds.has(node.id())) {
          node.remove();
        } else {
          keptExistingNodes++;
        }
      });

      // Upsert nodes
      for (const n of elements.nodes) {
        const existing = targetCy.getElementById(n.data.id);
        if (existing.length > 0) {
          existing.data(n.data);
          existing.classes(n.classes || "");
        } else {
          targetCy.add(n);
          addedNodeIds.add(n.data.id);
        }
      }

      // Upsert edges
      for (const e of elements.edges) {
        const existing = targetCy.getElementById(e.data.id);
        if (existing.length > 0) {
          existing.data(e.data);
          existing.classes(e.classes || "");
        } else {
          targetCy.add(e);
        }
      }
    });

    if (addedNodeIds.size > 0) {
      targetCy.resize();
      if (keptExistingNodes === 0) {
        targetCy.layout({ name: "grid" }).run();
        targetCy.fit();
      } else {
        const newNodes = targetCy.nodes().filter((node) => addedNodeIds.has(node.id()));
        const bb = targetCy.nodes().filter((node) => !addedNodeIds.has(node.id())).boundingBox();
        newNodes
          .layout({
            name: "grid",
            fit: false,
            boundingBox: {
              x1: bb.x2 + 60,
              y1: bb.y1,
              w: Math.max(240, addedNodeIds.size * 50),
              h: Math.max(240, bb.h),
            },
          })
          .run();
      }
    }
  }

  $effect(() => {
    const el = container;
    if (!el) return;

    const elements = graph.elements;
    const activeGid = graph.activeGraphId;
    let cancelled = false;

    // Empty graph: clear existing elements but keep container clean
    if (!elements.nodes.length) {
      if (cy) {
        cy.destroy();
        cy = null;
      }
      currentGraphId = activeGid;
      return;
    }

    // Same graph already mounted: update in-place so pan, zoom, and box-select mode stay intact
    if (cy && !cy.destroyed() && currentGraphId === activeGid) {
      syncElements(cy, elements);
      setSelectionMode(cy, untrack(() => isSelectMode));
      applyFilters();
      updateSelection();
      return;
    }

    // New graph or initial mount
    if (cy) {
      cy.destroy();
      cy = null;
    }
    currentGraphId = activeGid;

    tick().then(() => {
      if (cancelled || !container) return;
      if (cy) {
        cy.destroy();
        cy = null;
      }
      const mode = untrack(() => isSelectMode);
      const instance = createCy(container, elements, mode);
      cy = instance;
      instance.resize();
      instance.layout({ name: "grid" }).run();
      instance.fit();
      setSelectionMode(instance, mode);
      applyFilters();

      instance.on("select unselect", () => updateSelection());
      instance.on("tap", (evt) => {
        if (evt.target === instance) {
          graph.clearSelection();
          updateSelection();
        }
      });
    });

    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    const _ = activeFilters;
    applyFilters();
  });

  $effect(() => {
    setSelectionMode(cy, isSelectMode);
  });

  onDestroy(() => {
    if (cy) {
      cy.destroy();
      cy = null;
    }
  });

  export function fit() {
    cy?.fit();
  }

  export function zoomIn() {
    if (cy) cy.zoom(cy.zoom() * 1.2);
  }

  export function zoomOut() {
    if (cy) cy.zoom(cy.zoom() * 0.8);
  }

  export function runLayout(name: string) {
    cy?.layout({ name }).run();
  }

  export function unselectAll() {
    cy?.$(":selected").unselect();
  }
</script>

<div class="relative w-full h-full" class:hidden>
  <div
    class="absolute left-3 top-3 z-20 flex flex-col gap-1 rounded-xl border border-border bg-card/90 p-1 shadow-lg backdrop-blur-sm"
  >
    <IconButton label="Grid layout" onclick={() => runLayout("grid")}>
      {#snippet icon()}<LayoutGrid />{/snippet}
    </IconButton>
    <IconButton label="Force directed layout" onclick={() => runLayout("cose")}>
      {#snippet icon()}<Network />{/snippet}
    </IconButton>
    <IconButton label="Circle layout" onclick={() => runLayout("circle")}>
      {#snippet icon()}<Orbit />{/snippet}
    </IconButton>
    <IconButton label="Concentric layout" onclick={() => runLayout("concentric")}>
      {#snippet icon()}<CirclePile />{/snippet}
    </IconButton>
    <IconButton label="Random layout" onclick={() => runLayout("random")}>
      {#snippet icon()}<Shuffle />{/snippet}
    </IconButton>

    <Separator orientation="horizontal" />

    <IconButton label="Zoom in" onclick={zoomIn}>
      {#snippet icon()}<ZoomIn />{/snippet}
    </IconButton>
    <IconButton label="Zoom out" onclick={zoomOut}>
      {#snippet icon()}<ZoomOut />{/snippet}
    </IconButton>
  </div>

  <div
    bind:this={container}
    class="w-full h-full bg-muted"
    class:opacity-50={isLoading}
  ></div>
</div>
