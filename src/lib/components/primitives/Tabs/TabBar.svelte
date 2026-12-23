<script lang="ts">
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  let {
    class: className = "",
    trailing,
    children,
  }: {
    class?: string;
    trailing?: Snippet;
    children?: Snippet;
  } = $props();
</script>

<div
  role="tablist"
  class={cn(
    "flex h-9 shrink-0 items-stretch gap-1 border-b border-border bg-card px-2",
    className,
  )}
>
  <div class="flex min-w-0 items-center gap-1 overflow-x-auto overflow-y-hidden whitespace-nowrap">
    {@render children?.()}
  </div>
  {#if trailing}
    <div class="flex shrink-0 items-center">
      {@render trailing()}
    </div>
  {/if}
</div>
