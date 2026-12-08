<!-- This file defines the frontend UI for the all listings page. -->
<script lang="ts">
    import ListingCard from "#lib/components/ListingCard.svelte";
    import type {PageProps} from "./$types";
    
    let {data}: PageProps = $props();
</script>

<section class="all-listings-page">
    <div class="listings-container">
        <h1>All Listings</h1>
        
        <div class="listings-grid">
            {#if data.listings.length === 0}
                <p>No listings</p>
            {:else}
                {#each data.listings as listing (listing._id)}
                    <ListingCard {listing} seller={listing.seller}/>
                {/each}
            {/if}
        </div>
    </div>
</section>