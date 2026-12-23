import { cva, type VariantProps } from "class-variance-authority";

export const sheetVariants = cva(
  "flex flex-col gap-4 border-border bg-background p-6 text-foreground outline-none",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 max-h-[85vh] border-b",
        bottom: "inset-x-0 bottom-0 max-h-[85vh] border-t",
        left: "inset-y-0 left-0 h-full border-r",
        right: "inset-y-0 right-0 h-full border-l",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
      },
      docked: {
        false: "fixed z-50 shadow-2xl",
        true: "relative z-20 shrink-0 h-full shadow-none",
      },
    },
    compoundVariants: [
      { side: ["left", "right"], size: "sm", docked: false, class: "w-3/4 sm:max-w-xs" },
      { side: ["left", "right"], size: "md", docked: false, class: "w-3/4 sm:max-w-md" },
      { side: ["left", "right"], size: "lg", docked: false, class: "w-3/4 sm:max-w-lg" },
      { side: ["left", "right"], size: "sm", docked: true, class: "w-80" },
      { side: ["left", "right"], size: "md", docked: true, class: "w-96" },
      { side: ["left", "right"], size: "lg", docked: true, class: "w-[28rem]" },
    ],
    defaultVariants: {
      side: "right",
      size: "md",
      docked: false,
    },
  },
);

export type SheetSide = NonNullable<VariantProps<typeof sheetVariants>["side"]>;
export type SheetSize = NonNullable<VariantProps<typeof sheetVariants>["size"]>;
