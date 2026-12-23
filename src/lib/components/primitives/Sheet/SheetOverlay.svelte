<script lang="ts">
  import { Dialog as SheetPrimitive } from "bits-ui";
  import { cn } from "$lib/utils";

  let {
    class: className = "",
    ...rest
  }: {
    class?: string;
    [key: string]: any;
  } = $props();
</script>

<SheetPrimitive.Overlay
  class={cn("fixed inset-0 z-50 bg-black/60", className)}
  {...rest}
/>
