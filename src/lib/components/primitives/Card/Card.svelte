<script lang="ts">
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  type CardVariant = "default" | "muted" | "outline";

  let {
    variant = "default",
    href,
    interactive = false,
    active = false,
    class: className = "",
    children,
    ...rest
  }: {
    variant?: CardVariant;
    href?: string;
    interactive?: boolean;
    active?: boolean;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  const classes = $derived(
    cn(
      "block rounded-xl border border-border bg-card text-card-foreground shadow-xs transition-colors",
      variant === "muted" && "bg-muted/60",
      variant === "outline" && "border-2 bg-transparent shadow-none",
      active && "border-primary/60 ring-1 ring-primary/30",
      interactive && "cursor-pointer hover:bg-accent hover:border-white/20",
      className,
    ),
  );
</script>

{#if href}
  <a {href} class={classes} {...rest}>
    {@render children?.()}
  </a>
{:else}
  <div class={classes} {...rest}>
    {@render children?.()}
  </div>
{/if}
