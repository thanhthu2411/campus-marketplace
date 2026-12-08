// This file defines global TypeScript types for the SvelteKit application.
// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { auth } from "#lib/auth.js";

declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
    interface Locals {
      authSession: typeof auth.$Infer.Session | null;
    }
  }
}

export {};
