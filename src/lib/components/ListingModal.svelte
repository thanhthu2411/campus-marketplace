<script lang="ts">
  import { untrack } from "svelte";
  import {
    LISTING_PHOTO_TYPES,
    MAX_LISTING_PHOTO_BYTES,
    MAX_LISTING_PHOTOS,
  } from "#lib/listing-photo-limits.ts";
  import {
    CREATE_LISTING_STATUSES,
    LISTING_CONDITIONS,
    LISTING_STATUSES,
    type Listing,
    type ListingCategory,
    type ListingCondition,
    type Address,
    type ListingStatus,
  } from "../types/types.mts";

  // Modal properties
  interface Props {
    open: boolean;
    listing?: Listing | null;
    onCancel: () => void;
    onSubmit: (body: FormData) => Promise<Response | void>;
  }

  let { open, listing = null, onCancel, onSubmit }: Props = $props();

  // Listing categories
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

  let selectedStatus = $state<ListingStatus>("Available");
  const statusOptions = $derived<readonly ListingStatus[]>(
    listing ? LISTING_STATUSES : CREATE_LISTING_STATUSES,
  );

  // State options
  const states: Address["state"][] = [
    "AL",
    "AK",
    "AZ",
    "AR",
    "CA",
    "CO",
    "CT",
    "DE",
    "DC",
    "FL",
    "GA",
    "HI",
    "ID",
    "IL",
    "IN",
    "IA",
    "KS",
    "KY",
    "LA",
    "ME",
    "MD",
    "MA",
    "MI",
    "MN",
    "MS",
    "MO",
    "MT",
    "NE",
    "NV",
    "NH",
    "NJ",
    "NM",
    "NY",
    "NC",
    "ND",
    "OH",
    "OK",
    "OR",
    "PA",
    "RI",
    "SC",
    "SD",
    "TN",
    "TX",
    "UT",
    "VA",
    "VT",
    "WA",
    "WV",
    "WI",
    "WY",
  ];

  // Form values
  let name = $state("");
  let description = $state("");
  let price = $state<number | null | undefined>();
  let category = $state<ListingCategory | "">("");
  let condition = $state<ListingCondition | "">("");

  let street = $state("");
  let city = $state("");
  let addressState = $state<Address["state"] | "">("");
  let zipCode = $state("");
  let country = $state("USA");

  let images = $state<File[]>([]);
  let error = $state("");
  let saving = $state(false);

  // Load the form when the modal opens
  $effect(() => {
    if (!open) return;

    const currentListing = listing;

    untrack(() => {
      name = currentListing?.name ?? "";
      description = currentListing?.description ?? "";
      price = currentListing?.price;
      category = currentListing?.category ?? "";
      condition = currentListing?.condition ?? "";
      selectedStatus =
        statusOptions.find(
          (status) =>
            status.toLowerCase() === currentListing?.status.toLowerCase(),
        ) ?? "Available";

      street = currentListing?.address?.street ?? "";
      city = currentListing?.address?.city ?? "";
      addressState = currentListing?.address?.state ?? "";
      zipCode = currentListing?.address?.zipCode ?? "";
      country = currentListing?.address?.country ?? "USA";

      images = [];
      error = "";
    });
  });

  // Get selected images
  function handleFiles(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    images = Array.from(input.files ?? []);
  }

  // Check and submit the form
  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (saving) return;
    error = "";

    if (!name.trim()) {
      error = "Listing name is required.";
      return;
    }

    if (!category) {
      error = "Please select a category.";
      return;
    }

    if (!condition) {
      error = "Please select a condition.";
      return;
    }

    // Price is required and cannot be negative
    const numericPrice = price;

    if (
      numericPrice === undefined ||
      numericPrice === null ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      error = "Please enter a valid price of zero or greater.";
      return;
    }

    // Check address if entered
    const hasAddress = [street, city, addressState, zipCode].some(
      (field) => field.trim() !== "",
    );

    if (
      hasAddress &&
      (!street.trim() ||
        !city.trim() ||
        !addressState ||
        !zipCode.trim() ||
        !country.trim())
    ) {
      error = "Please complete all address fields.";
      return;
    }

    // Check image files
    if (images.length > MAX_LISTING_PHOTOS) {
      error = `Choose up to ${MAX_LISTING_PHOTOS} listing photos.`;
      return;
    }
    if (images.some((file) => file.type && !LISTING_PHOTO_TYPES.includes(file.type))) {
      error = "Choose JPEG, PNG, or WebP photos.";
      return;
    }
    if (images.some((file) => file.size > MAX_LISTING_PHOTO_BYTES)) {
      error = `Each photo must be ${MAX_LISTING_PHOTO_BYTES / 1024} KB or smaller.`;
      return;
    }

    const address: Address | undefined = hasAddress
      ? {
          street: street.trim(),
          city: city.trim(),
          state: addressState as Address["state"],
          zipCode: zipCode.trim(),
          country: country.trim(),
        }
      : undefined;

    const body = new FormData();
    body.append("name", name);
    body.append("description", description);
    body.append("price", `${price}`);
    body.append("category", category);
    body.append("condition", condition);
    body.append("status", selectedStatus);
    for (const image of images) {
      body.append("images", image);
    }
    // Send data to the parent page
    saving = true;
    try {
      const response = await onSubmit(body);
      if (response && !response.ok) {
        const result = await response.json().catch(() => null);
        error = response.status === 413
          ? "The photo upload is too large."
          : (result?.error?.message ?? result?.message ?? "Could not save the listing.");
      }
    } catch {
      error = "Could not save the listing. Please try again.";
    } finally {
      saving = false;
    }
  }
</script>

{#if open}
  <div class="listing-modal-backdrop">
    <div
      class="listing-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-modal-title"
      tabindex="-1"
    >
      <!-- Modal header -->
      <div class="listing-modal-header">
        <h2 id="listing-modal-title">
          {listing ? "Edit Listing" : "Create New Listing"}
        </h2>

        <button
          type="button"
          class="btn btn-ghost btn-circle"
          aria-label="Close listing form"
          onclick={onCancel}
        >
          ✕
        </button>
      </div>

      <form onsubmit={handleSubmit} class="listing-modal-form">
        <!-- Listing name -->
        <div class="listing-field">
          <label for="listing-name">Listing Name *</label>
          <input
            id="listing-name"
            class="input input-bordered"
            type="text"
            bind:value={name}
            maxlength="120"
            required
          />
        </div>

        {#if listing}
          <div
            role="group"
            aria-label="Listing status"
            class="relative grid auto-cols-fr grid-flow-col rounded-full bg-base-200"
          >
            <span
              aria-hidden="true"
              class="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-primary transition-transform duration-200 motion-reduce:transition-none"
              style:width={`${100 / statusOptions.length}%`}
              style:transform={`translateX(${statusOptions.indexOf(selectedStatus) * 100}%)`}
            ></span>
            {#each statusOptions as status}
              <button
                type="button"
                aria-pressed={selectedStatus === status}
                class="relative cursor-pointer rounded-full px-2 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
                class:text-primary-content={selectedStatus === status}
                onclick={() => (selectedStatus = status)}
              >
                {status}
              </button>
            {/each}
          </div>
        {/if}

        <!-- Description -->
        <div class="listing-field">
          <label for="listing-description">Description</label>
          <textarea
            id="listing-description"
            class="textarea textarea-bordered"
            rows="4"
            bind:value={description}></textarea>
        </div>

        <!-- Price -->
        <div class="listing-field">
          <label for="listing-price">Price ($) *</label>
          <input
            id="listing-price"
            class="input input-bordered"
            type="number"
            min="0"
            step="0.01"
            bind:value={price}
            required
          />
        </div>

        <!-- Category -->
        <div class="listing-field">
          <label for="listing-category">Category *</label>
          <select
            id="listing-category"
            class="select select-bordered"
            bind:value={category}
            required
          >
            <option value="">Select a category</option>
            {#each categories as item}
              <option value={item.value}>{item.label}</option>
            {/each}
          </select>
        </div>

        <!-- Condition -->
        <div class="listing-field">
          <label for="listing-condition">Condition *</label>
          <select
            id="listing-condition"
            class="select select-bordered"
            bind:value={condition}
            required
          >
            <option value="">Select condition</option>
            {#each LISTING_CONDITIONS as item}
              <option value={item}>{item}</option>
            {/each}
          </select>
        </div>

        <!-- Address -->
        <fieldset class="listing-address">
          <legend>Address (optional)</legend>

          <div class="listing-field">
            <label for="listing-street">Street</label>
            <input
              id="listing-street"
              class="input input-bordered"
              type="text"
              bind:value={street}
            />
          </div>

          <div class="listing-address-grid">
            <div class="listing-field">
              <label for="listing-city">City</label>
              <input
                id="listing-city"
                class="input input-bordered"
                type="text"
                bind:value={city}
              />
            </div>

            <div class="listing-field">
              <label for="listing-state">State</label>
              <select
                id="listing-state"
                class="select select-bordered"
                bind:value={addressState}
              >
                <option value="">Select state</option>
                {#each states as abbreviation}
                  <option value={abbreviation}>{abbreviation}</option>
                {/each}
              </select>
            </div>
          </div>

          <div class="listing-address-grid">
            <div class="listing-field">
              <label for="listing-zip">ZIP Code</label>
              <input
                id="listing-zip"
                class="input input-bordered"
                type="text"
                bind:value={zipCode}
              />
            </div>

            <div class="listing-field">
              <label for="listing-country">Country</label>
              <input
                id="listing-country"
                class="input input-bordered"
                type="text"
                bind:value={country}
              />
            </div>
          </div>
        </fieldset>

        <!-- Image upload -->
        <div class="listing-field">
          <label for="listing-images">Images (optional)</label>
          <input
            id="listing-images"
            class="file-input file-input-bordered"
            type="file"
            accept={LISTING_PHOTO_TYPES.join(",")}
            multiple
            onchange={handleFiles}
          />

          {#if images.length > 0}
            <p class="listing-file-count">
              {images.length} image(s) selected
            </p>
          {/if}
        </div>

        <!-- Error message -->
        {#if error}
          <p class="listing-form-error" role="alert">
            {error}
          </p>
        {/if}

        <!-- Form buttons -->
        <div class="listing-modal-actions">
          <button type="button" class="btn btn-outline" disabled={saving} onclick={onCancel}>
            Cancel
          </button>

          <button type="submit" class="btn btn-primary" disabled={saving}>
            {listing ? "Save Changes" : "Create Listing"}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

<style>
  /* Modal background */
  .listing-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgb(0 0 0 / 55%);
  }
  /* Modal box */
  .listing-modal {
    width: 100%;
    max-width: 650px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 28px;
    border-radius: 18px;
    background: var(--color-base-100);
    color: var(--color-base-content);
    box-shadow: 0 20px 60px rgb(0 0 0 / 20%);
  }

  /* Header */
  .listing-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
  }

  .listing-modal-header h2 {
    font-size: 26px;
    font-weight: 700;
  }

  /* Form layout */
  .listing-modal-form,
  .listing-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .listing-modal-form {
    gap: 20px;
  }

  .listing-field label,
  .listing-address legend {
    font-size: 14px;
    font-weight: 600;
  }

  .listing-field input,
  .listing-field select,
  .listing-field textarea {
    width: 100%;
  }

  /* Address fields */
  .listing-address {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px;
    border: 1px solid var(--color-base-300);
    border-radius: 12px;
  }

  .listing-address legend {
    padding: 0 6px;
  }

  .listing-address-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  /* Image selection */
  .listing-file-count {
    font-size: 13px;
    color: var(--color-neutral);
  }

  /* Validation error */
  .listing-form-error {
    padding: 12px;
    border-radius: 8px;
    background: #fee2e2;
    color: #991b1b;
    font-size: 14px;
  }

  /* Action buttons */
  .listing-modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 8px;
  }

  /* Mobile layout */
  @media (max-width: 600px) {
    .listing-modal {
      padding: 20px;
    }

    .listing-modal-header h2 {
      font-size: 22px;
    }

    .listing-address-grid {
      grid-template-columns: 1fr;
    }

    .listing-modal-actions {
      flex-direction: column-reverse;
    }

    .listing-modal-actions button {
      width: 100%;
    }
  }
</style>
