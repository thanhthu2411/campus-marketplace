<!-- This file defines the frontend UI for one listing's detail page. -->
<script lang="ts">
  import Button from "#lib/components/Button.svelte";
  import ListingModal from "#lib/components/ListingModal.svelte";
  import type { ListingFormData } from "#lib/types/types.mts";
  import { goto, invalidate } from "$app/navigation";
  import { page } from "$app/state";
  import type { PageProps } from "./$types";
  import { Tag, MapPin, ShieldCheck, UserRound } from "@lucide/svelte";

  let { data }: PageProps = $props();

  let listing = $derived(data.listing);
  let listingName = $derived(listing.name?.trim() || "Untitled listing");
  const isSeller = $derived(data.user != null && data.user.id === listing.sellerId);
  let isModalOpen = $state(false);
  let isDeleting = $state(false);
  let deleteError = $state("");

  let mainImage = $derived(
    listing.images?.primaryExtraLarge ??
      listing.images?.primaryLarge ??
      listing.images?.primaryMedium ??
      listing.images?.primarySmall,
  );

  let extraImages = $derived(listing.images?.extraImages ?? []);

  const formatLabel = (value: string) =>
    value
      .replaceAll("-", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const handleCancel = () => {
    isModalOpen = false;
  };

  const handleSubmit = async ({
    name,
    description,
    price,
    category,
    condition,
    status,
  }: ListingFormData) => {
    const endpoint = `/api/listings/${page.params.id}`;
    const res = await fetch(endpoint, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        price,
        category,
        condition,
        status,
      }),
    });

    if (!res.ok) {
      return;
    }

    isModalOpen = false;
    await invalidate(endpoint);
  };

  const handleOpenModal = () => {
    if (!data.user) {
      goto("/login");
      return;
    }

    isModalOpen = true;
  };

  const handleDelete = async () => {
    if (!isSeller || isDeleting) return;
    if (!window.confirm(`Delete "${listingName}"? This cannot be undone.`)) return;

    isDeleting = true;
    deleteError = "";

    try {
      const response = await fetch(`/api/listings/${page.params.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        deleteError = "Could not delete the listing. Please try again.";
        return;
      }

      await goto("/my-listings", { replaceState: true });
    } catch {
      deleteError = "Could not complete the request. Please try again.";
    } finally {
      isDeleting = false;
    }
  };
</script>

<svelte:head>
  <title>{listingName} | CampusMarket</title>
</svelte:head>

<section class="listing-details-page">
  <section class="flex justify-between items-center">
    <a href="/listings" class="back-link"> ← Back to Listings </a>
    {#if isSeller}
      <Button
        class="create-btn"
        text="Edit Listing"
        onclick={handleOpenModal}
      />
    {/if}
  </section>

  <div class="details-grid">
    <!-- Listing Images -->
    <div class="images-section">
      {#if mainImage}
        <img class="main-image" src={mainImage} alt={listingName} />
      {:else}
        <div class="image-placeholder">
          {listingName.slice(0, 1)}
        </div>
      {/if}

      {#if extraImages.length > 0}
        <div class="extra-images">
          {#each extraImages as image}
            <img src={image.src} alt={image.title || listingName} />
          {/each}
        </div>
      {/if}
    </div>

    <!-- Listing Information -->
    <div class="listing-info">
      <div class="title-row">
        <h1>{listingName}</h1>

        <!-- Availability Status -->
        <span
          class="listing-status"
          class:available={listing.status === "Available"}
        >
          {formatLabel(listing.status)}
        </span>
      </div>

      <!-- Price -->
      <p class="price">
        {typeof listing.price === "number" && Number.isFinite(listing.price)
          ? `$${listing.price.toFixed(2)}`
          : "Price not provided"}
      </p>

      <!-- Category and Condition -->
      <div class="details">
        <div class="detail-item">
          <Tag size={18} aria-hidden="true" />
          <span>
            {listing.category?.trim()
              ? formatLabel(listing.category)
              : "Category not provided"}
          </span>
        </div>

        <div class="detail-item">
          <MapPin size={18} aria-hidden="true" />
          <span>
            {#if listing.address}
              {listing.address.city}, {listing.address.state}
            {:else}
              Location not provided
            {/if}
          </span>
        </div>

        <div class="detail-item">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>
            {listing.condition?.trim()
              ? formatLabel(listing.condition)
              : "Condition not provided"}
          </span>
        </div>
      </div>

      <!-- Description -->
      <div class="description">
        <h2>Description</h2>
        <p>
          {listing.description || "No description provided."}
        </p>
      </div>

      <!-- Address -->
      <div class="location">
        <h2>Location</h2>

        {#if listing.address}
          <p>
            {listing.address.city}, {listing.address.state}
          </p>
        {:else}
          <p>Location not provided.</p>
        {/if}
      </div>

      <!-- Seller -->
      <div class="seller">
        <h2>Seller</h2>
        <div class="seller-details">
          <div class="seller-icon">
            <UserRound size={28} aria-hidden="true" />
          </div>

          <div class="seller-text">
            <h3>
              {listing.seller?.name || "Seller information unavailable"}
            </h3>
            <p>CampusMarket Seller</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  {#if isSeller}
    <div class="mt-6 flex flex-col items-end gap-2">
      <Button
        class="btn-error btn-outline"
        text={isDeleting ? "Deleting…" : "Delete Listing"}
        disabled={isDeleting}
        onclick={handleDelete}
      />
      {#if deleteError}
        <p class="text-error" role="alert">{deleteError}</p>
      {/if}
    </div>
  {/if}
</section>

<ListingModal
  open={isModalOpen}
  {listing}
  onCancel={handleCancel}
  onSubmit={handleSubmit}
/>

<style>
  .listing-details-page {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1.5rem 3rem;
    color: var(--color-base-content);
  }

  .back-link {
    display: inline;
    margin-bottom: 1.5rem;
    margin-top: 1.5rem;
    color: var(--color-primary);
    font-weight: 600;
    text-decoration: none;
  }

  .back-link:hover {
    text-decoration: underline;
  }

  .details-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2.5rem;
    align-items: start;
  }

  .main-image,
  .image-placeholder {
    width: 100%;
    aspect-ratio: 4 / 3;
    border-radius: var(--radius-box);
  }

  .main-image {
    display: block;
    object-fit: cover;
  }

  .image-placeholder {
    display: grid;
    place-items: center;
    background-color: var(--color-secondary);
    color: var(--color-primary);
    font-size: 5rem;
    font-weight: bold;
  }

  .extra-images {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
    margin-top: 1rem;
  }

  .extra-images img {
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: 0.5rem;
  }

  .listing-info {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    min-width: 0;
  }

  .title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }

  h1 {
    font-size: 1.9rem;
    font-weight: 700;
    line-height: 1.3;
  }

  h2 {
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  .price {
    font-size: 2rem;
    font-weight: 700;
    color: var(--color-primary);
  }

  /* Availability Status */
  .listing-status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: max-content;
    min-width: max-content;
    padding: 0.35rem 0.75rem;
    border-radius: 999px;
    background-color: var(--color-base-200);
    color: var(--color-base-content);
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.4;
    white-space: nowrap;
  }

  /* Available Badge */
  .listing-status.available {
    background-color: var(--color-success);
    color: white;
  }

  .details,
  .description,
  .location,
  .seller {
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--color-base-300);
  }

  .details {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .detail-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    color: var(--color-base-content);
  }

  .detail-item :global(svg) {
    color: var(--color-neutral);
    flex-shrink: 0;
  }

  .description p {
    white-space: pre-wrap;
    line-height: 1.7;
  }

  .location p {
    line-height: 1.6;
  }

  .seller-details {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .seller-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 58px;
    height: 58px;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: var(--color-secondary);
    color: var(--color-neutral);
  }

  .seller-text h3 {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  .seller-text p {
    font-size: 0.875rem;
    color: var(--color-neutral);
  }

  @media (max-width: 768px) {
    .details-grid {
      grid-template-columns: 1fr;
      gap: 2rem;
    }

    .title-row {
      flex-wrap: wrap;
    }

    .extra-images {
      grid-template-columns: repeat(3, 1fr);
    }

    h1 {
      font-size: 1.6rem;
    }

    .price {
      font-size: 1.75rem;
    }
  }
</style>
