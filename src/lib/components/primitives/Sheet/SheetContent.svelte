<script lang="ts">
  import { Dialog as SheetPrimitive } from "bits-ui";
  import { X } from "lucide-svelte";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";
  import SheetOverlay from "./SheetOverlay.svelte";
  import { sheetVariants, type SheetSide, type SheetSize } from "./variants";

  let {
    side = "right",
    size = "md",
    docked = false,
    showClose = true,
    showOverlay = true,
    modal = true,
    closeOnOutsideClick = true,
    onClose,
    class: className = "",
    children,
    ...rest
  }: {
    side?: SheetSide;
    size?: SheetSize;
    docked?: boolean;
    showClose?: boolean;
    showOverlay?: boolean;
    modal?: boolean;
    closeOnOutsideClick?: boolean;
    onClose?: () => void;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  function handleKeydown(e: KeyboardEvent) {
    if ((!modal || docked) && e.key === "Escape") {
      onClose?.();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if modal && !docked}
  <SheetPrimitive.Portal>
    {#if showOverlay}
      <SheetOverlay />
    {/if}
    <SheetPrimitive.Content
      interactOutsideBehavior={closeOnOutsideClick ? "close" : "ignore"}
      class={cn(sheetVariants({ side, size, docked: false }), className)}
      {...rest}
    >
      {@render children?.()}
      {#if showClose}
        <SheetPrimitive.Close
          class="absolute right-4 top-4 cursor-pointer rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none"
          aria-label="Close"
        >
          <X size={18} />
        </SheetPrimitive.Close>
      {/if}
    </SheetPrimitive.Content>
  </SheetPrimitive.Portal>
{:else}
  <aside
    class={cn(sheetVariants({ side, size, docked }), className)}
    {...rest}
  >
    {@render children?.()}
    {#if showClose}
      <button
        type="button"
        onclick={() => onClose?.()}
        class="absolute right-4 top-4 cursor-pointer rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        aria-label="Close"
      >
        <X size={18} />
      </button>
    {/if}
  </aside>
{/if}
