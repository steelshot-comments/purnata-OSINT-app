<script lang="ts">
  import { graph } from "$lib/graph/graph.svelte";
  import {
    IconButton,
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
  } from "$lib/components/primitives";
  import { Database, X } from "lucide-svelte";
</script>

<aside class="flex h-full w-72 shrink-0 flex-col border-r border-border bg-background">
  <div class="flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-3">
    <div class="flex items-center gap-2">
      <Database size={15} class="text-accent-foreground" />
      <span class="text-xs font-bold uppercase tracking-wider text-foreground">
        Selected ({graph.selectedNodes.length})
      </span>
    </div>
    {#if graph.selectedNodes.length > 0}
      <IconButton size="sm" label="Clear selection" onclick={() => graph.clearSelection()}>
        {#snippet icon()}<X />{/snippet}
      </IconButton>
    {/if}
  </div>

  <div class="custom-scrollbar flex-1 overflow-y-auto">
    {#if graph.selectedNodes.length === 0}
      <div class="p-4 text-xs text-muted-foreground">
        Select a node on the canvas to inspect its properties.
      </div>
    {:else}
      {#each graph.selectedNodes as node, i (node.id)}
        <div class="border-b border-border/60">
          <Collapsible open={i === 0}>
            <CollapsibleTrigger>
              <div class="min-w-0 overflow-hidden">
                <p class="truncate text-sm font-medium text-foreground">{node.label}</p>
                <p class="truncate font-mono text-[10px] text-accent-foreground/70">{node.id}</p>
              </div>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <div class="space-y-1.5">
                {#each Object.entries(node.properties || {}) as [key, value]}
                  <div class="rounded-lg border border-border/60 bg-muted p-2">
                    <p class="font-mono text-[9px] uppercase leading-tight text-accent-foreground/60">{key}</p>
                    <p class="break-all text-xs text-foreground">{value}</p>
                  </div>
                {:else}
                  <p class="text-xs italic text-subtle">No properties</p>
                {/each}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      {/each}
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
