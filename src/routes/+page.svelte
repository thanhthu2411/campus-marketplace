<!-- This file defines the frontend UI for the home page. -->
<script lang="ts">
    import ListingCard from "#lib/components/ListingCard.svelte";
    import Button from "#lib/components/Button.svelte";
    import {ArrowRight} from '@lucide/svelte';
    import type {PageProps} from "./$types";

    let {data}: PageProps = $props();
    const seller = { name: 'CampusMarket Student' };
</script>

<section class="home-page">
    <div class="listings-container">
        <div class="homepage-heading">
            <h1>Recent Listings</h1>
            <Button>View all
                <ArrowRight/>
            </Button>
        </div>
        <div class="listings-grid">
            {#if data.listings.length === 0}
                <p>No listings</p>
            {:else}
                {#each data.listings as listing (listing.id)}
                    <ListingCard listing={listing} seller={listing.seller} />
                {/each}
            {/if}
        </div>

    </div>
    <div class="new-listing-container">

    </div>
</section>

<style>

</style>