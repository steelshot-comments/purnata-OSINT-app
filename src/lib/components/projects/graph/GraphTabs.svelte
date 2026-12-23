<script lang="ts">
  import type { Snippet } from "svelte";
  import { Plus, Network } from "lucide-svelte";
  import { graph } from "$lib/graph/graph.svelte";
  import {
    Button,
    IconButton,
    Input,
    Separator,
    TabBar,
    TabItem,
  } from "$lib/components/primitives";

  let {
    hideTabs = false,
    children,
  }: {
    hideTabs?: boolean;
    children: Snippet;
  } = $props();

  let menuOpen = $state(false);
  let newGraphName = $state("");
  let creating = $state(false);
  let createError = $state("");

  async function handleCreate(e?: Event) {
    e?.preventDefault();
    const name = newGraphName.trim();
    if (!name || creating) return;
    creating = true;
    createError = "";
    try {
      const created = await graph.createGraph(name);
      if (created) {
        newGraphName = "";
        menuOpen = false;
      } else {
        createError = "Could not create graph.";
      }
    } catch (err) {
      createError = typeof err === "string" ? err : "Failed to create graph.";
    } finally {
      creating = false;
    }
  }
</script>

<div class="relative flex min-w-0 flex-1 flex-col h-full overflow-hidden">
  {#if !hideTabs}
    <TabBar>
      {#each graph.openTabs as tab (tab.id)}
        {@const isActive = graph.activeGraphId === tab.id}
        <TabItem
          active={isActive}
          label={tab.name}
          onSelect={() => graph.switchGraph(tab.id)}
          onClose={() => graph.closeGraphTab(tab.id)}
        >
          {#snippet icon()}
            <Network class={isActive ? "text-accent-foreground" : "text-muted-foreground"} />
          {/snippet}
        </TabItem>
      {/each}

      {#snippet trailing()}
        <div class="relative ml-1 shrink-0">
          <IconButton
            size="xs"
            variant="ghost"
            label="New or reopen graph"
            onclick={() => {
              menuOpen = !menuOpen;
              createError = "";
            }}
          >
            {#snippet icon()}<Plus />{/snippet}
          </IconButton>

          {#if menuOpen}
            <button
              type="button"
              aria-label="Close graph menu"
              class="fixed inset-0 z-40 cursor-default bg-transparent"
              onclick={() => (menuOpen = false)}
            ></button>
            <div class="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-2xl">
              <p class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                New Graph
              </p>
              <form onsubmit={handleCreate} class="flex gap-1.5">
                <Input
                  type="text"
                  bind:value={newGraphName}
                  placeholder="Graph name..."
                  class="h-8 min-w-0 flex-1 text-xs"
                />
                <Button
                  type="submit"
                  variant="accent"
                  size="sm"
                  loading={creating}
                  disabled={!newGraphName.trim()}
                >
                  Create
                </Button>
              </form>
              {#if createError}
                <p class="mt-1.5 text-[11px] text-red-400">{createError}</p>
              {/if}

              {#if graph.closedGraphs.length > 0}
                <div class="my-2.5">
                  <Separator />
                </div>
                <p class="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Closed Graphs
                </p>
                <div class="max-h-40 space-y-1 overflow-y-auto">
                  {#each graph.closedGraphs as closed (closed.id)}
                    <Button
                      variant="ghost"
                      size="sm"
                      fullWidth
                      class="justify-start"
                      onclick={() => {
                        graph.openGraphTab(closed.id);
                        menuOpen = false;
                      }}
                    >
                      {#snippet leftIcon()}<Network />{/snippet}
                      <span class="truncate">{closed.name}</span>
                    </Button>
                  {/each}
                </div>
              {/if}
            </div>
          {/if}
        </div>
      {/snippet}
    </TabBar>
  {/if}

  <!-- Active graph canvas / table -->
  <div class="relative min-h-0 flex-1 overflow-hidden">
    {#if graph.openTabs.length === 0}
      <div class="flex h-full w-full flex-col items-center justify-center gap-3 bg-muted p-6 text-center">
        <p class="text-sm font-medium text-foreground">No graph tabs open</p>
        <p class="text-xs text-muted-foreground">
          Reopen an existing graph or create a new one in this project.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          {#each graph.closedGraphs as closed (closed.id)}
            <Button
              variant="outline"
              size="sm"
              onclick={() => graph.openGraphTab(closed.id)}
            >
              {#snippet leftIcon()}<Network />{/snippet}
              {closed.name}
            </Button>
          {/each}
          <Button
            variant="accent"
            size="sm"
            onclick={() => (menuOpen = true)}
          >
            {#snippet leftIcon()}<Plus />{/snippet}
            New Graph
          </Button>
        </div>
      </div>
    {:else}
      {@render children()}
    {/if}
  </div>
</div>
