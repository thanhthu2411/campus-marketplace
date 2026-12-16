import { Binary, ObjectId } from "mongodb";
import mongoDb from "#lib/server/db.ts";
import type { Images } from "#lib/types/types.mts";

export interface ListingPhoto {
  bytes: Buffer;
  contentType: string;
}

interface StoredPhoto {
  _id: ObjectId;
  listingId: string;
  bytes: Binary;
  contentType: string;
}

const collection = () => mongoDb.getDb().collection<StoredPhoto>("listingImages");

export const imageUrl = (id: ObjectId) => `/api/images/${id.toHexString()}`;

export function imageUrls(images?: Images) {
  return [
    images?.primaryMedium,
    ...(images?.extraImages?.map(({ src }) => src) ?? []),
  ];
}

export async function removeListingPhotos(listingId: string, images: Images) {
  const ids = imageUrls(images).flatMap((url) => {
    const id = /^\/api\/images\/([0-9a-f]{24})$/.exec(url ?? "")?.[1];
    return id ? [new ObjectId(id)] : [];
  });
  if (ids.length) await collection().deleteMany({ listingId, _id: { $in: ids } });
}

export async function saveListingPhotos(listingId: string, photos: ListingPhoto[]): Promise<Images> {
  const documents = photos.map(({ bytes, contentType }) => ({
    _id: new ObjectId(),
    listingId,
    bytes: new Binary(bytes),
    contentType,
  }));
  const [cover, ...extras] = documents;
  if (!cover) return {};

  const images = {
    primaryMedium: imageUrl(cover._id),
    extraImages: extras.map(({ _id }, index) => ({
      title: `Photo ${index + 2}`,
      src: imageUrl(_id),
    })),
  };

  try {
    await collection().insertMany(documents);
  } catch (error) {
    await removeListingPhotos(listingId, images).catch(console.error);
    throw error;
  }
  return images;
}

export function getListingPhoto(id: ObjectId) {
  return collection().findOne({ _id: id });
}
