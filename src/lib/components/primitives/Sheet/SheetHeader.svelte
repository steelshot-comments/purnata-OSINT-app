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
  class={cn("flex shrink-0 flex-col gap-1.5 border-b border-border pb-4 text-left", className)}
  {...rest}
>
  {@render children?.()}
</div>
