<!-- This file defines the frontend UI for the home page. -->
<script lang="ts">
    import ListingCard from "#lib/components/ListingCard.svelte";
    import Button from "#lib/components/Button.svelte";
    import {Check} from "@lucide/svelte";
    import ListingModal from "#lib/components/ListingModal.svelte"
    import type {PageProps} from "./$types";
    import { invalidateAll } from "$app/navigation";

    let {data}: PageProps = $props();
    let isModalOpen = $state(false);

    const handleCancel = () => {
        isModalOpen = false
    }

    const handleSubmit = async (formData) => {
        const res = await fetch("/api/listings", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(formData)
        })

        if (!res.ok) {
            return
        }

        isModalOpen = false
        invalidateAll() // rerun load() for updated data
    }


</script>

<section class="home-page">
    <div class="listings-container">
        <div class="homepage-heading">
            <h1>Recent Listings</h1>
            <div class="action-container">
                <Button class="create-btn" text="+ Create" onclick={() => isModalOpen=true}></Button>
                <a href="/listings" class="view-all-link">View all →</a>
            </div>
        </div>
        <div class="listings-grid">
            {#if data.listings.length === 0}
                <p>No listings</p>
            {:else}
                {#each data.listings as listing (listing._id)}
                    <ListingCard {listing} seller={listing.seller}/>
                {/each}
            {/if}
        </div>
    </div>
    <aside class="create-listing-container bg-[#ffe3d2]">
        <div class="top">
            <h2>Create a New Listing</h2>
            <p>Sell your items or services to fellow students on campus!</p>
            <Button text="+ Create Listing" onclick={() => isModalOpen=true}></Button>
        </div>
        <div class="bottom">
            <h3>Current Tips</h3>
            <ul>
                <li>
                    <Check class="bg-[#d9480f] text-white rounded-full p-1" size={14}/>
                    Set a fair price
                </li>
                <li>
                    <Check class="bg-[#d9480f] text-white rounded-full p-1" size={14}/>
                    Choose the right category
                </li>
                <li>
                    <Check class="bg-[#d9480f] text-white rounded-full p-1" size={14}/>
                    Add clear photos
                </li>
            </ul>
        </div>
    </aside>
</section>
<ListingModal open={isModalOpen} onCancel={handleCancel} onSubmit={handleSubmit}/>


<style>
    .home-page {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 280px;
        gap: 1.5rem;
        grid-template-rows: minmax(0, 1fr);
        height: calc(100dvh - 76px);
        overflow: hidden;
        margin: 0 auto;
        max-width: 1200px;
        padding: 1.5rem 1rem;
    }

    .listings-container {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        min-height: 0;
    }

    .homepage-heading {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;

        h1 {
            font-size: 1.2rem;
            font-weight: bold;
        }

        .action-container {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 0.8rem;
        }
    }

    .action-container :global(.create-btn) {
        display: none;
    }

    .view-all-link {
        &:hover {
            text-decoration: underline;
        }
    }

    .listings-grid {
        overflow-y: auto;
        min-height: 0;
        flex: 1;

        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        gap: 1rem;
    }

    .create-listing-container {
        padding: 1.5rem 1rem;
        border: 1px solid rgba(217, 72, 15, 0.12);
        border-radius: 8px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05),
        0 10px 15px -3px rgba(217, 72, 15, 0.08);

        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1rem;

        .top {
            display: flex;
            flex-direction: column;
            gap: 0.8rem;
            text-align: center;
            border-bottom: 1px solid var(--color-base-300);
            padding: 2rem 0;

            h2 {
                font-size: 1.4rem;
                font-weight: bold;
            }
        }

        .bottom {
            h3 {
                font-weight: bold;
            }

            ul {
                display: flex;
                flex-direction: column;
                gap: 0.6rem;

                li {
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    gap: 0.5rem;
                }
            }
        }
    }

    @media (max-width: 900px) {
        .home-page {
            height: auto;
            grid-template-rows: none;
            grid-template-columns: minmax(0, 1fr);
        }

        .listings-grid {
            overflow-y: visible;
        }

        .create-listing-container {
            display: none;
        }

        .action-container :global(.create-btn) {
            display: inline-flex;
        }
    }

</style>
