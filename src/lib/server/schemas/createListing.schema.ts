import {
  CREATE_LISTING_STATUSES,
  LISTING_CATEGORIES,
  LISTING_CONDITIONS,
} from "#lib/types/types.mts";

const createListingSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string", pattern: "\\S" },
    description: { type: "string" },
    price: { type: "number", minimum: 0 },
    category: {
      type: "string",
      enum: LISTING_CATEGORIES,
    },
    condition: {
      type: "string",
      enum: LISTING_CONDITIONS,
    },
    imageUrls: {
      type: "array",
      items: { type: "string", pattern: "^https?://" },
    },
    status: {
      type: "string",
      enum: CREATE_LISTING_STATUSES,
    },
  },
  // Pending listings can be incomplete; published listings need these fields.
  if: {
    properties: { status: { const: "Pending" } },
    required: ["status"],
  },
  else: {
    required: ["name", "price", "category", "condition"],
  },
};

export default createListingSchema;
