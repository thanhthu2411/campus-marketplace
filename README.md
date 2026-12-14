# Campus Marketplace

Campus Marketplace is a SvelteKit application using TypeScript and MongoDB.

SvelteKit provides both the frontend and backend:

- Svelte components render the user interface.
- SvelteKit server routes handle backend logic.
- MongoDB stores application data.
- TypeScript provides type safety.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB running locally or a MongoDB Atlas database

## Installation

Install dependencies:

npm install

## Frontend and backend organization

SvelteKit contains both frontend and backend code in one project, but the code is separated by file conventions.

### Frontend pages

Frontend pages use `+page.svelte`.

Example:

```text
src/routes/listings/+page.svelte
```

## REST API contract

This section describes the intended API, including endpoints that are not yet implemented. Requests and responses use JSON unless noted. Listing and user IDs are strings, and timestamps are ISO 8601 strings.

With the app running, open `/api/docs` for interactive Swagger UI. The [OpenAPI specification](./openapi.yaml) is served at `/api/openapi.yaml`. The documentation lists planned operations, but **Try it out** only works for endpoints that have been implemented.

### Listings

| Method and path | Request and access | Success response |
| --- | --- | --- |
| `GET /api/listings` | Public. Returns only `available` listings. `search` matches part of the name, case-insensitively; `category` matches a category value. Both filters can be used together. | `200` with `{ "listings": [...] }`; no matches returns an empty array. |
| `GET /api/listings/:id` | Public for available listings. Only the owner can view a draft or sold listing. | `200` with `{ "listing": {...} }`. |
| `POST /api/listings` | Sign-in required. Send listing fields and optionally `status: "Pending"`; otherwise the status defaults to `Available`. | `201` with `{ "listing": {...} }` and a `Location` header with the new listing's URL. |
| `PUT /api/listings/:id` | Owner only. Send one or more editable fields, a `status`, or both. Omitted fields are unchanged. | `200` with `{ "listing": {...} }`. |
| `DELETE /api/listings/:id` | Owner only. No request body. | `204` with no response body. |
| `GET /api/my-listings` | Sign-in required. Returns only the current user's listings, including drafts and sold listings. | `200` with `{ "listings": [...] }`. |

Editable listing fields are `name`, `description`, `price`, `category`, `condition`, and `imageUrls`. An available listing requires a nonblank `name`, a nonnegative numeric `price`, and a valid `category` and `condition`. A `Pending` listing can be incomplete; validate the resulting listing before changing its status to `Available`. Updates may set `status` to `Pending`, `Available`, or `Sold`. The server sets `id`, `sellerId`, `createdAt`, and `updatedAt`; clients do not supply those fields.

Example listing response:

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

The collection response uses the same listing objects inside `listings`. Incomplete drafts may omit fields that have not been filled in. Do not include private address details in public listing responses.

### Users and authentication

| Method and path | Request and access | Success response |
| --- | --- | --- |
| `POST /api/auth/sign-up/email` | Send `name`, `firstName`, `lastName`, `email`, and `password`. | `200` with `{ "user": {...}, "token": "..." }`. With automatic sign-in enabled, also sets an HTTP-only session cookie. |
| `POST /api/auth/sign-in/email` | Send `email` and `password`. | `200` with `{ "user": {...}, "token": "...", "redirect": false }` when no callback URL is supplied; sets an HTTP-only session cookie. |
| `POST /api/auth/sign-out` | No request body required. Ends the current session and clears its cookie. | `200` with `{ "success": true }`. |
| `GET /api/users/me` | Sign-in required. | `200` with `{ "user": {...} }` for the current user. |

The frontend can call these Better Auth routes with same-origin `fetch`; it does not need the client SDK. Better Auth auth responses use `name`, `firstName`, and `lastName` rather than `userName`. The planned `/api/users/me` profile returns `id`, `email`, and `userName`. Neither response includes passwords or password hashes.

### Image uploads

| Method and path | Request and access | Success response |
| --- | --- | --- |
| `POST /api/uploads/images` | Sign-in required. Send `multipart/form-data` with a single `image` field. Validate the file type and size before storing it. | `201` with `{ "url": "https://..." }`. Use that URL in the listing's `imageUrls`. |

### Errors

Use one JSON shape across marketplace endpoints. Better Auth's built-in endpoints return their own errors, such as a top-level `code` and `message`; duplicate sign-up returns `422` with the current configuration.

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
| `404` | The requested listing does not exist or is not visible to the caller. |
| `500` | An unexpected server error; do not expose internal error details. |

### Optional features

| Method and path | Behavior |
| --- | --- |
| `GET /api/listings?sort=price_asc` | Sort available listings by increasing price. Can be combined with search and category. |
| `GET /api/listings?sort=newest` | Sort available listings by newest first. Can be combined with search and category. |
| `POST /api/users/me/favorites/:id` | Sign-in required. Save the listing; return `201` with `{ "listingId": "..." }` on first save or `204` if already saved. |
| `DELETE /api/users/me/favorites/:id` | Sign-in required. Remove the favorite; return `204` even if it was already absent. |

