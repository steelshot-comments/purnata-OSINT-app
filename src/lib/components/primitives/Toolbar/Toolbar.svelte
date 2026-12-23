<script lang="ts">
  import { Toolbar as BitsToolbar } from "bits-ui";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  let {
    justify = "start",
    sticky = false,
    class: className = "",
    children,
    ...rest
  }: {
    justify?: "start" | "between";
    sticky?: boolean;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<BitsToolbar.Root
  class={cn(
    "flex h-auto min-h-16 w-full flex-wrap items-center gap-1.5 border-b border-border bg-card px-4 py-2 text-card-foreground",
    justify === "between" ? "justify-between px-6" : "justify-start",
    sticky && "sticky top-0 z-10",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</BitsToolbar.Root>
