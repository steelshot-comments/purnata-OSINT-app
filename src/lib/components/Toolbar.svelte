<script lang="ts">
  import {
    Toolbar as UiToolbar,
    Button,
    IconButton,
    Separator,
    Input,
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
  } from "$lib/components/primitives";
  import {
    Focus,
    Search,
    Table as TableIcon,
    RotateCcw,
    SquareDashedMousePointer,
    ChevronLeft,
    CirclePlus,
    Trash2,
    CopyPlus,
    FolderInput,
    FolderPlus,
    Network,
    Plus,
    Funnel,
    Check,
  } from "lucide-svelte";
  import type { GraphMeta } from "$lib/graph/graph.svelte";

  let {
    onToggleView,
    onReset,
    onAddNode,
    onFit,
    onSearch,
    onToggleSelect,
    isSelectMode,
    selectedNode,
    selectedCount = 0,
    onDuplicate,
    onMoveToGraph,
    onMoveToNewGraph,
    onCopyToGraph,
    onCopyToNewGraph,
    onDelete,
    availableGraphs = [],
    activeGraphId = null,
    availableLabels = [],
    activeFilters = $bindable([]),
  } = $props<{
    onToggleView: () => void;
    onReset: () => void;
    onAddNode: () => void;
    onFit: () => void;
    onSearch: () => void;
    onToggleSelect: () => void;
    isSelectMode: boolean;
    selectedNode: any;
    selectedCount: number;
    onDuplicate: () => void;
    onMoveToGraph: (targetGraphId: string) => void;
    onMoveToNewGraph: (name: string) => Promise<void> | void;
    onCopyToGraph: (targetGraphId: string) => void;
    onCopyToNewGraph: (name: string) => Promise<void> | void;
    onDelete: () => void;
    availableGraphs: GraphMeta[];
    activeGraphId: string | null;
    availableLabels: string[];
    activeFilters: string[];
  }>();

  let filterOpen = $state(false);
  let moveOpen = $state(false);
  let copyOpen = $state(false);
  let newGraphModalOpen = $state(false);
  let modalMode = $state<"move" | "copy">("move");
  let newGraphName = $state("");
  let moveError = $state("");
  let isMoving = $state(false);
  const hasSelection = $derived(selectedCount > 0 || !!selectedNode);
  const targetGraphs = $derived(availableGraphs.filter((g: GraphMeta) => g.id !== activeGraphId));

  function openNewGraphModal(mode: "move" | "copy") {
    moveOpen = false;
    copyOpen = false;
    modalMode = mode;
    newGraphName = "";
    moveError = "";
    newGraphModalOpen = true;
  }

  async function submitNewGraphMove(e?: Event) {
    e?.preventDefault();
    const name = newGraphName.trim();
    if (!name || isMoving) return;
    isMoving = true;
    moveError = "";
    try {
      if (modalMode === "copy") {
        await onCopyToNewGraph(name);
      } else {
        await onMoveToNewGraph(name);
      }
      newGraphModalOpen = false;
      newGraphName = "";
    } catch (err) {
      moveError = typeof err === "string" ? err : err instanceof Error ? err.message : `Failed to ${modalMode} nodes`;
    } finally {
      isMoving = false;
    }
  }

  function toggleFilter(label: string) {
    if (activeFilters.includes(label)) {
      activeFilters = activeFilters.filter((l: string) => l !== label);
    } else {
      activeFilters = [...activeFilters, label];
    }
  }
</script>

<UiToolbar>
  <IconButton label="Back" onclick={() => history.back()}>
    {#snippet icon()}<ChevronLeft />{/snippet}
  </IconButton>
  <IconButton label="Search" onclick={onSearch}>
    {#snippet icon()}<Search />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <IconButton label="Toggle table view" onclick={onToggleView}>
    {#snippet icon()}<TableIcon />{/snippet}
  </IconButton>
  <IconButton
    variant={isSelectMode ? "warning" : "ghost"}
    label="Box select mode"
    onclick={onToggleSelect}
  >
    {#snippet icon()}<SquareDashedMousePointer />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <IconButton label="Fit graph" onclick={onFit}>
    {#snippet icon()}<Focus />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <IconButton label="Refresh graph" onclick={onReset}>
    {#snippet icon()}<RotateCcw />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <Button variant="accent" size="sm" rounded="lg" onclick={onAddNode}>
    {#snippet leftIcon()}<CirclePlus />{/snippet}
    Add Node
  </Button>
  <IconButton label="Duplicate node" disabled={!hasSelection} onclick={onDuplicate}>
    {#snippet icon()}<CopyPlus />{/snippet}
  </IconButton>

  <div class="relative">
    <IconButton
      label="Move selected nodes to another graph"
      disabled={!hasSelection}
      onclick={() => (moveOpen = !moveOpen)}
    >
      {#snippet icon()}<FolderInput />{/snippet}
    </IconButton>

    {#if moveOpen}
      <button
        type="button"
        aria-label="Close move menu"
        class="fixed inset-0 z-40 cursor-default bg-transparent"
        onclick={() => (moveOpen = false)}
      ></button>
      <div class="absolute left-0 top-full z-50 mt-2 min-w-48 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl">
        <p class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Move to graph
        </p>
        {#each targetGraphs as g (g.id)}
          <button
            type="button"
            onclick={() => {
              moveOpen = false;
              onMoveToGraph(g.id);
            }}
            class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent"
          >
            <Network size={12} class="shrink-0 text-muted-foreground" />
            <span class="truncate">{g.name}</span>
          </button>
        {/each}
        {#if targetGraphs.length > 0}
          <div class="my-1.5">
            <Separator />
          </div>
        {/if}
        <button
          type="button"
          onclick={() => openNewGraphModal("move")}
          class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-accent-foreground transition-colors hover:bg-accent"
        >
          <Plus size={12} class="shrink-0" />
          <span>New graph...</span>
        </button>
      </div>
    {/if}
  </div>

  <div class="relative">
    <IconButton
      label="Copy selected nodes to another graph"
      disabled={!hasSelection}
      onclick={() => (copyOpen = !copyOpen)}
    >
      {#snippet icon()}<FolderPlus />{/snippet}
    </IconButton>

    {#if copyOpen}
      <button
        type="button"
        aria-label="Close copy menu"
        class="fixed inset-0 z-40 cursor-default bg-transparent"
        onclick={() => (copyOpen = false)}
      ></button>
      <div class="absolute left-0 top-full z-50 mt-2 min-w-48 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl">
        <p class="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Copy to graph
        </p>
        {#each targetGraphs as g (g.id)}
          <button
            type="button"
            onclick={() => {
              copyOpen = false;
              onCopyToGraph(g.id);
            }}
            class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent"
          >
            <Network size={12} class="shrink-0 text-muted-foreground" />
            <span class="truncate">{g.name}</span>
          </button>
        {/each}
        {#if targetGraphs.length > 0}
          <div class="my-1.5">
            <Separator />
          </div>
        {/if}
        <button
          type="button"
          onclick={() => openNewGraphModal("copy")}
          class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-accent-foreground transition-colors hover:bg-accent"
        >
          <Plus size={12} class="shrink-0" />
          <span>New graph...</span>
        </button>
      </div>
    {/if}
  </div>

  <Dialog bind:open={newGraphModalOpen}>
    <DialogContent class="max-w-sm">
      <DialogHeader>
        <DialogTitle>
          {modalMode === "copy" ? "Copy to New Graph" : "Move to New Graph"}
        </DialogTitle>
        <DialogDescription>
          Create a new tab in this project and {modalMode === "copy" ? "copy" : "move"} the selected node(s) into it.
        </DialogDescription>
      </DialogHeader>
      <form onsubmit={submitNewGraphMove} class="space-y-3">
        <Input
          type="text"
          bind:value={newGraphName}
          placeholder="Graph name..."
        />
        {#if moveError}
          <p class="text-xs text-red-400">{moveError}</p>
        {/if}
        <DialogFooter>
          <Button
            variant="secondary"
            size="sm"
            disabled={isMoving}
            onclick={() => (newGraphModalOpen = false)}
          >
            Cancel
          </Button>
          <Button
            variant="accent"
            size="sm"
            type="submit"
            loading={isMoving}
            loadingText={modalMode === "copy" ? "Copying..." : "Moving..."}
            disabled={!newGraphName.trim()}
          >
            {modalMode === "copy" ? "Create & Copy" : "Create & Move"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>

  <IconButton
    variant={hasSelection ? "destructive" : "ghost"}
    label="Delete selected nodes"
    disabled={!hasSelection}
    onclick={onDelete}
  >
    {#snippet icon()}<Trash2 />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <div class="relative">
    <Button
      variant={activeFilters.length > 0 ? "accent" : "secondary"}
      size="sm"
      rounded="lg"
      onclick={() => (filterOpen = !filterOpen)}
    >
      {#snippet leftIcon()}<Funnel />{/snippet}
      Filter{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
    </Button>

    {#if filterOpen}
      <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
      <div class="fixed inset-0 z-40" onclick={() => (filterOpen = false)}></div>
      <div class="absolute left-0 top-full z-50 mt-2 min-w-48 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-2xl">
        {#if availableLabels.length === 0}
          <p class="px-2 py-1.5 text-xs text-subtle">No labels available</p>
        {:else}
          {#each availableLabels as label}
            {@const isActive = activeFilters.includes(label)}
            <button
              type="button"
              onclick={() => toggleFilter(label)}
              class="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-accent {isActive ? 'text-accent-foreground' : 'text-foreground'}"
            >
              <span>{label}</span>
              {#if isActive}
                <Check size={14} />
              {/if}
            </button>
          {/each}
          {#if activeFilters.length > 0}
            <div class="my-1.5">
              <Separator />
            </div>
            <button
              type="button"
              onclick={() => (activeFilters = [])}
              class="w-full rounded-lg px-2.5 py-1 text-left text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Clear filters
            </button>
          {/if}
        {/if}
      </div>
    {/if}
  </div>
</UiToolbar>
