<script lang="ts">
  import { ChevronDown, ChevronRight } from "lucide-svelte";
  let { data = $bindable() } = $props<{
    data: { nodes: any[]; edges: any[] };
  }>();

  let openSections = $state({ nodes: true, edges: false });

  function formatValue(val: any): string {
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  }
</script>

<div class="flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-sm">
  <button
    onclick={() => (openSections.nodes = !openSections.nodes)}
    class="flex w-full items-center justify-between border-b border-border/60 bg-card p-4 transition-colors hover:bg-accent"
  >
    <div class="flex items-center gap-2">
      <span class="text-accent-foreground">●</span>
      <span class="text-lg font-bold text-foreground">Nodes</span>
      <span class="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
        {data.nodes.length}
      </span>
    </div>
    {#if openSections.nodes}
      <ChevronDown size={16} class="text-muted-foreground" />
    {:else}
      <ChevronRight size={16} class="text-muted-foreground" />
    {/if}
  </button>

  {#if openSections.nodes}
    <div class="custom-scrollbar max-h-[60vh] overflow-x-auto">
      <table class="w-full border-collapse text-left">
        <thead>
          <tr class="bg-muted text-[10px] uppercase tracking-wider text-muted-foreground">
            <th class="border-b border-border/60 p-3">ID</th>
            <th class="border-b border-border/60 p-3">Labels</th>
            <th class="border-b border-border/60 p-3">Properties</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border/60">
          {#each data.nodes as node}
            <tr class="transition-colors hover:bg-accent/40">
              <td class="break-all p-3 font-mono text-[10px] text-accent-foreground">
                {node.data.id}
              </td>

              <td class="p-3">
                <span class="rounded-full bg-primary/20 px-2.5 py-0.5 text-[10px] font-medium text-accent-foreground">
                  {node.data.label || node.classes}
                </span>
              </td>

              <td class="p-3">
                <div class="grid grid-cols-1 gap-1">
                  {#each Object.entries(node.data.properties || {}) as [key, val]}
                    <div class="flex gap-2 text-[11px]">
                      <span class="font-bold lowercase text-subtle">{key}:</span>
                      <span class="text-foreground">{formatValue(val)}</span>
                    </div>
                  {:else}
                    <span class="italic text-subtle">No properties</span>
                  {/each}
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}

  <button
    onclick={() => (openSections.edges = !openSections.edges)}
    class="flex w-full items-center justify-between border-t border-border bg-card p-4 transition-colors hover:bg-accent"
  >
    <div class="flex items-center gap-2">
      <span class="text-select">➔</span>
      <span class="text-lg font-bold text-foreground">Edges (Relationships)</span>
      <span class="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
        {data.edges.length}
      </span>
    </div>
    {#if openSections.edges}
      <ChevronDown size={16} class="text-muted-foreground" />
    {:else}
      <ChevronRight size={16} class="text-muted-foreground" />
    {/if}
  </button>

  {#if openSections.edges}
    <div class="custom-scrollbar max-h-[40vh] overflow-x-auto">
      <table class="w-full border-collapse text-left">
        <thead>
          <tr class="bg-muted text-[10px] uppercase tracking-wider text-muted-foreground">
            <th class="border-b border-border/60 p-3">Source</th>
            <th class="border-b border-border/60 p-3">Type</th>
            <th class="border-b border-border/60 p-3">Target</th>
            <th class="border-b border-border/60 p-3">Properties</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border/60">
          {#each data.edges as edge}
            {@const src = edge.data?.source ?? edge.source}
            {@const tgt = edge.data?.target ?? edge.target}
            {@const relType = edge.data?.label ?? edge.rel_type}
            {@const props = edge.data?.properties ?? edge.properties ?? {}}
            <tr class="transition-colors hover:bg-accent/40">
              <td class="p-3 font-mono text-muted-foreground">{src}</td>
              <td class="p-3">
                <span class="rounded bg-select/20 px-2 py-0.5 text-[10px] font-bold text-select">
                  {relType}
                </span>
              </td>
              <td class="p-3 font-mono text-muted-foreground">{tgt}</td>
              <td class="p-3 text-xs text-muted-foreground">
                {Object.keys(props).length > 0 ? JSON.stringify(props) : "—"}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

<style>
  thead th {
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }
</style>
