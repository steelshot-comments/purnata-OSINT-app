<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";
  import { goto } from "$app/navigation";
  import { getCurrentUser } from "$lib/auth";
  import {
    Button,
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    Input,
    Label,
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
  } from "$lib/components/primitives";

  const visibilityOptions = [
    { value: "private", label: "Private" },
    { value: "public", label: "Public" },
  ] as const;

  let {
    open = $bindable(false),
    onCreated,
  }: {
    open?: boolean;
    onCreated?: () => void | Promise<void>;
  } = $props();

  let name = $state("");
  let description = $state("");
  let visibility = $state<"private" | "public">("private");
  let isCreating = $state(false);
  let error = $state<string | null>(null);

  $effect(() => {
    if (open) {
      name = "";
      description = "";
      visibility = "private";
      error = null;
    }
  });

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      error = "Project name is required.";
      return;
    }

    const user = getCurrentUser();
    if (!user) {
      await goto("/");
      return;
    }

    isCreating = true;
    error = null;

    try {
      await invoke("add_project", {
        userId: user.user_id,
        username: user.username,
        name: trimmedName,
        description: description.trim() || null,
        visibility,
      });
      open = false;
      await onCreated?.();
    } catch (err) {
      error =
        typeof err === "string"
          ? err
          : "Failed to create project. Please try again.";
      console.error(err);
    } finally {
      isCreating = false;
    }
  }
</script>

<Dialog bind:open>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>New Project</DialogTitle>
      <DialogDescription>Create a new investigation workspace.</DialogDescription>
    </DialogHeader>

    <form onsubmit={handleSubmit} class="flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <Label for="project-name">Name</Label>
        <Input
          id="project-name"
          bind:value={name}
          placeholder="e.g. Domain Investigation"
          required
          disabled={isCreating}
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <Label for="project-desc">Description</Label>
        <textarea
          id="project-desc"
          rows="3"
          bind:value={description}
          placeholder="Optional summary of this investigation"
          disabled={isCreating}
          class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
        ></textarea>
      </div>

      <div class="flex flex-col gap-1.5">
        <Label for="project-visibility">Visibility</Label>
        <Select type="single" bind:value={visibility} disabled={isCreating}>
          <SelectTrigger id="project-visibility">
            {visibilityOptions.find((o) => o.value === visibility)?.label ?? "Select visibility"}
          </SelectTrigger>
          <SelectContent>
            {#each visibilityOptions as option}
              <SelectItem value={option.value} label={option.label} />
            {/each}
          </SelectContent>
        </Select>
      </div>

      {#if error}
        <p class="text-sm text-destructive">{error}</p>
      {/if}

      <DialogFooter>
        <Button
          variant="secondary"
          onclick={() => (open = false)}
          disabled={isCreating}
        >
          Cancel
        </Button>
        <Button type="submit" loading={isCreating} loadingText="Creating...">
          Create Project
        </Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
