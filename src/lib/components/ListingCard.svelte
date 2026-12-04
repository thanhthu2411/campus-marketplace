<script lang="ts">
  let {listing} = $props()
  
</script>

<div class="card">
  {#if listing?.images}
    <img src={listing.images.primaryMedium} alt={listing.name}/>
  {:else}
    <div class="listing-alt-img">{listing.name.slice(0,1)}</div>
  {/if}
  <div class="listing-card-info">
    <h3>{listing.name}</h3>
    <p>{listing?.price ? `$${listing.price}` : '--'}</p>
  </div>
</div>

<style>
  
</style>
