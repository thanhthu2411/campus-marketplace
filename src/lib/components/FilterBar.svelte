<script lang="ts">
  import { Search } from "@lucide/svelte";
  import { LISTING_CONDITIONS, type ListingCategory } from "../types/types.mts";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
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

  const priceRanges = [
    {
      value: "",
      label: "Any price",
    },
    {
      value: "0-25",
      label: "Under $25",
    },
    {
      value: "25-50",
      label: "$25–$50",
    },
    {
      value: "50-100",
      label: "$50–$100",
    },
    {
      value: "100-plus",
      label: "$100+",
    },
  ];

  const sortOptions = [
    {
      value: "",
      label: "Newest first",
    },
    {
      value: "oldest",
      label: "Oldest first",
    },
    {
      value: "price_asc",
      label: "Price: Low to High",
    },
    {
      value: "price_desc",
      label: "Price: High to Low",
    },
  ];

  const updateFilters = async (name: string, val: string) => {
    const params = new URLSearchParams(page.url.searchParams);
    if (val) {
      params.set(name, val);
    } else {
      params.delete(name);
    }

    await goto(`${page.url.pathname}?${params.toString()}`, {
      replaceState: true,
    });
  };

  const clearFilters = async () => {

    await goto(page.url.pathname, {
      replaceState: true,
      invalidateAll: true,
    });
  };
</script>

<form class="flex flex-col gap-3" novalidate method="GET">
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
    <button type="button" class="btn btn-outline" onclick={clearFilters}>
      Clear filters
    </button>
  </div>

  <div class="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
    <input
      class="btn btn-sm shrink-0"
      type="radio"
      name="category"
      value=""
      aria-label="All"
      checked={!filters.category}
      onchange={(event) =>
          updateFilters("category", event.currentTarget.value)}
    />
    {#each categories as category}
      <input
        class="btn btn-sm shrink-0"
        type="radio"
        name="category"
        value={category.value}
        aria-label={category.label}
        checked={filters.category === category.value}
        onchange={(event) =>
          updateFilters("category", event.currentTarget.value)}
      />
    {/each}
  </div>

  <div class="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
    <select
      name="condition"
      class="select w-full sm:w-auto sm:min-w-40 sm:flex-1"
      value={filters.condition ?? ""}
      onchange={(e) => updateFilters("condition", e.currentTarget.value)}
    >
      <option value="">Any condition</option>
      {#each LISTING_CONDITIONS as c}
        <option value={c}>{c}</option>
      {/each}
    </select>

    <select
      name="priceRange"
      class="select w-full sm:w-auto sm:min-w-40 sm:flex-1"
      value={filters.priceRange ?? ""}
      onchange={(e) => updateFilters("priceRange", e.currentTarget.value)}
    >
      {#each priceRanges as r}
        <option value={r.value}>
          {r.label}
        </option>
      {/each}
    </select>

    <select
      name="sort"
      class="select w-full sm:w-auto sm:min-w-40 sm:flex-1"
      aria-label="Sort by"
      value={filters.sort ?? ""}
      onchange={(e) => updateFilters("sort", e.currentTarget.value)}
    >
      {#each sortOptions as option}
        <option value={option.value}>
          {option.label}
        </option>
      {/each}
    </select>
  </div>
</form>

<style>
</style>
