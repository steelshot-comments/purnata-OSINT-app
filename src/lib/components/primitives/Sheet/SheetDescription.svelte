<script lang="ts">
  import { Dialog as SheetPrimitive } from "bits-ui";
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

<SheetPrimitive.Description
  class={cn("text-sm text-muted-foreground", className)}
  {...rest}
>
  {@render children?.()}
</SheetPrimitive.Description>
