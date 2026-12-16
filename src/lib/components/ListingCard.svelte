<script lang="ts">
  import { UserRound } from "@lucide/svelte";
  let { listing, seller, myListing = false } = $props();
</script>

<a href={`/listings/${listing._id}`} class="card">
  {#if myListing}
    <span class="listing-status" class:sold={listing.status === "Sold"}>
      {listing.status}
    </span>
  {/if}
  {#if listing?.images?.primaryMedium}
    <img src={listing.images?.primaryMedium} alt={listing.name} />
  {:else}
    <div class="listing-alt-img">{listing.name.slice(0, 1)}</div>
  {/if}
  <div class="listing-card-info">
    <h3>{listing.name}</h3>
    <p>{listing.price != null ? `$${listing.price}` : "$0"}</p>
    <div class="card-seller">
      <UserRound size={18} aria-hidden="true" />
      <span>{seller.name}</span>
    </div>
    <span class="card-date">{listing.createdAt.slice(0, 10)}</span>
  </div>
</a>

<style>
  .card {
    position: relative;
    width: 100%;
    max-width: 220px;
    min-width: 0;
    overflow: hidden;
    background-color: var(--color-base-100);
    border-radius: var(--radius-box);
  }

  .listing-status {
    position: absolute;
    top: 14px;
    right: 14px;
    z-index: 1;
    padding: 6px 14px;
    border-radius: 999px;
    background-color: #e2f3d8;
    color: #2f6b25;
    font-size: 13px;
    font-weight: 600;
  }

  .listing-status.sold {
    background-color: #ffe3d2;
    color: #a65320;
  }

  .card > img,
  .listing-alt-img {
    width: 100%;
    aspect-ratio: 4 / 3;
  }

  .card > img {
    display: block;
    object-fit: cover;
  }

  .listing-alt-img {
    display: grid;
    place-items: center;
    background-color: var(--color-secondary);
    color: var(--color-primary);
    font-size: 3rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .listing-card-info {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem;
  }

  .listing-card-info h3 {
    margin: 0;
    color: var(--color-base-content);
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  .listing-card-info p {
    margin: 0;
    color: var(--color-primary);
    font-size: 1.125rem;
    font-weight: 700;
  }

  .card-seller {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--color-neutral);
    font-size: 0.875rem;
  }

  .card-date {
    font-size: 0.875rem;
  }

  @media (max-width: 600px) {
    .card {
      max-width: none;
    }
  }
</style>
