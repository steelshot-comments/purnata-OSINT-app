<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";
  import { ArrowLeft, Plus } from "lucide-svelte";
  import { graph } from "$lib/graph/graph.svelte";
  import NodeCard from "$lib/components/NodeCard.svelte";
  import { getCurrentUser } from "$lib/auth";
  import { goto } from "$app/navigation";
  import { Button, IconButton, Toolbar } from "$lib/components/primitives";

  let nodeQueue = $state([
    {
      label: "Email",
      properties: { address: "", provider: "" },
      isNew: false,
    },
  ]);

  function addNewStagedNode() {
    nodeQueue.push({
      label: "Email",
      properties: { address: "", provider: "" },
      isNew: true,
    });
  }

  function isNodeValid(node: any) {
    const vals = Object.values(node.properties);
    return node.label && vals.some((v) => v && String(v).trim() !== "");
  }

  const isFormValid = $derived(nodeQueue.every(isNodeValid));

  async function submitAll() {
    const user = getCurrentUser();
    if (!user) {
      await goto("/");
      return;
    }

    const projectId =
      new URLSearchParams(window.location.search).get("projectId") ||
      graph.currentProjectId;
    const graphId =
      new URLSearchParams(window.location.search).get("graphId") ||
      graph.activeGraphId ||
      projectId;

    if (!projectId) {
      alert("Missing project ID. Please open a project first.");
      return;
    }

    const invalidIndex = nodeQueue.findIndex((n) => !isNodeValid(n));
    if (invalidIndex !== -1) {
      alert(`Node #${invalidIndex + 1} is empty or missing required information.`);
      return;
    }

    try {
      for (const node of nodeQueue) {
        const { isNew, ...payload } = node;
        await invoke("add_node_to_graph", {
          ...payload,
          userId: String(user.user_id),
          projectId,
          graphId,
        });
      }
      history.back();
    } catch (error) {
      alert("Error adding nodes: " + error);
    }
  }
</script>

<div class="flex min-h-screen flex-col bg-muted font-sans text-foreground">
  <Toolbar sticky>
    <IconButton label="Go back" onclick={() => history.back()}>
      {#snippet icon()}<ArrowLeft />{/snippet}
    </IconButton>
    <h1 class="text-xl font-medium text-foreground">Create Nodes</h1>
  </Toolbar>

  <main class="mx-auto w-full max-w-2xl grow space-y-6 p-6">
    <div class="mb-2 flex items-center justify-between">
      <h2 class="text-sm font-medium uppercase tracking-wider text-muted-foreground">
        Node List
      </h2>
      <Button variant="link" size="sm" onclick={addNewStagedNode}>
        {#snippet leftIcon()}<Plus />{/snippet}
        Add Another Node
      </Button>
    </div>

    <div class="space-y-3">
      {#each nodeQueue as node, i}
        <NodeCard
          {node}
          canRemove={nodeQueue.length > 1}
          startInEdit={node.isNew}
          onRemove={() => (nodeQueue = nodeQueue.filter((_, idx) => idx !== i))}
          onUpdate={(updated) => {
            nodeQueue[i] = { ...updated, isNew: false };
          }}
        />
      {/each}
    </div>
  </main>

  <footer class="flex gap-3 border-t border-border bg-card p-4">
    <div class="flex-1">
      <Button variant="secondary" size="lg" rounded="xl" fullWidth onclick={() => history.back()}>
        Cancel
      </Button>
    </div>
    <div class="flex-2">
      <Button
        variant="default"
        size="lg"
        rounded="xl"
        fullWidth
        onclick={submitAll}
        disabled={!isFormValid}
      >
        {isFormValid ? "Submit to Graph" : "Please Fill All Nodes"}
      </Button>
    </div>
  </footer>
</div>
