<!-- This file defines the frontend UI for the home page. -->
<script lang="ts">
    import type {PageProps} from "./$types";

    let {data}: PageProps = $props()
    
</script>

{#each data.listings as listing}
  <p>{listing.name}: ${listing.price}</p>
{/each}