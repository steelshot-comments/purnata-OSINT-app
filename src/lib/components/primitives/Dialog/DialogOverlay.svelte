<script lang="ts">
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { cn } from "$lib/utils";

  let {
    class: className = "",
    ...rest
  }: {
    class?: string;
    [key: string]: any;
  } = $props();
</script>

<DialogPrimitive.Overlay
  class={cn("fixed inset-0 z-50 bg-black/65", className)}
  {...rest}
/>
