# Campus Marketplace

Campus Marketplace is a full-stack SvelteKit application for buying and selling items within a campus community. Users can browse available listings, filter by search term, category, condition, and price range, create listings, and manage their own listings. The application uses TypeScript, MongoDB, Better Auth, and a REST API implemented with SvelteKit server routes.

## Team members

- Angelique Legaspi
- Honami Gonda
- Jonas Kennedy
- Thu Dong

## Technology stack

- SvelteKit and Svelte 5
- TypeScript
- MongoDB
- Better Auth with email/password authentication
- Tailwind CSS and DaisyUI
- Swagger UI and OpenAPI

## Requirements

- Node.js 20 or newer
- npm
- A MongoDB database, either local or MongoDB Atlas

## Setup and installation

1. Clone the repository and move into the project directory.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file from `.env.example` and provide the database and authentication values:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017
   MONGO_DATABASE=campus-marketplace
   BETTER_AUTH_URL=http://localhost:5173
   BETTER_AUTH_SECRET=replace-with-a-long-random-secret
   ```

   `BETTER_AUTH_URL` should match the application URL used in development or deployment. `BETTER_AUTH_SECRET` should be kept private.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173` in a browser.

### Optional database seed

To reset the `users` and `listings` collections and insert sample data, run:

```bash
npm run seed
```

The seed command drops and recreates those two collections, so use it only when resetting development data is acceptable.

### Other scripts

```bash
npm run check    # Run Svelte and TypeScript checks
npm run build    # Create a production build
npm run start    # Start the production build
npm run preview  # Preview a production build locally
```

## Application pages

- `/` — Browse available listings and use filters.
- `/listings` — View the listings collection.
- `/listings/:id` — View listing details and seller information.
- `/login` — Sign in with email and password.
- `/signup` — Create an account.
- `/my-listings` — View and create listings for the signed-in user.
- `/api/docs` — Open the interactive Swagger API documentation.

## API documentation

The complete OpenAPI document is available in [openapi.yaml](./openapi.yaml) and is served by the application at `/api/openapi.yaml`. Interactive documentation is available at `/api/docs` while the application is running.

All request bodies use JSON unless otherwise stated. Authentication is handled with the HTTP-only session cookie created by Better Auth. Listing IDs are MongoDB ObjectId values.

### Listings

| Method and path            | Access        | Description                                                                                                                    | Success response                  |
| -------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| `GET /api/listings`        | Public        | Returns available listings. Supports `q`, `category`, `condition`, `minPrice`, `maxPrice`, and `limit` query parameters.       | `200` with an array of listings   |
| `GET /api/listings/:id`    | Public        | Returns one listing by ID.                                                                                                     | `200` with a listing object       |
| `POST /api/listings`       | Signed in     | Creates a listing. Accepted fields include `name`, `description`, `price`, `category`, `condition`, `imageUrls`, and `status`. | `201` with `{ "listing": {...} }` |
| `PUT /api/listings/:id`    | Listing owner | Updates one or more listing fields or changes the status.                                                                      | `200` with `{ "listing": {...} }` |
| `DELETE /api/listings/:id` | Listing owner | Deletes a listing.                                                                                                             | `204` with no response body       |
| `GET /api/my-listings`     | Signed in     | Returns the current user's listings, including listings that are available or sold.                                            | `200` with an array of listings   |

Listing statuses are `Available`, `Pending`, and `Sold`. New listings default to `Available` and can also be created as `Pending`. Only an existing listing can be marked `Sold`. An `Available` listing requires a name, a nonnegative price, a category, and a condition. `Pending` listings may be incomplete.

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

### Authentication

Better Auth provides these routes:

| Method and path                | Description                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `POST /api/auth/sign-up/email` | Creates an account using `name`, `firstName`, `lastName`, `email`, and `password`. |
| `POST /api/auth/sign-in/email` | Signs in using `email` and `password`.                                             |
| `POST /api/auth/sign-out`      | Ends the current session.                                                          |

### Error responses

Marketplace API errors use this shape:

```json
{
  "error": {
    "code": "INVALID_LISTING",
    "message": "Price must be non-negative."
  }
}
```

Common status codes are `400` for invalid input, `401` for an unauthenticated request, `403` for an unauthorized owner action, `404` when a listing cannot be found, and `500` for an unexpected server error.

## Software testing and verification

The project currently uses the following verification commands:

```bash
npm run check
npm run build
```

`npm run check` runs Svelte and TypeScript validation. `npm run build` verifies that the application can be compiled for production. There is currently no dedicated automated unit or end-to-end test suite configured in `package.json`; API behavior can be checked through Swagger UI at `/api/docs` or with an API client while the development server is running.

## Known issues and future improvements

- The listing detail page currently displays listing information but does not yet provide action buttons for actions such as contacting the seller, editing, deleting, or marking a listing as sold.
- Dedicated automated unit and end-to-end tests should be added for authentication, listing validation, ownership checks, filtering, and the main user flows.
- The API contract includes planned optional features such as image uploads, favorites, sorting, and a current-user profile endpoint; these are not currently implemented as application routes.
