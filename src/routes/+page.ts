import type { PageLoad } from "./$types";
import { error } from "@sveltejs/kit";

const priceRanges = {
  "": { minPrice: "", maxPrice: "" },
  "0-25": { minPrice: "0", maxPrice: "25" },
  "25-50": { minPrice: "25", maxPrice: "50" },
  "50-100": { minPrice: "50", maxPrice: "100" },
  "100-plus": { minPrice: "100", maxPrice: "" },
};

export const load: PageLoad = async ({ fetch, url }) => {
  const filters = new URLSearchParams();

  const q = url.searchParams.get("q");
  const category = url.searchParams.get("category");
  const condition = url.searchParams.get("condition");
  const priceRangeParam = url.searchParams.get("priceRange");
  const sort = url.searchParams.get("sort");
  const selectedRange = priceRanges[priceRangeParam ?? ""] ?? {
    minPrice: "",
    maxPrice: "",
  };

  if (q) filters.set("q", q);
  if (category) filters.set("category", category);
  if (condition) filters.set("condition", condition);
  if (sort) filters.set("sort", sort);
  filters.set("limit", "40");

  if (selectedRange.minPrice) {
    filters.set("minPrice", selectedRange.minPrice);
  }

  if (selectedRange.maxPrice) {
    filters.set("maxPrice", selectedRange.maxPrice);
  }

  const response = await fetch(`/api/listings?${filters.toString()}`);
  if (!response.ok) {
    throw error(response.status, "Failed to load listings");
  }

  const listings = await response.json();
  return {
    listings,
    filters: {
      q: q ?? "",
      category: category ?? "",
      condition: condition ?? "",
      priceRange: priceRangeParam ?? "",
      sort: sort ?? "",
    },
  };
};
