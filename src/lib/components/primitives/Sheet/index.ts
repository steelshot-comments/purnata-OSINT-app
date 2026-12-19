import { Dialog as SheetPrimitive } from "bits-ui";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetPortal = SheetPrimitive.Portal;
export const SheetClose = SheetPrimitive.Close;

export { default as SheetOverlay } from "./SheetOverlay.svelte";
export { default as SheetContent } from "./SheetContent.svelte";
export { default as SheetHeader } from "./SheetHeader.svelte";
export { default as SheetFooter } from "./SheetFooter.svelte";
export { default as SheetTitle } from "./SheetTitle.svelte";
export { default as SheetDescription } from "./SheetDescription.svelte";
export { sheetVariants, type SheetSide, type SheetSize } from "./variants";
