<script lang="ts">
  import { Plus, Pencil, Trash2, LogOut } from "lucide-svelte";
  import { onMount } from "svelte";
  import { invoke } from "@tauri-apps/api/core";
  import { goto } from "$app/navigation";
  import { getCurrentUser, clearCurrentUser } from "$lib/auth";
  import {
    Button,
    IconButton,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter,
    Toolbar,
  } from "$lib/components/primitives";
  import CreateProjectDialog from "$lib/components/projects/CreateProjectDialog.svelte";

  interface Project {
    id: number;
    name: string;
    description: string;
    created_at: string;
    visibility: "public" | "private";
  }

  interface ApiResponse {
    projects: Project[];
    success?: boolean;
    message?: string;
  }

  let projects = $state<Project[]>([]);
  let isLoading = $state(true);
  let errorMessage = $state<string | null>(null);
  let currentUsername = $state<string>("");

  let showCreateModal = $state(false);

  function signOut() {
    clearCurrentUser();
    goto("/");
  }

  async function fetchProjects() {
    const user = getCurrentUser();
    if (!user) {
      await goto("/");
      return;
    }
    currentUsername = user.username;

    isLoading = true;
    errorMessage = null;

    try {
      const res = await invoke<ApiResponse>("get_projects", {
        userId: user.user_id,
      });

      projects = res.projects.map((p) => ({
        ...p,
        created_at: p.created_at
          ? new Date(p.created_at).toISOString().replace("T", " ").split(".")[0]
          : "N/A",
      }));
    } catch (e) {
      errorMessage = "Failed to load projects. Please try again.";
      console.error(e);
    } finally {
      isLoading = false;
    }
  }

  async function deleteProject(id: number) {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      await invoke("delete_project", { id });
      await fetchProjects();
    } catch (e) {
      alert("Could not delete project");
    }
  }

  onMount(() => {
    fetchProjects();
  });
</script>

<div class="flex min-h-screen flex-col bg-background text-foreground">
  <Toolbar justify="between">
    <h1 class="text-xl font-semibold text-foreground">My Projects</h1>
    <div class="flex items-center gap-3">
      {#if currentUsername}
        <span class="text-sm text-muted-foreground">{currentUsername}</span>
      {/if}
      <Button variant="ghost" size="sm" onclick={signOut}>
        {#snippet leftIcon()}<LogOut />{/snippet}
        Sign out
      </Button>
    </div>
  </Toolbar>

  <main class="flex-1 p-6">
    {#if isLoading}
      <div class="flex justify-center pt-20">
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-ring"></div>
      </div>
    {:else if errorMessage}
      <div class="flex justify-center pt-20">
        <p class="text-destructive">{errorMessage}</p>
      </div>
    {:else if projects.length === 0}
      <div class="flex justify-center pt-20">
        <p class="text-muted-foreground">No projects yet. Tap + to create one.</p>
      </div>
    {:else}
      <div class="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
        {#each projects as project (project.id)}
          <Card href={`/home/projects/${project.id}`} interactive>
            <CardHeader>
              <CardTitle>{project.name}</CardTitle>
              <CardDescription>
                {project.description || "No description"}
              </CardDescription>
              <p class="pt-2 text-xs text-subtle">
                Created: {project.created_at}
              </p>
            </CardHeader>

            <CardFooter>
              <Button
                variant="warning"
                size="sm"
                rounded="lg"
                onclick={(e: MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {#snippet leftIcon()}<Pencil />{/snippet}
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                rounded="lg"
                onclick={(e: MouseEvent) => {
                  e.preventDefault();
                  e.stopPropagation();
                  deleteProject(project.id);
                }}
              >
                {#snippet leftIcon()}<Trash2 />{/snippet}
                Delete
              </Button>
            </CardFooter>
          </Card>
        {/each}
      </div>
    {/if}
  </main>

  <div class="fixed bottom-6 right-6 z-20">
    <IconButton
      variant="default"
      size="xl"
      rounded="full"
      label="Create project"
      onclick={() => (showCreateModal = true)}
    >
      {#snippet icon()}<Plus />{/snippet}
    </IconButton>
  </div>
</div>

<CreateProjectDialog bind:open={showCreateModal} onCreated={fetchProjects} />
