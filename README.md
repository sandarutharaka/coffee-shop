# Ember & Bean — Full-Stack Coffee Shop & Admin Dashboard

A full-stack artisanal coffee shop website and **Admin Management Portal** built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **MongoDB Atlas + Mongoose**, **Cloudinary**, **Auth.js (`next-auth`)**, **bcryptjs**, **Zod**, **Nodemailer (Gmail SMTP)**, **GSAP + ScrollTrigger**, and **HTML Canvas**.

Designed for **Next.js and AI-assisted web development lectures**, the project demonstrates how a real database, cloud image storage, server-side validation, role-based authentication, and email delivery connect cleanly to a modern React frontend.

---

## 1. Technology Stack & Dependency Guide

| Package | Role in This Project |
| --- | --- |
| `next` (App Router) | Full-stack React framework powering pages, layouts, and API Route Handlers |
| `mongoose` | MongoDB ODM used to define schemas, indexes, and relationships |
| `cloudinary` | Official Cloudinary Node.js SDK for server-side image uploads and cleanup |
| `next-auth` (Auth.js v5) | Session management using encrypted HTTP-only cookies and Credentials login |
| `bcryptjs` | Password hashing (`salt` + slow hash) so plaintext passwords are never stored |
| `zod` | Runtime server-side validation for request bodies, query strings, and ObjectIds |
| `nodemailer` | Server-side email client sending contact form enquiries via Gmail SMTP |
| `lucide-react` & `gsap` | UI icons and the scroll-controlled 149-frame homepage coffee animation |
| `tsx` (dev) | TypeScript runner used to execute `npm run seed` and `npm run seed:admin` |

---

## 2. Environment Variable Configuration

Copy `.env.example` to `.env.local` (never commit `.env.local` to GitHub—it is excluded by `.gitignore`):

```env
MONGODB_URI=
AUTH_SECRET=
EMAIL_USER=
EMAIL_PASS=
EMAIL_TO=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### How to Configure Each Variable

1. **`MONGODB_URI`**: Your MongoDB Atlas connection string. If your URI does not include a database name path, the backend defaults to the `coffee-shop` database.
2. **`AUTH_SECRET`**: Used by Auth.js to sign and encrypt session cookies. Generate a strong random secret using either command:
   ```bash
   # Option A (OpenSSL)
   openssl rand -base64 32

   # Option B (Node.js)
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
3. **Gmail SMTP (`EMAIL_USER`, `EMAIL_PASS`, `EMAIL_TO`)**:
   - `EMAIL_USER`: Your Gmail address used as the SMTP sender.
   - `EMAIL_PASS`: A **16-character Gmail App Password** (enable 2-Step Verification on your Google Account, then generate an App Password—never use your normal Gmail login password).
   - `EMAIL_TO`: The café owner/inbox address that receives contact form enquiries.
4. **Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)**:
   - Create a free account at [cloudinary.com](https://cloudinary.com).
   - Open your **Programmable Media Dashboard** and copy your **Cloud Name**, **API Key**, and **API Secret**.
   - Restart `npm run dev` (and set these same variables in your hosting provider like Vercel) so `next.config.ts` scopes `images.remotePatterns` to your exact cloud path.

> **Security Rule**: Never add `NEXT_PUBLIC_` to `CLOUDINARY_API_SECRET` or any other secret; secrets must stay strictly on the server.

---

## 3. MongoDB Atlas Setup & Database Models

The reusable connection module in `src/lib/db.ts` caches the Mongoose connection across Next.js hot reloads and serverless invocations. A development health check is available at `GET /api/health` (without exposing credentials or host strings).

### Collections (`src/models/`)

1. **`users` (`User.ts`)**: `name`, `email` (unique, normalized lowercase), `passwordHash` (`select: false`), `role` (`"admin"`), timestamps.
2. **`categories` (`Category.ts`)**: `name` (unique), `slug` (unique), `description`, timestamps.
3. **`products` (`Product.ts`)**: `name`, `slug` (unique), `description`, `price` (positive finite number in LKR), `categoryId` (`ObjectId` referencing `Category`), `image` (local `/assets/images/...` path or Cloudinary `secure_url`), `imagePublicId` (optional `string | null` storing the Cloudinary public ID), `featured` (boolean), `isAvailable` (boolean), timestamps.
4. **`settings` (`Settings.ts`)**: Single `"primary"` document storing `businessName`, `email`, `phone`, `addressLine1`, `addressLine2`, `openingHours`, `instagramUrl`, and `facebookUrl`.
5. **`imagecleanups` (`ImageCleanup.ts`)**: Persistent retry queue recording any Cloudinary `publicId` whose deletion failed after a MongoDB product update/delete.

---

## 4. Seeding Initial Menu Data & Creating the First Admin

### Step 1: Seed Categories, Products & Default Settings

```bash
npm run seed
```

- Imports the 5 categories, 15 initial coffee/tea/pastry items, and default business settings into MongoDB Atlas.
- Safe to run multiple times: existing categories, products, and settings are preserved without overwriting edits made by an admin.
- To restore seed items to their original defaults, run `npm run seed -- --reset`.

### Step 2: Provision the Initial Admin Account

```bash
npm run seed:admin
```

- Prompts interactively for **Admin full name**, **Admin email**, and **Admin password** (or reads `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` from your shell environment).
- Hashes the password with `bcryptjs` and sets `role: "admin"`.
- Never promotes existing customer accounts automatically and stores no hardcoded passwords in source files.

---

## 5. Development & Build Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Type-check TypeScript
npx tsc --noEmit

# Run ESLint
npm run lint

# Build for production
npm run build

# Start production server
npm run start
```

Open [http://localhost:3000](http://localhost:3000).

---

## 6. API Endpoint Reference

All JSON APIs return a consistent envelope:

```json
{ "success": true, "message": "...", "data": {} }
```

or on error (`400`, `401`, `403`, `404`, `409`, `429`, `500`, `502`, `503`):

```json
{ "success": false, "message": "..." }
```

### Public Endpoints

| Method & Route | Description |
| --- | --- |
| `GET /api/health` | Development database connectivity check |
| `GET /api/products` | List available products (`isAvailable: true`) with `category`, `search`, `featured`, `page`, `limit`, `sort` |
| `GET /api/products/[id]` | Get one available product (returns `404` if missing or unavailable) |
| `GET /api/categories` | List all menu categories |
| `GET /api/settings` | Get public business contact & hours settings |
| `POST /api/contact` | Validate enquiry with Zod and send via Nodemailer + Gmail SMTP |

### Authentication Endpoints

| Method & Route | Description |
| --- | --- |
| `GET/POST /api/auth/[...nextauth]` | Auth.js v5 Credentials sign-in, session, CSRF, and sign-out handlers (admin-only) |

### Protected Admin Endpoints (`requireAdmin()` — `401` / `403`)

| Method & Route | Description |
| --- | --- |
| `GET /api/admin/stats` | Live MongoDB counts, recent products, and category distribution |
| `POST /api/admin/upload` | Protected admin endpoint uploading a validated JPEG/PNG/WebP image (`<= 3 MB`) to Cloudinary |
| `GET /api/admin/products` | List all products (including unavailable) with search, filters, sort, pagination |
| `POST /api/admin/products` | Create a new product (supports `multipart/form-data` Cloudinary upload or approved local asset) |
| `GET /api/admin/products/[id]` | Load any product for editing |
| `PATCH /api/admin/products/[id]` | Update product fields, replace/remove Cloudinary image safely, or toggle availability |
| `DELETE /api/admin/products/[id]` | Delete a product and safely destroy its unreferenced Cloudinary image |
| `GET /api/admin/categories` | List categories with assigned `productCount` aggregation |
| `POST /api/admin/categories` | Create a unique category |
| `PATCH /api/admin/categories/[id]` | Update a category |
| `DELETE /api/admin/categories/[id]` | Delete an empty category (`409` if products are still assigned) |
| `PATCH /api/admin/settings` | Update public business settings |

---

## 7. Authentication, Authorization & Product Workflow

### Authentication vs. Authorization

- **Public Browsing (No Login Required)**: Visitors browse `/`, `/menu`, `/about`, and `/contact` freely without signing in or registering.
- **Authentication (Admin Sign-In)**: `/sign-in` verifies administrator credentials against MongoDB (`User.passwordHash`) via Auth.js and sets a secure, HTTP-only session cookie. Admin accounts are provisioned strictly via `npm run seed:admin` (there is no public sign-up).
- **Authorization**:
  - `requireAdminPage()` in `src/app/admin/layout.tsx` checks the session and queries MongoDB for the user's current `admin` role, redirecting unauthenticated or non-admin requests to `/sign-in`.
  - Every `/api/admin/*` Route Handler calls `requireAdmin()`, returning `401` if unauthenticated or `403` if the user is not an `"admin"`.

### End-to-End Product Management Workflow

1. Admin signs in at `/sign-in` and is redirected to `/admin`.
2. Admin adds a new coffee item in `/admin/products/new`, selects an image (`JPEG`, `PNG`, or `WebP`, max `3 MB`) or chooses a built-in café placeholder, and previews it locally.
3. On save, `POST /api/admin/products` validates all fields and magic bytes on the server, uploads the image to Cloudinary under `coffee-shop/products`, and saves `image` + `imagePublicId` in MongoDB (rolling back the Cloudinary upload if MongoDB fails).
4. The product appears immediately on `/menu` (`GET /api/products`) and on the homepage **Signature Collection** when both `featured = true` and `isAvailable = true`.
5. Replacing an image in `/admin/products/[id]/edit` uploads the new image, updates MongoDB first, and deletes the old `imagePublicId` only when no other product references it.
6. Deleting a product in `/admin/products` removes the MongoDB document first and destroys its unreferenced Cloudinary image (`invalidate: true`), preserving local assets under `public/assets/images/`.

---

## 8. Cloudinary Image Architecture (Teaching Notes)

### Cloudinary vs. MongoDB: What Goes Where?

- **Cloudinary stores the actual image file** and serves it over a fast global HTTPS CDN (`res.cloudinary.com`).
- **MongoDB stores only lightweight metadata**: the `image` URL (`secure_url`) and `imagePublicId` (for replacement/deletion). Storing raw binary or Base64 images inside MongoDB documents slows queries and bloats document size.

### Image Security, Format & Size Restrictions

- **Allowed formats**: `JPEG`, `PNG`, and `WebP` only.
- **Max size**: `3 MB` (`MAX_IMAGE_SIZE_BYTES`), returning `413` if exceeded.
- **Magic-byte inspection** (`src/lib/validations/image.ts`): Inspects the leading bytes of the uploaded file buffer (`FF D8 FF` for JPEG, `89 50 4E 47` for PNG, `RIFF....WEBP` for WebP) so renamed SVG/HTML/PDF/executable files are rejected with `400`.
- **Untrusted URL/ID rejection**: Browsers cannot submit arbitrary external URLs or `imagePublicId` strings—all Cloudinary references originate strictly on the server from verified admin uploads (`requireAdmin()` + rate-limited).
- **Next.js `remotePatterns`** (`next.config.ts`): Restricts Next.js `<Image>` optimization exclusively to `https://res.cloudinary.com` (scoped to `CLOUDINARY_CLOUD_NAME` when configured).

---

## 9. Testing Checklist & Known Limitations

### Recommended Verification Steps

1. Configure `.env.local` (or `.env`) with `MONGODB_URI`, `AUTH_SECRET`, and `CLOUDINARY_*`, then start `npm run dev`.
2. Run `npm run seed` twice and verify existing local-image products still render cleanly.
3. Run `npm run seed:admin` to create your admin user.
4. Confirm `/admin`, `POST /api/admin/upload`, and `POST /api/admin/products` return `401` / redirect to `/sign-in` when unauthenticated.
5. Sign in as admin at `/sign-in`, test uploading valid JPEG/PNG/WebP images, rejecting SVG/PDF/oversized (> 3 MB) files, replacing an image on edit, deleting a product, and confirming fallback rendering on `/menu` and `/`.
6. Submit a valid enquiry on `/contact` (with Gmail SMTP configured) and verify server validation & delivery errors when fields or SMTP credentials are invalid.

### Known Limitations (Course Scope)

- **Pending Cleanup Retries**: If Cloudinary is temporarily unreachable when deleting an old image, `ImageCleanup` records the failed `publicId` in MongoDB; a scheduled background job or admin retry endpoint can be added later to drain unresolved cleanup records.
- **Rate Limiting**: `src/lib/rate-limit.ts` uses an in-memory `Map` suitable for single-process development; multi-instance production deployments should use a shared Redis store.
- **Password Reset**: The "Forgot password?" action on `/sign-in` is a placeholder until email-token password recovery is added.
