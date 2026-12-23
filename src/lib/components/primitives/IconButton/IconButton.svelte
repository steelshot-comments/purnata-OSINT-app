<script lang="ts">
  import type { Snippet } from "svelte";
  import { Button, type ButtonVariant, type ButtonRounded } from "../Button";

  type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

  let {
    icon,
    label,
    variant = "ghost",
    size = "md",
    rounded = "lg",
    class: className = "",
    ...rest
  }: {
    icon: Snippet;
    label?: string;
    variant?: ButtonVariant;
    size?: IconSize;
    rounded?: ButtonRounded;
    class?: string;
    [key: string]: any;
  } = $props();

  const sizeMap = {
    xs: "icon-xs",
    sm: "icon-sm",
    md: "icon-md",
    lg: "icon-lg",
    xl: "icon-xl",
  } as const;
</script>

<Button
  {variant}
  {rounded}
  size={sizeMap[size]}
  aria-label={label ?? rest["aria-label"]}
  title={rest.title ?? label}
  class={className}
  {...rest}
>
  {@render icon()}
</Button>
