// Product schema
export interface Listing {
  _id: string;
  id: string;
  sellerId: string;
  category: ListingCategory;
  name: string;
  images?: Images;
  description?: string;
  price: number;
  address?: Address;
  condition: ListingCondition;
  status: ListingStatus;
  createdAt: Date;
  modifiedAt: Date;
}

export const LISTING_CATEGORIES = [
  "clothes",
  "books",
  "electronics",
  "furniture",
  "dorm-supplies",
  "school-supplies",
  "transportation",
  "other",
] as const;
export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export const LISTING_CONDITIONS = [
  "New",
  "Used: Like-new",
  "Used: Good",
  "Used: Fair",
  "Used: Poor",
  "Used: Broken/for parts",
] as const;
export type ListingCondition = (typeof LISTING_CONDITIONS)[number];

export const LISTING_STATUSES = ["Available", "Pending", "Sold"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export const CREATE_LISTING_STATUSES = LISTING_STATUSES.filter(
  (status) => status !== "Sold",
);

export interface Images {
  primarySmall?: string;
  primaryMedium?: string;
  primaryLarge?: string;
  primaryExtraLarge?: string;
  extraImages?: ExtraImage[];
}

export interface ExtraImage {
  title: string;
  src: string;
}

// User schema
export interface User {
  _id?: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  userName: string;
  address?: Address;
  phoneNumbers?: PhoneNumber[];
  createdAt: Date;
  modifiedAt: Date;
}

export interface Address {
  street: string;
  city: string;
  state:
    | "AL"
    | "AK"
    | "AZ"
    | "AR"
    | "CA"
    | "CO"
    | "CT"
    | "DE"
    | "DC"
    | "FL"
    | "GA"
    | "HI"
    | "ID"
    | "IL"
    | "IN"
    | "IA"
    | "KS"
    | "KY"
    | "LA"
    | "ME"
    | "MD"
    | "MA"
    | "MI"
    | "MN"
    | "MS"
    | "MO"
    | "MT"
    | "NE"
    | "NV"
    | "NH"
    | "NJ"
    | "NM"
    | "NY"
    | "NC"
    | "ND"
    | "OH"
    | "OK"
    | "OR"
    | "PA"
    | "RI"
    | "SC"
    | "SD"
    | "TN"
    | "TX"
    | "UT"
    | "VT"
    | "VA"
    | "WA"
    | "WV"
    | "WI"
    | "WY";
  zipCode: string;
  country: string;
}

export interface PhoneNumber {
  type: string;
  number: string;
}

export interface ListingFormData {
  name: string;
  description: string;
  price: number;
  address?: Address;
  category: ListingCategory;
  condition: ListingCondition;
  status: ListingStatus;
  images: File[];
}
