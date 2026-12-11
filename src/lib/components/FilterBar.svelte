<script lang="ts">
  import { Search } from "@lucide/svelte";
  import Button from "./Button.svelte";
  import type { ListingCategory, ListingCondition } from "../types/types.mts";

  let { filters } = $props();

  const categories: { value: ListingCategory; label: string }[] = [
    { value: "clothes", label: "Clothes" },
    { value: "books", label: "Books" },
    { value: "electronics", label: "Electronics" },
    { value: "furniture", label: "Furniture" },
    { value: "dorm-supplies", label: "Dorm Supplies" },
    { value: "school-supplies", label: "School Supplies" },
    { value: "transportation", label: "Transportation" },
    { value: "other", label: "Other" },
  ];

  // Listing conditions
  const conditions: ListingCondition[] = [
    "new",
    "like-new",
    "good",
    "fair",
    "poor",
    "broken/for parts",
  ];

  const priceRanges = [
    {
      value: "",
      label: "Any price",
      minPrice: "",
      maxPrice: "",
    },
    {
      value: "0-25",
      label: "Under $25",
      minPrice: "0",
      maxPrice: "25",
    },
    {
      value: "25-50",
      label: "$25–$50",
      minPrice: "25",
      maxPrice: "50",
    },
    {
      value: "50-100",
      label: "$50–$100",
      minPrice: "50",
      maxPrice: "100",
    },
    {
      value: "100-plus",
      label: "$100+",
      minPrice: "100",
      maxPrice: "",
    },
  ];
</script>

<form class="flex flex-col gap-3" novalidate>
  <div class="flex flex-wrap gap-3">
    <label class="input h-12 min-w-64 flex-1 shadow-card">
      <Search size={18} class="text-neutral" />
      <input
        type="search"
        name="q"
        placeholder="Search for products, services..."
        value={filters.q}
      />
    </label>
    <button class="btn btn-primary h-12 w-full sm:w-auto">Search</button>
  </div>

  <div class="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
    <input
      class="btn btn-sm shrink-0"
      type="radio"
      name="category"
      value=""
      aria-label="All"
      checked={!filters.category}
    />
    {#each categories as category}
      <input
        class="btn btn-sm shrink-0"
        type="radio"
        name="category"
        value={category.value}
        aria-label={category.label}
        checked={filters.category === category.value}
      />
    {/each}
  </div>

  <div class="flex flex-wrap gap-3">
    <select name="condition" class="select min-w-40 flex-1">
      <option value="">Any condition</option>
      {#each conditions as c}
        <option value={c} selected={filters.condition === c}>{c}</option>
      {/each}
    </select>

    <select name="priceRange" class="select min-w-40 flex-1">
      <option value="">Any price</option>
      {#each priceRanges as r}
        <option value={r.value} selected={filters.minPrice === r.minPrice &&
        filters.maxPrice === r.maxPrice}>
          {r.label}
        </option>
      {/each}
    </select>
  </div>
</form>

<style>
</style>
