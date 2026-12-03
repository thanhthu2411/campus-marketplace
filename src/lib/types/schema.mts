// MongoDB structural schemas for the models in types.mts.
const addressSchema = {
  bsonType: 'object',
  additionalProperties: false,
  required: ['street', 'city', 'state', 'zipCode', 'country'],
  properties: {
    street: { bsonType: 'string' },
    city: { bsonType: 'string' },
    state: {
      enum: [
        'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
        'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
        'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
        'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
        'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
      ],
    },
    zipCode: { bsonType: 'string' },
    country: { bsonType: 'string' },
  },
};

const imagesSchema = {
  bsonType: 'object',
  additionalProperties: false,
  properties: {
    primarySmall: { bsonType: 'string' },
    primaryMedium: { bsonType: 'string' },
    primaryLarge: { bsonType: 'string' },
    primaryExtraLarge: { bsonType: 'string' },
    extraImages: {
      bsonType: 'array',
      items: {
        bsonType: 'object',
        additionalProperties: false,
        required: ['title', 'src'],
        properties: {
          title: { bsonType: 'string' },
          src: { bsonType: 'string' },
        },
      },
    },
  },
};

export const userSchema = {
  $jsonSchema: {
    bsonType: 'object',
    title: 'User',
    additionalProperties: false,
    required: ['name', 'firstName', 'lastName', 'email', 'passwordHash', 'userName', 'createdAt', 'modifiedAt'],
    properties: {
      _id: { bsonType: 'string' },
      name: { bsonType: 'string' },
      firstName: { bsonType: 'string' },
      lastName: { bsonType: 'string' },
      email: { bsonType: 'string' },
      passwordHash: { bsonType: 'string' },
      userName: { bsonType: 'string' },
      address: addressSchema,
      phoneNumbers: {
        bsonType: 'array',
        items: {
          bsonType: 'object',
          additionalProperties: false,
          required: ['type', 'number'],
          properties: {
            type: { bsonType: 'string' },
            number: { bsonType: 'string' },
          },
        },
      },
      createdAt: { bsonType: 'date' },
      modifiedAt: { bsonType: 'date' },
    },
  },
};

export const listingSchema = {
  $jsonSchema: {
    bsonType: 'object',
    title: 'Listing',
    additionalProperties: false,
    required: ['_id', 'id', 'sellerId', 'category', 'name', 'status', 'createdAt', 'modifiedAt'],
    properties: {
      _id: { bsonType: 'string' },
      id: { bsonType: 'string' },
      sellerId: { bsonType: 'string' },
      category: {
        enum: [
          'clothes', 'books', 'electronics', 'furniture', 'dorm-supplies',
          'school-supplies', 'transportation', 'other',
        ],
      },
      name: { bsonType: 'string' },
      images: imagesSchema,
      description: { bsonType: 'string' },
      price: { bsonType: ['int', 'long', 'double', 'decimal'] },
      address: addressSchema,
      condition: { enum: ['new', 'like-new', 'good', 'fair', 'poor', 'broken/for parts'] },
      status: { enum: ['draft', 'available', 'sold'] },
      createdAt: { bsonType: 'date' },
      modifiedAt: { bsonType: 'date' },
    },
  },
};
