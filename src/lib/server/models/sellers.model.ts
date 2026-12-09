
import mongoDb from "#lib/server/db.js";
import { ObjectId } from "mongodb";

// Retrieve only public seller information.
async function getSellerById(sellerId: string | ObjectId) {
  const users = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    name: string;
    userName: string;
  }>("user");

  const id = sellerId.toString();

  const possibleIds: (string | ObjectId)[] = [id];

  if (/^[0-9a-fA-F]{24}$/.test(id)) {
    possibleIds.push(new ObjectId(id));
  }

  const seller = await users.findOne(
    { _id: { $in: possibleIds } },
    { projection: { name: 1, userName: 1, id: 1 } }
  );

  if (!seller) {
    return null;
  }

  return {
    name: seller.name,
    userName: seller.userName
  };
}

export default { getSellerById };
