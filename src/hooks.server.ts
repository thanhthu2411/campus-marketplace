import mongoDb from "#lib/server/db.ts";
import type { ServerInit } from "@sveltejs/kit/hooks";

export const init: ServerInit = async () => {
  await mongoDb.initDb();
};
