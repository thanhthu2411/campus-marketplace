<!-- This file defines the frontend UI for the all listings page. -->
<script lang="ts">
  import ListingCard from "#lib/components/ListingCard.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<section class="all-listings-page">
  <div class="listings-container">
    <h1>All Listings</h1>

    <div class="listings-grid">
      {#if data.listings.length === 0}
        <p>No listings</p>
      {:else}
        {#each data.listings as listing (listing._id)}
          <ListingCard {listing} seller={listing.seller} />
        {/each}
      {/if}
    </div>
  </div>
</section>

<style>
  .all-listings-page {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    height: calc(100dvh - 76px);
    overflow: hidden;
    margin: 0 auto;
    max-width: 1200px;
    padding: 1.5rem 1rem;
  }

  .listings-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-height: 0;
  }

  h1 {
    font-size: 1.2rem;
    font-weight: bold;
  }

  .listings-grid {
    overflow-y: auto;
    min-height: 0;
    flex: 1;

    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    grid-auto-rows: max-content;
    align-content: start;
    gap: 1rem;
  }

  @media (max-width: 900px) {
    .all-listings-page {
      height: auto;
      overflow: visible;
    }

    .listings-grid {
      overflow-y: visible;
    }
  }

  @media (max-width: 600px) {
    .listings-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 400px) {
    .listings-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
