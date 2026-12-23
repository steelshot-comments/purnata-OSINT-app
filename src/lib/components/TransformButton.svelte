<script lang="ts">
  import { Play } from "lucide-svelte";
  import { Button } from "$lib/components/primitives";
  import { graph } from "$lib/graph/graph.svelte";

  let { text, source, query, nodeID } = $props<{
    text: string;
    source: string;
    query: string;
    nodeID: string;
  }>();

  const isThisRunning = $derived(
    graph.isTransformRunning &&
      graph.transformStatus.source === source &&
      graph.transformStatus.nodeId === nodeID,
  );
  const isDisabled = $derived(graph.isTransformRunning && !isThisRunning);
</script>

<Button
  variant="accent"
  size="sm"
  fullWidth
  loading={isThisRunning}
  disabled={isDisabled}
  loadingText="Running..."
  onclick={() => graph.runTransform(source, nodeID, query)}
>
  {#snippet leftIcon()}<Play fill="currentColor" />{/snippet}
  {text}
</Button>
