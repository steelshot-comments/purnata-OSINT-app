import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        warning:
          "bg-warning text-warning-foreground shadow-sm hover:bg-warning/90",
        outline:
          "border border-input bg-background text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        accent:
          "border border-primary/40 bg-primary/20 text-accent-foreground hover:bg-primary/35",
        ghost:
          "text-muted-foreground hover:bg-accent hover:text-foreground",
        link: "text-accent-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 gap-2",
        xs: "h-7 px-2.5 text-xs gap-1.5",
        sm: "h-8 px-3 text-xs gap-1.5",
        md: "h-9 px-4 py-2 gap-2",
        lg: "h-10 px-6 text-base gap-2",
        xl: "h-12 px-8 text-base gap-2",
        icon: "h-9 w-9 p-0",
        "icon-xs": "h-6 w-6 p-0 [&>svg]:size-3",
        "icon-sm": "h-8 w-8 p-0 [&>svg]:size-3.5",
        "icon-md": "h-9 w-9 p-0 [&>svg]:size-4",
        "icon-lg": "h-10 w-10 p-0 [&>svg]:size-5",
        "icon-xl": "h-14 w-14 p-0 [&>svg]:size-6",
      },
      rounded: {
        default: "rounded-md",
        none: "rounded-none",
        xs: "rounded-xs",
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
        xl: "rounded-xl",
        "2xl": "rounded-2xl",
        "3xl": "rounded-3xl",
        full: "rounded-full",
      },
      weight: {
        default: "font-medium",
        normal: "font-normal",
        medium: "font-medium",
        semibold: "font-semibold",
        bold: "font-bold",
        extrabold: "font-extrabold",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: "default",
      weight: "default",
    },
  },
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;
export type ButtonRounded = NonNullable<VariantProps<typeof buttonVariants>["rounded"]>;
export type ButtonWeight = NonNullable<VariantProps<typeof buttonVariants>["weight"]>;
