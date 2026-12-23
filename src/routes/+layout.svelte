<script lang="ts">
  import "../app.css";
  import { onMount } from "svelte";
  import { invoke } from "@tauri-apps/api/core";
  import { getCurrentUser } from "$lib/auth";
  import { themeProvider } from "$lib/theme.svelte";
  let { children } = $props();
  import { onOpenUrl } from '@tauri-apps/plugin-deep-link';

  onMount(async () => {
    themeProvider.apply();
    const existing = getCurrentUser();
    if (existing?.access_token) {
      invoke("set_auth_token", { token: existing.access_token }).catch(() => {});
    }
    // Listen for deep link events
    await onOpenUrl((urls) => {
      const url = urls[0];
      if (url.includes('access_token')) {
        // Parse the fragment (everything after #)
        const fragment = url.split('#')[1];
        const params = new URLSearchParams(fragment);
        const token = params.get('access_token');

        if (token) {
          console.log("Token received via Deep Link:", token);
          // Now you can take this token and proceed to MFA setup or Dashboard
          localStorage.setItem("session_token", token);
          window.location.href = "/home/projects";
        }
      }
    });
  });
</script>

<main class="min-h-screen min-w-screen">
  {@render children()}
</main>
