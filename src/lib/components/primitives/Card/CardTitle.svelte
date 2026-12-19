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

<h3
  class={cn("font-semibold leading-none tracking-tight text-foreground", className)}
  {...rest}
>
  {@render children?.()}
</h3>
