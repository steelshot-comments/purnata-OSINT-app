<script lang="ts">
  import { Select as SelectPrimitive } from "bits-ui";
  import { Check } from "lucide-svelte";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  let {
    value,
    label,
    disabled = false,
    class: className = "",
    children,
    ...rest
  }: {
    value: string;
    label?: string;
    disabled?: boolean;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<SelectPrimitive.Item
  {value}
  label={label ?? value}
  {disabled}
  class={cn(
    "relative flex w-full cursor-pointer select-none items-center rounded-md py-1.5 pl-2.5 pr-8 text-sm outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-foreground data-[selected]:bg-primary/20 data-[selected]:font-medium data-[selected]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    className,
  )}
  {...rest}
>
  {#snippet children({ selected })}
    {#if children}
      {@render children()}
    {:else}
      {label ?? value}
    {/if}
    {#if selected}
      <span class="absolute right-2.5 flex size-4 items-center justify-center text-accent-foreground">
        <Check size={14} />
      </span>
    {/if}
  {/snippet}
</SelectPrimitive.Item>
