# Campus Marketplace

Campus Marketplace is a full-stack SvelteKit application for buying and selling within a campus community. Users can browse available listings, filter by search term, category, condition, and price range, and sign in to create and manage their own listings.

## Team members

- Angelique Legaspi
- Honami Gonda
- Jonas Kennedy
- Thu Dong

## Technology stack

- SvelteKit and Svelte 5 for the UI and REST API
- TypeScript
- MongoDB
- Better Auth with email/password authentication
- Tailwind CSS and DaisyUI
- Swagger UI and OpenAPI

## Requirements

- Node.js 22.17+ on the 22.x line, or Node.js 24+
- npm
- MongoDB running locally or a MongoDB Atlas database

## Setup and installation

1. Clone the repository and move into the project directory.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy [`.env.example`](./.env.example) to `.env` and set your database and authentication values:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017
   MONGO_DATABASE=campus-marketplace
   BETTER_AUTH_URL=http://localhost:5173
   BETTER_AUTH_SECRET=replace-with-a-long-random-secret
   ```

   Use the URL where the app actually runs for `BETTER_AUTH_URL`, and keep `BETTER_AUTH_SECRET` private.

4. Start the development server and open [http://localhost:5173](http://localhost:5173):

   ```bash
   npm run dev
   ```

### Optional database seed

```bash
npm run seed
```

This drops and recreates the `users` and `listings` collections in the configured database and inserts sample data. Use it only on a development database you want to reset. The sample users have placeholder password hashes; create an account through the app to sign in.

### Other scripts

```bash
npm run check    # Run Svelte and TypeScript checks
npm run build    # Create a production build
npm run start    # Start the production build
npm run preview  # Preview a production build locally
```

## Application pages

- `/` — Browse recent available listings and filter by search term, category, condition, or price range.
- `/listings` — View all available listings.
- `/listings/:id` — View listing details and seller information. The seller can edit the listing, change its status (including marking it sold), or delete it after confirming.
- `/login` — Sign in with email and password.
- `/signup` — Create an account.
- `/my-listings` — View, filter, and create your own listings. Successful deletion returns the seller here.
- `/api/docs` — Open the interactive Swagger API documentation.

## Frontend and backend organization

SvelteKit contains both frontend and backend code in one project, but the code is separated by file conventions.

### Frontend pages

Frontend pages use `+page.svelte`.

Example:

```text
src/routes/listings/+page.svelte
```

## REST API contract

The listings and authentication tables below describe implemented routes. JSON is used unless noted. Listing IDs in URL paths are 24-character hexadecimal MongoDB ObjectId strings. User IDs are strings, and timestamps are ISO 8601 strings. Signed-in requests use the HTTP-only session cookie set by Better Auth.

With the app running, open `/api/docs` for interactive Swagger UI. The [OpenAPI specification](./openapi.yaml) is served at `/api/openapi.yaml`. It also describes planned behavior; use the tables below for current route behavior and response shapes.

### Listings

| Method and path | Request and access | Success response |
| --- | --- | --- |
| `GET /api/listings` | Public. Returns only `Available` listings. Supports `q` (case-insensitive search of name or description), `category`, `condition`, `minPrice`, `maxPrice`, and `limit`. Filters can be combined. | `200` with an array of listings; no matches returns `[]`. |
| `GET /api/listings/:id` | Public. Returns one listing by ID. | `200` with a listing object. |
| `POST /api/listings` | Sign-in required. Accepts `Available` (the default) or `Pending`. Set `Sold` through the update endpoint. | `201` with `{ "listing": {...} }` and a `Location` header with the new listing's URL. |
| `PUT /api/listings/:id` | Owner only. Send one or more editable fields, a `status`, or both. Omitted fields are unchanged. | `200` with `{ "listing": {...} }`. |
| `DELETE /api/listings/:id` | Owner only. No request body. | `204` with no response body. |
| `GET /api/my-listings` | Sign-in required. Returns the current user's `Available`, `Pending`, and `Sold` listings. | `200` with an array of listings. |

Editable listing fields are `name`, `description`, `price`, `category`, `condition`, and `imageUrls`. An available listing requires a nonblank `name`, a nonnegative numeric `price`, and a valid `category` and `condition`. A `Pending` listing can be incomplete; validate the resulting listing before changing its status to `Available`. Updates may set `status` to `Pending`, `Available`, or `Sold`. The server sets `id`, `sellerId`, `createdAt`, and `updatedAt`; clients do not supply those fields.

Example create request:

```json
{
  "name": "Calculus Textbook",
  "description": "Lightly used textbook.",
  "price": 45,
  "category": "books",
  "condition": "Used: Good",
  "status": "Available"
}
```

Example create response:

```json
{
  "listing": {
    "id": "507f1f77bcf86cd799439012",
    "sellerId": "507f1f77bcf86cd799439011",
    "name": "Calculus Textbook",
    "description": "Lightly used calculus textbook.",
    "price": 45,
    "category": "books",
    "condition": "Used: Good",
    "imageUrls": ["https://example.com/images/calculus-textbook.jpg"],
    "status": "Available",
    "createdAt": "2026-12-03T17:00:00Z",
    "updatedAt": "2026-12-03T17:00:00Z"
  }
}
```

An incomplete `Pending` listing may omit fields that have not been filled in. Collection responses contain listing objects directly, without a `listings` wrapper.

### Users and authentication

| Method and path | Request and access | Success response |
| --- | --- | --- |
| `POST /api/auth/sign-up/email` | Send `name`, `firstName`, `lastName`, `email`, and `password`. | `200` with `{ "user": {...}, "token": "..." }`. With automatic sign-in enabled, also sets an HTTP-only session cookie. |
| `POST /api/auth/sign-in/email` | Send `email` and `password`. | `200` with `{ "user": {...}, "token": "...", "redirect": false }` when no callback URL is supplied; sets an HTTP-only session cookie. |
| `POST /api/auth/sign-out` | No request body required. Ends the current session and clears its cookie. | `200` with `{ "success": true }`. |

The frontend can call these Better Auth routes with same-origin `fetch`; it does not need the client SDK. Better Auth auth responses use `name`, `firstName`, and `lastName` rather than `userName`. Auth responses do not include passwords or password hashes.

### Planned image uploads

| Method and path | Request and access | Success response |
| --- | --- | --- |
| `POST /api/uploads/images` | Sign-in required. Send `multipart/form-data` with a single `image` field. Validate the file type and size before storing it. | `201` with `{ "url": "https://..." }`. Use that URL in the listing's `imageUrls`. |

### Errors

Listing write endpoints use this JSON error shape. Listing read endpoints can return SvelteKit errors, and Better Auth's built-in endpoints return their own errors, such as a top-level `code` and `message`; duplicate sign-up returns `422` with the current configuration.

```json
{
  "error": {
    "code": "INVALID_LISTING",
    "message": "Price must be non-negative."
  }
}
```

| Status | When to use it |
| --- | --- |
| `400` | Invalid JSON, fields, filters, ID format, or upload. |
| `401` | Sign-in required or login credentials are invalid. |
| `403` | A signed-in caller cannot perform the requested write. |
| `404` | The requested listing does not exist. |
| `500` | An unexpected server error; do not expose internal error details. |

### Planned optional features

| Method and path | Behavior |
| --- | --- |
| `GET /api/users/me` | Sign-in required. Return the current user's profile with `id`, `email`, and `userName`. |
| `GET /api/listings?sort=price_asc` | Sort available listings by increasing price. Can be combined with search and category. |
| `GET /api/listings?sort=newest` | Sort available listings by newest first. Can be combined with search and category. |
| `POST /api/users/me/favorites/:id` | Sign-in required. Save the listing; return `201` with `{ "listingId": "..." }` on first save or `204` if already saved. |
| `DELETE /api/users/me/favorites/:id` | Sign-in required. Remove the favorite; return `204` even if it was already absent. |

## Software testing and verification

Run `npm run check` for Svelte and TypeScript validation and `npm run build` to verify the production build. There is no dedicated automated unit or end-to-end test suite configured in [`package.json`](./package.json). With the development server running, verify the API through Swagger UI at `/api/docs` or with an API client.

## Known issues and future improvements

- Contacting a seller is not yet available from the listing details page.
- The detail API does not yet enforce the planned owner-only visibility for `Pending` and `Sold` listings or omit private address details.
- Image uploads, favorites, API sorting, and a current-user profile endpoint are planned, not implemented.
- Add automated coverage for authentication, listing validation, ownership checks, filtering, and the main user flows.

