<script lang="ts">
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  let {
    action,
    class: className = "",
    children,
    ...rest
  }: {
    action?: Snippet;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<div
  class={cn(
    "flex flex-col gap-1.5 p-6",
    action && "flex-row items-start justify-between gap-4",
    className,
  )}
  {...rest}
>
  <div class="flex flex-col gap-1">
    {@render children?.()}
  </div>
  {#if action}
    <div class="shrink-0">
      {@render action()}
    </div>
  {/if}
</div>
