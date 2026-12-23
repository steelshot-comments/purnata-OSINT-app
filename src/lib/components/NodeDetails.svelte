<script lang="ts">
  import { graph } from "$lib/graph/graph.svelte";
  import {
    IconButton,
    Button,
    Input,
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
  } from "$lib/components/primitives";
  import { Database, X, Pencil, Plus, Trash2, Check } from "lucide-svelte";

  type PropRow = { key: string; value: string };

  let draftRows = $state<PropRow[]>([]);
  let isSaving = $state(false);
  let saveError = $state("");
  let loadedEditId = $state<string | null>(null);

  $effect(() => {
    const editId = graph.editingNodeId;
    if (!editId) {
      loadedEditId = null;
      saveError = "";
      return;
    }
    if (loadedEditId === editId) return;
    const node = graph.selectedNodes.find((n) => n.id === editId);
    if (!node) return;
    loadedEditId = editId;
    saveError = "";
    draftRows = Object.entries(node.properties || {})
      .filter(([key]) => key !== "uuid")
      .map(([key, value]) => ({ key, value: value == null ? "" : String(value) }));
  });

  function addRow() {
    draftRows = [...draftRows, { key: "", value: "" }];
  }

  function removeRow(index: number) {
    draftRows = draftRows.filter((_, i) => i !== index);
  }

  async function saveEdit(nodeId: string) {
    const updates: Record<string, string> = {};
    for (const row of draftRows) {
      const k = row.key.trim();
      if (!k) continue;
      if (k === "user_id" || k === "project_id" || k === "graph_id" || k === "uuid") continue;
      updates[k] = row.value;
    }
    isSaving = true;
    saveError = "";
    try {
      await graph.updateNode(nodeId, updates);
    } catch (e) {
      saveError = typeof e === "string" ? e : e instanceof Error ? e.message : "Failed to save changes";
    } finally {
      isSaving = false;
    }
  }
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
        {@const isEditing = graph.editingNodeId === node.id}
        <div class="border-b border-border/60">
          <Collapsible open={i === 0 || isEditing}>
            <CollapsibleTrigger>
              <div class="min-w-0 flex-1 overflow-hidden">
                <p class="truncate text-sm font-medium text-foreground">{node.label}</p>
                <p class="truncate font-mono text-[10px] text-accent-foreground/70">{node.id}</p>
              </div>
            </CollapsibleTrigger>

            <CollapsibleContent>
              {#if isEditing}
                <div class="space-y-2">
                  {#each draftRows as row, idx (idx)}
                    <div class="rounded-lg border border-border bg-muted p-2 space-y-1.5">
                      <div class="flex items-center gap-1">
                        <Input
                          type="text"
                          bind:value={row.key}
                          placeholder="Property key"
                          class="h-7 min-w-0 flex-1 px-2 font-mono text-[10px]"
                        />
                        <IconButton
                          size="xs"
                          variant="ghost"
                          label="Remove property"
                          onclick={() => removeRow(idx)}
                        >
                          {#snippet icon()}<Trash2 />{/snippet}
                        </IconButton>
                      </div>
                      <Input
                        type="text"
                        bind:value={row.value}
                        placeholder="Value"
                        class="h-7 px-2 text-xs"
                      />
                    </div>
                  {/each}

                  <Button variant="outline" size="sm" fullWidth onclick={addRow}>
                    {#snippet leftIcon()}<Plus />{/snippet}
                    Add property
                  </Button>

                  {#if saveError}
                    <p class="break-words text-[11px] text-red-400">{saveError}</p>
                  {/if}

                  <div class="flex items-center gap-1.5 pt-1">
                    <Button
                      variant="accent"
                      size="sm"
                      fullWidth
                      loading={isSaving}
                      loadingText="Saving..."
                      onclick={() => saveEdit(node.id)}
                    >
                      {#snippet leftIcon()}<Check />{/snippet}
                      Save
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSaving}
                      onclick={() => graph.cancelEditing()}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              {:else}
                <div class="space-y-1.5">
                  {#each Object.entries(node.properties || {}) as [key, value]}
                    <div class="rounded-lg border border-border/60 bg-muted p-2">
                      <p class="font-mono text-[9px] uppercase leading-tight text-accent-foreground/60">{key}</p>
                      <p class="break-all text-xs text-foreground">{value}</p>
                    </div>
                  {:else}
                    <p class="text-xs italic text-subtle">No properties</p>
                  {/each}

                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    onclick={() => graph.startEditingNode(node.id)}
                  >
                    {#snippet leftIcon()}<Pencil />{/snippet}
                    Edit properties
                  </Button>
                </div>
              {/if}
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
