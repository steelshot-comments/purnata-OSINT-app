<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";
  import SelectScrollUpButton from "./SelectScrollUpButton.svelte";
  import SelectScrollDownButton from "./SelectScrollDownButton.svelte";

  let {
    sideOffset = 4,
    class: className = "",
    children,
    ...rest
  }: {
    sideOffset?: number;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<SelectPrimitive.Portal>
  <SelectPrimitive.Content
    {sideOffset}
    class={cn(
      "z-[60] max-h-72 min-w-[var(--bits-select-anchor-width)] overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-2xl outline-none",
      className,
    )}
    {...rest}
  >
    <SelectScrollUpButton />
    <SelectPrimitive.Viewport class="p-1">
      {@render children?.()}
    </SelectPrimitive.Viewport>
    <SelectScrollDownButton />
  </SelectPrimitive.Content>
</SelectPrimitive.Portal>
