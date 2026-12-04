import type { PageLoad } from './$types';
import {error} from '@sveltejs/kit';

export const load: PageLoad = async ({fetch, url}) => {
    const response = await fetch('/api/listings?limit=40')
    if (!response.ok) {
        throw error(response.status, "Failed to load listings")
    }

    const listings = await response.json()
    return {listings}
}