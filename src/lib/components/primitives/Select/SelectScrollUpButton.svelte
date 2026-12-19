<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import { ChevronUp } from "lucide-svelte";
  import { cn } from "$lib/utils";

  let { class: className = "", ...rest }: { class?: string; [key: string]: any } = $props();
</script>

<SelectPrimitive.ScrollUpButton
  class={cn("flex cursor-default items-center justify-center py-1 text-muted-foreground", className)}
  {...rest}
>
  <ChevronUp size={14} />
</SelectPrimitive.ScrollUpButton>
