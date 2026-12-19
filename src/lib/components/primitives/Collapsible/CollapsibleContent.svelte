<script lang="ts">
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  let {
    class: className = "",
    children,
    ...rest
  }: {
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<CollapsiblePrimitive.Content
  class={cn("overflow-hidden px-4 pb-4", className)}
  {...rest}
>
  {@render children?.()}
</CollapsiblePrimitive.Content>
