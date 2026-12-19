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

<SheetPrimitive.Title
  class={cn("text-lg font-semibold leading-none tracking-tight text-foreground", className)}
  {...rest}
>
  {@render children?.()}
</SheetPrimitive.Title>
