import type { PageLoad } from "./$types";
import { error } from "@sveltejs/kit";

export const load: PageLoad = async ({ fetch, url }) => {
  const filters = new URLSearchParams();

  const q = url.searchParams.get("q");
  const category = url.searchParams.get("category");
  const condition = url.searchParams.get("condition");
  const minPrice = url.searchParams.get("minPrice");
  const maxPrice = url.searchParams.get("maxPrice");

  if (q) filters.set("q", q);
  if (category) filters.set("category", category);
  if (condition) filters.set("condition", condition);
  if (minPrice) filters.set("minPrice", minPrice);
  if (maxPrice) filters.set("maxPrice", maxPrice);
  filters.set("limit", "40");

  const response = await fetch(`/api/listings?${filters.toString()}`);
  if (!response.ok) {
    throw error(response.status, "Failed to load listings");
  }

  const listings = await response.json();
  return { listings };
};
