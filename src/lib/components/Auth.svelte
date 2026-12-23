<script lang="ts">
  import { ArrowLeft } from "lucide-svelte";
  import { fly } from "svelte/transition";
  import { invoke } from "@tauri-apps/api/core";
  import {
    Button,
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    Input,
    Label,
  } from "$lib/components/primitives";

  let { mode = "challenge", mfaTicket = "", sessionToken = "", onComplete, onCancel } = $props<{
    mode: "setup" | "challenge";
    mfaTicket?: string;
    sessionToken?: string;
    onComplete: () => void;
    onCancel: () => void;
  }>();

  let loading = $state(false);
  let code = $state("");
  let qrSvg = $state("");
  let factorId = $state("");

  async function fetchEnrollment() {
    try {
      const data: any = await invoke("enroll_mfa", { sessionToken });
      qrSvg = data.totp.qr_code;
      factorId = data.id;
    } catch (e) {
      alert("Enrollment failed: " + e);
    }
  }

  $effect(() => {
    if (mode === "setup" && !qrSvg) {
      fetchEnrollment();
    }
  });

  async function verify() {
    loading = true;
    try {
      if (mode === "setup") {
        await invoke("verify_factor", { factorId, code, sessionToken });
      } else {
        await invoke("verify_totp", { code, ticket: mfaTicket });
      }
      onComplete();
    } catch (e) {
      alert("Verification failed: " + e);
    } finally {
      loading = false;
    }
  }
</script>

<div in:fly={{ x: 20 }}>
  <Card>
    <CardHeader>
      <div class="mb-2 flex justify-start">
        <Button variant="link" size="sm" onclick={onCancel}>
          {#snippet leftIcon()}<ArrowLeft />{/snippet}
          Back to login
        </Button>
      </div>
      <CardTitle>
        {mode === "setup" ? "Secure Your Account" : "Two-Factor Auth"}
      </CardTitle>
      <CardDescription>
        {mode === "setup"
          ? "Scan this code with your authenticator app."
          : "Enter the 6-digit code from your app."}
      </CardDescription>
    </CardHeader>

    <CardContent>
      <div class="flex flex-col gap-4">
        {#if mode === "setup" && qrSvg}
          <div class="qr-container mx-auto flex w-fit justify-center rounded-xl bg-white p-4 shadow-xl">
            {@html qrSvg}
          </div>
        {/if}

        <div class="flex flex-col gap-1.5">
          <Label for="mfa-code">Verification Code</Label>
          <Input
            id="mfa-code"
            maxlength={6}
            bind:value={code}
            placeholder="000000"
          />
        </div>

        <Button
          size="lg"
          rounded="xl"
          fullWidth
          onclick={verify}
          disabled={code.length < 6}
          {loading}
          loadingText="Verifying..."
        >
          Confirm & Continue
        </Button>
      </div>
    </CardContent>
  </Card>
</div>

<style>
  :global(.qr-container svg) {
    width: 180px !important;
    height: 180px !important;
    display: block;
  }
</style>
