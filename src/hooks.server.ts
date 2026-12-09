import mongodb from "#lib/server/db.ts";
import type { ServerInit } from "@sveltejs/kit/hooks";
import { auth } from "#lib/auth.js";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { building } from "$app/env";

export const init: ServerInit = async () => {
  await mongodb.initDb();
};

export async function handle({ event, resolve }) {
  event.locals.authSession = building
    ? null
    : await auth.api.getSession({ headers: event.request.headers });

  return svelteKitHandler({ event, resolve, auth, building });
}
