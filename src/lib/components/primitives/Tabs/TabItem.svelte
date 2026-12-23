<script lang="ts">
  import type { Snippet } from "svelte";
  import { X } from "lucide-svelte";
  import { cn } from "$lib/utils";

  let {
    active = false,
    label,
    icon,
    onSelect,
    onClose,
    class: className = "",
    children,
  }: {
    active?: boolean;
    label?: string;
    icon?: Snippet;
    onSelect?: () => void;
    onClose?: () => void;
    class?: string;
    children?: Snippet;
  } = $props();

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect?.();
    }
  }
</script>

<div
  role="tab"
  aria-selected={active}
  tabindex="0"
  onclick={() => onSelect?.()}
  onkeydown={handleKeyDown}
  class={cn(
    "group relative flex h-7 shrink-0 cursor-pointer select-none items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
    active
      ? "border-border bg-background text-foreground"
      : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
    className,
  )}
>
  {#if icon}
    <span class="flex shrink-0 items-center [&_svg]:size-3">
      {@render icon()}
    </span>
  {/if}
  <span class="max-w-40 truncate">
    {#if children}
      {@render children()}
    {:else}
      {label ?? ""}
    {/if}
  </span>
  {#if onClose}
    <button
      type="button"
      aria-label="Close tab"
      title="Close tab"
      onclick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      class="ml-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-muted-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
    >
      <X size={11} />
    </button>
  {/if}
</div>
