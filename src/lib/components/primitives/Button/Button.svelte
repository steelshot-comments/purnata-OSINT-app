<script lang="ts">
  import { Button as BitsButton } from "bits-ui";
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";
  import {
    buttonVariants,
    type ButtonVariant,
    type ButtonSize,
    type ButtonRounded,
    type ButtonWeight,
  } from "./variants";

  let {
    class: className = "",
    variant = "default",
    size = "default",
    rounded = "default",
    weight = "default",
    font,
    href,
    type = "button",
    loading = false,
    loadingText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled = false,
    children,
    ...rest
  }: {
    class?: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    rounded?: ButtonRounded;
    weight?: ButtonWeight;
    font?: ButtonWeight;
    href?: string;
    type?: "button" | "submit" | "reset";
    loading?: boolean;
    loadingText?: string;
    leftIcon?: Snippet;
    rightIcon?: Snippet;
    fullWidth?: boolean;
    disabled?: boolean;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  const isDisabled = $derived(disabled || loading);
  const resolvedWeight = $derived(font ?? weight);
  const isIconSize = $derived(
    size === "icon" || (typeof size === "string" && size.startsWith("icon-")),
  );
</script>

<BitsButton.Root
  {href}
  {type}
  disabled={isDisabled}
  aria-busy={loading || undefined}
  class={cn(
    buttonVariants({ variant, size, rounded, weight: resolvedWeight }),
    fullWidth && "w-full",
    loading && "cursor-wait",
    className,
  )}
  {...rest}
>
  {#if loading}
    <svg
      class={cn(
        "animate-spin text-current",
        size === "xs" || size === "icon-xs"
          ? "size-3"
          : size === "xl" || size === "icon-xl"
            ? "size-5"
            : "size-4",
      )}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
    {#if loadingText}
      {loadingText}
    {:else if !isIconSize}
      {@render children?.()}
    {/if}
  {:else}
    {#if leftIcon}
      <span class="inline-flex shrink-0 items-center justify-center [&>svg]:size-4">
        {@render leftIcon()}
      </span>
    {/if}
    {@render children?.()}
    {#if rightIcon}
      <span class="inline-flex shrink-0 items-center justify-center [&>svg]:size-4">
        {@render rightIcon()}
      </span>
    {/if}
  {/if}
</BitsButton.Root>
