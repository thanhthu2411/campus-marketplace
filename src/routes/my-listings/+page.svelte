
<script lang="ts">
import ListingCard from '../../lib/components/ListingCard.svelte';
import ListingModal from '../../lib/components/ListingModal.svelte';
import type { Listing } from '../../lib/types/types.mts';
import { invalidateAll } from '$app/navigation';
import { onMount } from 'svelte';
import '../../css/Listing.css';
import { page } from '$app/state';

  // User listings will be connected later
  let listings: Listing[] = $state([]);

  onMount(async () => {
    try {
      const response = await fetch('/api/my-listings');

      if (!response.ok) {
        console.error('Failed to load your listings');
        return;
      }

      listings = await response.json();
    } catch (error) {
      console.error('Error loading your listings:', error);
    }
  });

  let isModalOpen = $state(false);

  const handleCancel = () => {
    isModalOpen = false;
  };

  const handleSubmit = async (formData: {
    name: string;
    description: string;
    price?: number;
    address?: Listing['address'];
    category: Listing['category'];
    condition?: Listing['condition'];
    images: File[];
  }) => {
    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (!res.ok) {
      return;
    }

    isModalOpen = false;
    await invalidateAll();
  };

  // Keep track of the selected status
  let selectedStatus = $state('all');

  // Filter listings by their status
  let filteredListings = $derived(
    selectedStatus === 'all'
      ? listings
      : listings.filter((listing) => listing.status === selectedStatus)
  );

  const seller = $derived({
    name: page.data.user?.name ?? 'CampusMarket Student'
  });
</script>

<svelte:head>
  <title>My Listings | CampusMarket</title>
</svelte:head>

<section class="my-listings-page">
  <div class="my-listings-container">

    <!-- Page heading -->
    <div class="my-listings-heading">
      <h1>My Listings</h1>
      <p>Manage the items you've posted on CampusMarket.</p>
    </div>

    <!-- Create listing button -->
    <button
      type="button"
      class="create-listing-button"
      onclick={() => isModalOpen = true}
    >
      <span aria-hidden="true">+</span>
      Create New Listing
    </button>

    <!-- Listing count and filter -->
    <div class="listings-toolbar">
      <h2>Your Listings ({listings.length})</h2>

      <div class="listings-divider"></div>

      <select
        class="listings-status-filter"
        aria-label="Filter listings by status"
        bind:value={selectedStatus}
      >
        <option value="all">All Statuses</option>
        <option value="available">Available</option>
        <option value="sold">Sold</option>
      </select>
    </div>

    <!-- Show message when there are no listings -->
    {#if filteredListings.length === 0}
      <div class="listings-empty-state">
        <div class="empty-state-icon" aria-hidden="true">📦</div>

        <h3>
          {listings.length === 0 ? 'No listings yet' : 'No listings found'}
        </h3>

        <p>
          {listings.length === 0
            ? 'When you create a listing, it will appear here.'
            : 'You have no listings with this status.'}
        </p>
      </div>
    {:else}

      <!-- Display the user's listing cards -->
      <div class="my-listings-grid">
        {#each filteredListings as listing (listing._id)}
          <div class="my-listing-item">

            <!-- Show available or sold -->
            <span
              class="my-listing-status"
              class:sold={listing.status === 'sold'}
            >
              {listing.status === 'sold' ? 'Sold' : 'Available'}
            </span>

            <ListingCard {listing} {seller} />


            <a
              class="my-listing-details"
              href={`/listings/${listing._id}`}
            >
              View Details
            </a>


          </div>
        {/each}
      </div>
    {/if}

  </div>
</section>

<ListingModal
  open={isModalOpen}
  onCancel={handleCancel}
  onSubmit={handleSubmit}
/>
