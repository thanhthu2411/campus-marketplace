const createListingSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string", pattern: "\\S" },
    description: { type: "string" },
    price: { type: "number", minimum: 0 },
    category: {
      type: "string",
      enum: [
        "clothes",
        "books",
        "electronics",
        "furniture",
        "dorm-supplies",
        "school-supplies",
        "transportation",
        "other",
      ],
    },
    condition: {
      type: "string",
      enum: ["new", "like-new", "good", "fair", "poor", "broken/for parts"],
    },
    imageUrls: {
      type: "array",
      items: { type: "string", pattern: "^https?://" },
    },
    status: { type: "string", enum: ["draft", "available"] },
  },
  // A draft can be incomplete, but a published listing needs these fields
  if: {
    properties: { status: { const: "draft" } },
    required: ["status"],
  },
  else: {
    required: ["name", "price", "category", "condition"],
  },
};

export default createListingSchema;
