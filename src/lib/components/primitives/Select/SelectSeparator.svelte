<script lang="ts">
  import { Separator } from "../Separator";
  import { cn } from "$lib/utils";

  let { class: className = "", ...rest }: { class?: string; [key: string]: any } = $props();
</script>

<Separator class={cn("-mx-1 my-1 w-auto", className)} {...rest} />
