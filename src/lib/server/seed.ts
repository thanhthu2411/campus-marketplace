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
  {
    sellerId: user1Id,
    name: "Wireless Headphones",
    description: "Noise-cancelling wireless headphones with a charging case.",
    price: 60,
    address: "Engineering Building, Campus",
    category: "Electronics",
    condition: "like new",
    imageUrls: ["https://example.com/images/wireless-headphones.jpg"],
    status: "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  },
  {
    sellerId: user2Id,
    name: "Desk Lamp",
    description: "Adjustable LED desk lamp, perfect for late-night studying.",
    price: 18,
    address: "North Residence Hall, Campus",
    category: "Dorm Supplies",
    condition: "good",
    imageUrls: ["https://example.com/images/desk-lamp.jpg"],
    status: "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  },
  {
    sellerId: user1Id,
    name: "Mini Fridge",
    description: "Compact mini fridge with a separate freezer compartment.",
    price: 85,
    address: "West Apartments, Campus",
    category: "Furniture",
    condition: "good",
    imageUrls: ["https://example.com/images/mini-fridge.jpg"],
    status: "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  },
  {
    sellerId: user2Id,
    name: "Scientific Calculator",
    description: "Reliable scientific calculator for math and science courses.",
    price: 12,
    address: "Science Center, Campus",
    category: "School Supplies",
    condition: "fair",
    imageUrls: ["https://example.com/images/scientific-calculator.jpg"],
    status: "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  },
  {
    sellerId: user1Id,
    name: "Used Bicycle",
    description: "Lightweight commuter bicycle with a rear rack and lock.",
    price: 120,
    address: "Campus Bike Rack, Main Entrance",
    category: "Transportation",
    condition: "good",
    imageUrls: ["https://example.com/images/used-bicycle.jpg"],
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
