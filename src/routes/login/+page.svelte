<script lang="ts">
  import AuthForm from '#lib/components/AuthForm.svelte';
</script>

<svelte:head>
  <title>Log In | Campus Marketplace</title>
</svelte:head>

<section class="bg-base-200 flex-1 flex justify-center px-4 py-12 sm:py-16">
  <AuthForm mode="login" />
</section>
