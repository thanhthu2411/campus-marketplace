<!-- This file defines the shared layout used by every page. -->
<script lang="ts">
  import favicon from '#lib/assets/favicon.svg';
  import '../app.css';
  import type { LayoutProps } from './$types';

  // Reusable components
  import Header from '../lib/components/Header.svelte';
  import Footer from '../lib/components/Footer.svelte';

  let { children, data }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen flex flex-col">

  <!-- Header -->
  <Header user={data.user} />

  <!-- Page content -->
  <main class="flex-1">
    {@render children()}
  </main>

  <!-- Footer -->
  <Footer />

</div>
