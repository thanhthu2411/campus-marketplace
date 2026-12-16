import { error } from "@sveltejs/kit";
import {
  MAX_LISTING_PHOTO_BYTES,
  MAX_LISTING_PHOTOS,
} from "#lib/listing-photo-limits.ts";

export function readListingFields(form: FormData) {
  const fields: Record<string, unknown> = {};
  for (const name of ["name", "description", "price", "category", "condition", "status"]) {
    const value = form.get(name);
    if (value === null) continue;
    fields[name] =
      name === "price" && typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : value;
  }
  return fields;
}

function imageType(bytes: Buffer) {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return "image/png";
  }
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    return "image/webp";
  }
  return null;
}

export async function readListingPhotos(entries: FormDataEntryValue[]) {
  if (entries.length > MAX_LISTING_PHOTOS) {
    error(400, `Choose up to ${MAX_LISTING_PHOTOS} listing photos.`);
  }

  const photos = [];
  for (const entry of entries) {
    if (typeof entry === "string" || entry.size === 0) {
      error(400, "Each photo must be a nonempty image file.");
    }
    if (entry.size > MAX_LISTING_PHOTO_BYTES) {
      error(413, `Each photo must be ${MAX_LISTING_PHOTO_BYTES / 1024} KB or smaller.`);
    }

    const bytes = Buffer.from(await entry.arrayBuffer());
    const contentType = imageType(bytes);
    if (!contentType) error(400, "Choose JPEG, PNG, or WebP photos.");
    photos.push({ bytes, contentType });
  }
  return photos;
}
