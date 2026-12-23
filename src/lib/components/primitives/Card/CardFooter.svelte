<script lang="ts">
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

<div
  class={cn("mt-auto flex items-center gap-2 border-t border-border/40 p-6 pt-4", className)}
  {...rest}
>
  {@render children?.()}
</div>
