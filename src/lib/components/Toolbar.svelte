<script lang="ts">
  import {
    Toolbar as UiToolbar,
    Button,
    IconButton,
    Separator,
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
    Pencil,
    ZoomIn,
    ZoomOut,
    Funnel,
    Shuffle,
    LayoutGrid,
    Network,
    Orbit,
    CirclePile,
    Check,
  } from "lucide-svelte";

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
    onDelete,
    onChangeLayout,
    zoomIn,
    zoomOut,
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
    onDelete: () => void;
    onChangeLayout: (name: string) => void;
    zoomIn: () => void;
    zoomOut: () => void;
    availableLabels: string[];
    activeFilters: string[];
  }>();

  let filterOpen = $state(false);
  const hasSelection = $derived(selectedCount > 0 || !!selectedNode);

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

  <IconButton label="Zoom in" onclick={zoomIn}>
    {#snippet icon()}<ZoomIn />{/snippet}
  </IconButton>
  <IconButton label="Zoom out" onclick={zoomOut}>
    {#snippet icon()}<ZoomOut />{/snippet}
  </IconButton>
  <IconButton label="Fit graph" onclick={onFit}>
    {#snippet icon()}<Focus />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <IconButton label="Refresh graph" onclick={onReset}>
    {#snippet icon()}<RotateCcw />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <IconButton label="Grid layout" onclick={() => onChangeLayout("grid")}>
    {#snippet icon()}<LayoutGrid />{/snippet}
  </IconButton>
  <IconButton label="Force directed layout" onclick={() => onChangeLayout("cose")}>
    {#snippet icon()}<Network />{/snippet}
  </IconButton>
  <IconButton label="Circle layout" onclick={() => onChangeLayout("circle")}>
    {#snippet icon()}<Orbit />{/snippet}
  </IconButton>
  <IconButton label="Concentric layout" onclick={() => onChangeLayout("concentric")}>
    {#snippet icon()}<CirclePile />{/snippet}
  </IconButton>
  <IconButton label="Random layout" onclick={() => onChangeLayout("random")}>
    {#snippet icon()}<Shuffle />{/snippet}
  </IconButton>

  <Separator orientation="vertical" />

  <Button variant="accent" size="sm" rounded="lg" onclick={onAddNode}>
    {#snippet leftIcon()}<CirclePlus />{/snippet}
    Add Node
  </Button>
  <IconButton label="Edit node" disabled={!hasSelection}>
    {#snippet icon()}<Pencil />{/snippet}
  </IconButton>
  <IconButton label="Duplicate node" disabled={!hasSelection}>
    {#snippet icon()}<CopyPlus />{/snippet}
  </IconButton>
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
