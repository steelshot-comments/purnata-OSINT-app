<script lang="ts">
  import { Label as BitsLabel } from "bits-ui";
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

<BitsLabel.Root
  class={cn(
    "text-sm font-medium leading-none text-secondary-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</BitsLabel.Root>
