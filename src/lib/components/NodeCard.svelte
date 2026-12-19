<script lang="ts">
  import { Trash2, Tag, Pen, Check, X } from "lucide-svelte";
  import { slide } from "svelte/transition";
  import {
    Button,
    IconButton,
    Card,
    CardHeader,
    CardContent,
    Input,
    Label,
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
  } from "$lib/components/primitives";

  let { node, onRemove, onUpdate, canRemove = true, startInEdit = false } = $props<{
    node: { label: string; properties: Record<string, string> };
    onRemove: () => void;
    onUpdate: (updatedNode: any) => void;
    canRemove?: boolean;
    startInEdit?: boolean;
  }>();

  const availableLabels = ["Email", "Person", "Project", "Server", "Domain"];

  const labelTemplates: Record<string, Record<string, string>> = {
    Email: { address: "", provider: "" },
    Person: { name: "", handle: "" },
    Project: { title: "", status: "active" },
    Server: { ip: "", os: "" },
    Domain: { ip: "", registrar: "" },
  };

  let isExpanded = $state(startInEdit);
  let isEditing = $state(startInEdit);
  let editLabel = $state(node.label);
  let editableProps = $state<{ key: string; value: string }[]>([]);

  if (startInEdit) {
    editableProps = Object.entries(node.properties).map(([key, value]) => ({
      key,
      value: value as string,
    }));
  }

  function startEditing() {
    editLabel = node.label;
    editableProps = Object.entries(node.properties).map(([key, value]) => ({
      key,
      value: value as string,
    }));
    isEditing = true;
    isExpanded = true;
  }

  function handleLabelChange(newLabel: string) {
    editLabel = newLabel;
    const template = labelTemplates[newLabel];
    if (template) {
      editableProps = Object.entries(template).map(([key, value]) => ({
        key,
        value: value as string,
      }));
    }
  }

  function saveEdit() {
    const updatedProperties = editableProps.reduce(
      (acc, prop) => {
        if (prop.key) acc[prop.key] = prop.value;
        return acc;
      },
      {} as Record<string, string>,
    );

    onUpdate({ label: editLabel, properties: updatedProperties });
    isEditing = false;
  }

  function handleAction(e: MouseEvent, action: () => void) {
    e.stopPropagation();
    action();
  }
</script>

<Card variant="muted" active={isEditing} interactive={!isEditing}>
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="cursor-pointer select-none" onclick={() => (isExpanded = !isExpanded)}>
    <CardHeader>
      <div class="flex items-center gap-3">
        <div
          class="rounded-lg p-2 transition-colors {isEditing
            ? 'bg-primary/20 text-accent-foreground'
            : 'bg-white/5 text-muted-foreground'}"
        >
          <Tag size={18} />
        </div>
        <div>
          <h3 class="font-medium text-foreground">{isEditing ? editLabel : node.label}</h3>
          <p class="text-xs text-subtle">
            {isEditing ? editableProps.length : Object.keys(node.properties).length} properties
          </p>
        </div>
      </div>

      {#snippet action()}
        <div class="flex items-center gap-1">
          {#if !isEditing}
            <IconButton label="Edit node" onclick={(e: MouseEvent) => handleAction(e, startEditing)}>
              {#snippet icon()}<Pen />{/snippet}
            </IconButton>
          {:else}
            <IconButton
              variant="accent"
              label="Save node"
              onclick={(e: MouseEvent) => handleAction(e, saveEdit)}
            >
              {#snippet icon()}<Check />{/snippet}
            </IconButton>
            <IconButton
              variant="destructive"
              label="Cancel edit"
              onclick={(e: MouseEvent) => handleAction(e, () => (isEditing = false))}
            >
              {#snippet icon()}<X />{/snippet}
            </IconButton>
          {/if}

          {#if canRemove}
            <IconButton
              variant="ghost"
              label="Remove node"
              onclick={(e: MouseEvent) => handleAction(e, onRemove)}
            >
              {#snippet icon()}<Trash2 />{/snippet}
            </IconButton>
          {/if}
        </div>
      {/snippet}
    </CardHeader>
  </div>

  {#if isExpanded}
    <div transition:slide>
      <CardContent>
        <div class="space-y-3 border-t border-border pt-3">
          {#if isEditing}
            <div class="space-y-1.5">
              <Label for="node-type">Node Type</Label>
              <Select
                type="single"
                value={editLabel}
                onValueChange={(v: string) => handleLabelChange(v)}
              >
                <SelectTrigger id="node-type">
                  {editLabel || "Select node type"}
                </SelectTrigger>
                <SelectContent>
                  {#each availableLabels as label}
                    <SelectItem value={label} {label} />
                  {/each}
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-2">
              <Label>Properties</Label>
              {#each editableProps as prop, i}
                <div class="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
                  <Input bind:value={prop.key} placeholder="key" />
                  <Input bind:value={prop.value} placeholder="value" />
                  <IconButton
                    size="sm"
                    variant="ghost"
                    label="Remove property"
                    onclick={() => (editableProps = editableProps.filter((_, idx) => idx !== i))}
                  >
                    {#snippet icon()}<Trash2 />{/snippet}
                  </IconButton>
                </div>
              {/each}
            </div>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onclick={() => editableProps.push({ key: "", value: "" })}
            >
              + Add Property
            </Button>
          {:else}
            {#each Object.entries(node.properties) as [key, value]}
              <div class="flex justify-between text-sm">
                <span class="text-subtle">{key}:</span>
                <span class="font-mono text-foreground">{value}</span>
              </div>
            {/each}
          {/if}
        </div>
      </CardContent>
    </div>
  {/if}
</Card>
