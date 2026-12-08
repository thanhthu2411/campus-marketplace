import mongodb from "./db.js";
import { ObjectId } from "mongodb";

const sampleListingInput = {
  name: "Calculus Textbook",
  description: "Lightly used calculus textbook with minimal highlighting.",
  price: 45.0,
  category: "books",
  condition: "good",
  imageUrls: ["https://example.com/images/calculus-textbook.jpg"],
};

const sampleListing = {
  _id: new ObjectId(),
  sellerId: new ObjectId("507f1f77bcf86cd799439011"), // Replace with an existing user ID
  ...sampleListingInput,
  address: "Student Union, Campus",
  status: "available",
  createdAt: new Date(),
  updatedAt: new Date(),
  modifiedAt: new Date(),
};

const init = async () => {
  try {
    await mongodb.initDb();
    await seedListings();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongodb.closeDb();
  }
};

const seedListings = async () => {
  const client = mongodb.getClient();
  const db = client.db();

  try {
    const listings = await db.createCollection("listings");
    await listings.deleteMany({});

    const listingResult = await listings.insertOne(sampleListing);
    console.log(listingResult.insertedId);
  } catch (error) {
    console.error(error);
  }
};

init();
