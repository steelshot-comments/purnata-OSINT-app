<script lang="ts">
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import { ChevronDown, ChevronRight } from "lucide-svelte";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  let {
    iconPosition = "left",
    hideIcon = false,
    class: className = "",
    children,
    ...rest
  }: {
    iconPosition?: "left" | "right";
    hideIcon?: boolean;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<CollapsiblePrimitive.Trigger
  class={cn(
    "group flex w-full cursor-pointer items-center gap-2.5 px-4 py-3 text-left outline-none transition-colors hover:bg-accent/40 focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
    iconPosition === "right" ? "justify-between" : "justify-start",
    className,
  )}
  {...rest}
>
  {#if !hideIcon && iconPosition === "left"}
    <span class="shrink-0 text-muted-foreground">
      <ChevronRight size={14} class="block group-data-[state=open]:hidden" />
      <ChevronDown size={14} class="hidden group-data-[state=open]:block" />
    </span>
  {/if}

  <span class="min-w-0 flex-1">
    {@render children?.()}
  </span>

  {#if !hideIcon && iconPosition === "right"}
    <span class="shrink-0 text-muted-foreground">
      <ChevronRight size={14} class="block group-data-[state=open]:hidden" />
      <ChevronDown size={14} class="hidden group-data-[state=open]:block" />
    </span>
  {/if}
</CollapsiblePrimitive.Trigger>
