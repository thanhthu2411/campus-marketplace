<script lang="ts">
  import Button from "./Button.svelte";
  import {
    validateName,
    validateEmail,
    validatePassword,
  } from "#lib/auth/validation.ts";
  import { goto } from "$app/navigation";

  let { mode }: { mode: "login" | "signup" } = $props();

  let isSignup = $derived(mode === "signup");

  let name = $state("");
  let email = $state("");
  let password = $state("");

  let nameError = $state("");
  let emailError = $state("");
  let passwordError = $state("");

  function checkName() {
    nameError = validateName(name);
  }

  function checkEmail() {
    emailError = validateEmail(email);
  }

  function checkPassword() {
    passwordError = validatePassword(password, isSignup);
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    let firstName;
    let lastName;
    if (isSignup) {
      checkName();
      const parts = name.trim().split(/\s+/);
      firstName = parts[0] ?? "";
      lastName = parts.slice(1).join(" ");
    }
    checkEmail();
    checkPassword();

    if (nameError || emailError || passwordError) {
      return;
    }

    const response = isSignup
      ? await fetch("/api/auth/sign-up/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            firstName,
            lastName,
            email,
            password,
          }),
        })
      : await fetch("/api/auth/sign-in/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
          }),
        });

    if (!response.ok) {
      console.error("Authentication failed:", await response.json());
      return;
    }

    await goto("/", {
      invalidateAll: true,
      replaceState: true,
    });
  }
</script>

<div class="w-full max-w-md flex flex-col gap-6">
  <div>
    {#if isSignup}
      <h1 class="text-4xl font-extrabold">Create your account</h1>
      <p class="text-neutral mt-2">
        Start selling and browsing in under a minute.
      </p>
    {:else}
      <h1 class="text-4xl font-extrabold">Welcome back</h1>
      <p class="text-neutral mt-2">Log in to keep selling and browsing.</p>
    {/if}
  </div>

  <div class="grid grid-cols-2 gap-1 rounded-full bg-accent p-1.5">
    <a href="/login" class="switch-tab" class:active={!isSignup}>Log in</a>
    <a href="/signup" class="switch-tab" class:active={isSignup}>Sign up</a>
  </div>

  <form class="flex flex-col gap-4" novalidate onsubmit={handleSubmit}>
    {#if isSignup}
      <div class="flex flex-col gap-2">
        <label for="name" class="text-sm font-semibold">Full name</label>
        <input
          id="name"
          type="text"
          placeholder="Jane Doe"
          class="input input-lg w-full rounded-xl"
          class:input-error={nameError}
          bind:value={name}
          onblur={checkName}
        />
        {#if nameError}
          <p class="text-error text-sm">{nameError}</p>
        {/if}
      </div>
    {/if}

    <div class="flex flex-col gap-2">
      <label for="email" class="text-sm font-semibold">Email</label>
      <input
        id="email"
        type="email"
        placeholder="you@example.com"
        class="input input-lg w-full rounded-xl"
        class:input-error={emailError}
        bind:value={email}
        onblur={checkEmail}
      />
      {#if emailError}
        <p class="text-error text-sm">{emailError}</p>
      {/if}
    </div>

    <div class="flex flex-col gap-2">
      <label for="password" class="text-sm font-semibold">Password</label>
      <input
        id="password"
        type="password"
        class="input input-lg w-full rounded-xl"
        class:input-error={passwordError}
        bind:value={password}
        onblur={checkPassword}
      />
      {#if passwordError}
        <p class="text-error text-sm">{passwordError}</p>
      {:else if isSignup}
        <p class="text-neutral text-sm">At least 8 characters.</p>
      {/if}
    </div>

    <Button
      type="submit"
      class="btn-primary btn-lg rounded-full w-full justify-center mt-1"
      text={isSignup ? "Create account" : "Log in"}
    />
  </form>
</div>

<style>
  .switch-tab {
    border-radius: 9999px;
    padding: 0.6rem 0;
    text-align: center;
    font-weight: 600;
    color: var(--color-neutral);
    text-decoration: none;
  }

  .switch-tab.active {
    background-color: var(--color-base-100);
    color: var(--color-base-content);
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);
  }
</style>
