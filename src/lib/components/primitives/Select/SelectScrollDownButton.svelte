<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import { ChevronDown } from "lucide-svelte";
  import { cn } from "$lib/utils";

  let { class: className = "", ...rest }: { class?: string; [key: string]: any } = $props();
</script>

<SelectPrimitive.ScrollDownButton
  class={cn("flex cursor-default items-center justify-center py-1 text-muted-foreground", className)}
  {...rest}
>
  <ChevronDown size={14} />
</SelectPrimitive.ScrollDownButton>
