<script lang="ts">
  import ListingCard from "../../lib/components/ListingCard.svelte";
  import ListingModal from "../../lib/components/ListingModal.svelte";
  import type { Listing } from "../../lib/types/types.mts";
  import { refreshAll } from "$app/navigation";
  import "../../css/Listing.css";
  import { onMount } from "svelte";
  import type { PageProps } from "../$types";

  let { data }: PageProps = $props();
  let user = $derived(data.user);

  // User listings will be connected later
  let listings: Listing[] = $state([]);

  let isModalOpen = $state(false);

  const handleCancel = () => {
    isModalOpen = false;
  };

  const handleSubmit = async (formData: {
    name: string;
    description: string;
    price?: number;
    address?: Listing["address"];
    category: Listing["category"];
    condition?: Listing["condition"];
    images: File[];
  }) => {
    const res = await fetch("api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      return;
    }

    await updateListings();
    isModalOpen = false;
    await refreshAll();
  };

  // Keep track of the selected status
  let selectedStatus = $state("all");

  // Filter listings by their status
  let filteredListings = $derived(
    selectedStatus === "all"
      ? listings
      : listings.filter((listing) => listing.status === selectedStatus),
  );

  // Seller information will be connected later
  const seller = $derived({ name: user!.name });

  async function updateListings() {
    const response = await fetch(`api/my-listings`);
    if (!response.ok) {
      console.error("Could not load listings: ", response.status);
      return;
    }
    listings = await response.json();
  }

  onMount(async () => {
    await updateListings();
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
      onclick={() => (isModalOpen = true)}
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
          {listings.length === 0 ? "No listings yet" : "No listings found"}
        </h3>

        <p>
          {listings.length === 0
            ? "When you create a listing, it will appear here."
            : "You have no listings with this status."}
        </p>
      </div>
    {:else}
      <!-- Display the user's listing cards -->
      <div class="my-listings-grid">
        {#each filteredListings as listing (listing._id)}
          <div>
            <ListingCard {listing} {seller} myListing />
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
