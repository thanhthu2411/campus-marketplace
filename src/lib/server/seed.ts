import mongoDb from "./db.js";
import { ObjectId } from "mongodb";

const user1Id = new ObjectId("507f1f77bcf86cd799439011");
const user2Id = new ObjectId("507f1f77bcf86cd799439012");

const now = new Date();

const sampleUsers = [
  {
    _id: user1Id,
    name: "John Doe",
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    passwordHash: "seed-placeholder-hash", // not a real hash
    userName: "johndoe",
    createdAt: now,
    modifiedAt: now,
  },
  {
    _id: user2Id,
    name: "Sarah Chen",
    firstName: "Sarah",
    lastName: "Chen",
    email: "sarah@example.com",
    passwordHash: "seed-placeholder-hash",
    userName: "sarahchen",
    createdAt: now,
    modifiedAt: now,
  },
];

const sampleListings = [
  {
    sellerId: user1Id,
    name: "Calculus Textbook",
    description: "Lightly used calculus textbook with minimal highlighting.",
    price: 45,
    address: "Student Union, Campus",
    category: "Books",
    condition: "good",
    imageUrls: ["https://example.com/images/calculus-textbook.jpg"],
    status: "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  },
  {
    sellerId: user2Id,
    name: "Backpack",
    description: "Black backpack in great condition.",
    price: 25,
    address: "Library, Campus",
    category: "Clothing",
    condition: "like new",
    imageUrls: ["https://example.com/images/backpack.jpg"],
    status: "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  },
];


const init = async () => {
  try {
    await mongoDb.initDb();
    await seedUsers();
    await seedListings();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoDb.closeDb();
  }
};

const resetCollection = async (name: string) => {
  const db = mongoDb.getDb();
  try {
    await db.collection(name).drop();
  } catch {
    // collection didn't exist yet: fine
  }
  return db.createCollection(name);
};

const seedUsers = async () => {
  const users = await resetCollection("users");
  const result = await users.insertMany(sampleUsers);
  console.log(`Inserted ${result.insertedCount} users`);
};

const seedListings = async () => {
  const listings = await resetCollection("listings");
  const result = await listings.insertMany(sampleListings);
  console.log(`Inserted ${result.insertedCount} listings`);
};

init();
