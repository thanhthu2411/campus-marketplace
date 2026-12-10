import { error } from "@sveltejs/kit";
import type { PageLoad } from "./$types";
import type { Listing, User } from "#lib/types/types.mts";

export const load: PageLoad = async ({ params, fetch }) => {
  const response = await fetch(`/api/listings/${params.id}`);

  if (!response.ok) {
    error(response.status, "Unable to load listing");
  }

  const listing: Listing & { seller?: User | null } =
    await response.json();

  return { listing };
};
