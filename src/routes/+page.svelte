<script lang="ts">
    import { fade, fly } from "svelte/transition";
    import { onMount } from "svelte";
    import { invoke } from "@tauri-apps/api/core";
    import { goto } from "$app/navigation";
    import Auth from "$lib/components/Auth.svelte";
    import { getCurrentUser, setCurrentUser } from "$lib/auth";
    import {
        Button,
        Card,
        CardContent,
        Input,
        Label,
    } from "$lib/components/primitives";

    onMount(() => {
        if (getCurrentUser()) {
            goto("/home/projects");
        }
    });

    let step = $state("auth");
    let isLogin = $state(true);
    let loading = $state(false);
    let errorMsg = $state("");
    let infoMsg = $state("");

    let email = $state("");
    let display_name = $state("");
    let password = $state("");

    // Auth Data (kept for future Supabase MFA flow)
    let mfaTicket = $state("");
    let sessionToken = $state("");

    async function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        errorMsg = "";
        infoMsg = "";

        if (!email.trim() || !password) {
            errorMsg = "Please enter your credentials.";
            return;
        }
        if (!isLogin && !display_name.trim()) {
            errorMsg = "Please enter a username.";
            return;
        }

        loading = true;
        try {
            if (isLogin) {
                const res: any = await invoke("local_login", {
                    identifier: email.trim(),
                    password,
                });
                const payload = res?.data ?? res;
                setCurrentUser({
                    user_id: payload.user_id,
                    username: payload.username,
                    email: payload.email,
                    access_token: payload.access_token,
                    refresh_token: payload.refresh_token,
                });
                await goto("/home/projects");
            } else {
                await invoke("local_signup", {
                    username: display_name.trim(),
                    email: email.trim(),
                    password,
                });
                isLogin = true;
                password = "";
                infoMsg = "Account created! You can sign in now.";
            }
        } catch (err) {
            errorMsg = typeof err === "string" ? err : "Authentication failed.";
        } finally {
            loading = false;
        }
    }
</script>

<div class="flex min-h-screen w-full flex-col items-center justify-center bg-background p-6">
    <div class="z-10 flex w-full max-w-sm flex-col gap-5" in:fade>
        {#if step === "auth"}
            <div class="text-center">
                <h1 class="text-2xl font-bold text-foreground">Purnata OSINT</h1>
                <p class="mt-1 text-sm text-muted-foreground">
                    {isLogin ? "Sign in to your workspace" : "Create a new account"}
                </p>
            </div>

            <Card>
                <CardContent>
                    <form onsubmit={handleSubmit} class="flex flex-col gap-4 pt-6">
                        <div class="flex flex-col gap-1.5">
                            <Label for="auth-identifier">
                                {isLogin ? "Username or email" : "Email"}
                            </Label>
                            <Input
                                id="auth-identifier"
                                type={isLogin ? "text" : "email"}
                                bind:value={email}
                                placeholder={isLogin ? "Username or email" : "you@example.com"}
                            />
                        </div>

                        {#if !isLogin}
                            <div class="flex flex-col gap-1.5" transition:fly={{ y: -8 }}>
                                <Label for="auth-username">Username</Label>
                                <Input
                                    id="auth-username"
                                    type="text"
                                    bind:value={display_name}
                                    placeholder="Username"
                                />
                            </div>
                        {/if}

                        <div class="flex flex-col gap-1.5">
                            <Label for="auth-password">Password</Label>
                            <Input
                                id="auth-password"
                                type="password"
                                bind:value={password}
                                placeholder="Password"
                            />
                        </div>

                        {#if errorMsg}
                            <p class="text-center text-sm text-destructive">{errorMsg}</p>
                        {/if}
                        {#if infoMsg}
                            <p class="text-center text-sm text-accent-foreground">{infoMsg}</p>
                        {/if}

                        <Button
                            type="submit"
                            size="lg"
                            rounded="xl"
                            fullWidth
                            {loading}
                            loadingText="Processing..."
                        >
                            {isLogin ? "Sign in" : "Sign up"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <div class="flex justify-center">
                <Button
                    variant="ghost"
                    size="sm"
                    onclick={() => {
                        isLogin = !isLogin;
                        errorMsg = "";
                        infoMsg = "";
                    }}
                >
                    {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                </Button>
            </div>
        {:else}
            <Auth
                mode={step === "setup" ? "setup" : "challenge"}
                {mfaTicket}
                {sessionToken}
                onComplete={() => goto("/home/projects")}
                onCancel={() => (step = "auth")}
            />
        {/if}
    </div>
</div>
