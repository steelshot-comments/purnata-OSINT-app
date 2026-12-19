<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { X } from "lucide-svelte";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";
  import DialogOverlay from "./DialogOverlay.svelte";

  let {
    showCloseButton = true,
    closeOnOutsideClick = false,
    class: className = "",
    children,
    ...rest
  }: {
    showCloseButton?: boolean;
    closeOnOutsideClick?: boolean;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<DialogPrimitive.Portal>
  <DialogOverlay />
  <!-- Flex centering avoids CSS transforms (disabled globally in app.css for WebKitGTK) -->
  <div class="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
    <DialogPrimitive.Content
      interactOutsideBehavior={closeOnOutsideClick ? "close" : "ignore"}
      class={cn(
        "pointer-events-auto relative grid w-[95vw] max-w-lg gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-2xl outline-none",
        className,
      )}
      {...rest}
    >
      {@render children?.()}
      {#if showCloseButton}
        <DialogPrimitive.Close
          class="absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring disabled:pointer-events-none cursor-pointer"
          aria-label="Close"
        >
          <X size={18} />
        </DialogPrimitive.Close>
      {/if}
    </DialogPrimitive.Content>
  </div>
</DialogPrimitive.Portal>
