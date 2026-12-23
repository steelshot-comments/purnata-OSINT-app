<script lang="ts">
  import { Separator as BitsSeparator } from "bits-ui";
  import { cn } from "$lib/utils";

  let {
    orientation = "horizontal",
    class: className = "",
    ...rest
  }: {
    orientation?: "horizontal" | "vertical";
    class?: string;
    [key: string]: any;
  } = $props();
</script>

<BitsSeparator.Root
  {orientation}
  class={cn(
    "shrink-0 bg-border",
    orientation === "horizontal" ? "h-px w-full" : "mx-1 h-6 w-px",
    className,
  )}
  {...rest}
/>
