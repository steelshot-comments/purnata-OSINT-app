<script lang="ts">
  import { graph } from "$lib/graph/graph.svelte";
  import TransformButton from "$lib/components/TransformButton.svelte";
  import { Separator } from "$lib/components/primitives";
  import { Zap } from "lucide-svelte";

  const nodesWithActions = $derived(
    graph.selectedNodes
      .map((node) => ({
        node,
        actions: graph.getActionsForNode(node.primaryLabel),
      }))
      .filter((entry) => entry.actions.length > 0),
  );
</script>

<aside class="flex h-full w-72 shrink-0 flex-col border-l border-border bg-background">
  <div class="flex shrink-0 items-center gap-2 border-b border-border bg-card px-4 py-3">
    <Zap size={15} class="text-accent-foreground" />
    <span class="text-xs font-bold uppercase tracking-wider text-foreground">
      Transforms
    </span>
  </div>

  <div class="custom-scrollbar flex-1 overflow-y-auto p-4">
    {#if graph.selectedNodes.length === 0}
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
