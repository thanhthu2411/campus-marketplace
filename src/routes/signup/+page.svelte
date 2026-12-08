<script lang="ts">
  import AuthForm from '#lib/components/AuthForm.svelte';
</script>

<svelte:head>
  <title>Sign Up | Campus Marketplace</title>
</svelte:head>

<section class="bg-base-200 min-h-[calc(100dvh-76px)] flex justify-center px-4 py-12 sm:py-16">
  <AuthForm mode="signup" />
</section>
