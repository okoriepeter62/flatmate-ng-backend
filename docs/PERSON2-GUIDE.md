# Person 2: Setup, Testing and Pull Request Guide

Everything here is for **Windows PowerShell**, run from the project folder
(`C:\Users\ehmba\Documents\GitHub\flatmate-ng-backend`) inside VS Code's terminal.

---

## 0. What you are adding

| Folder                                                                            | What it holds                                                                           |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `src/modules/profiles` `preferences` `lifestyle` `accommodations` `verifications` | The five Person 2 features. They replace the empty placeholder files your team created. |
| `src/models`                                                                      | 7 new Sequelize models, plus `person2-associations.js` (the relationships).             |
| `migrations`                                                                      | 5 migrations that create the tables.                                                    |
| `src/constants/options.js`                                                        | Every allowed value (cities, genders, lifestyle answers, ...).                          |
| `src/utils`, `src/middlewares/upload-middleware.js`, `src/services`               | Helpers, file upload handling, Cloudinary and private file storage.                     |
| `scripts/person2-smoke-test.mjs`                                                  | Tests every endpoint end to end.                                                        |

Nothing of Person 1's is edited, except **one small change** to `src/routes/index.js` (step 5).

---

## 1. Start from the latest `dev`

```powershell
git status                                   # should say: nothing to commit, working tree clean
git checkout dev
git pull origin dev
git checkout feature/person2-profiles-listings
git merge dev
npm install
```

You are working on your own branch, so you cannot break `dev`. The work reaches `dev` only through a pull request (step 11).

---

## 2. Copy the files in

Save `person2-code.zip` somewhere (for example your Downloads folder), then run:

```powershell
Expand-Archive -Path "$HOME\Downloads\person2-code.zip" -DestinationPath . -Force
git status
```

`git status` should now list **modified** placeholder files (they were empty) and **new** files in `src/`, `migrations/`, `scripts/` and `docs/`.
If it lists files that belong to a teammate (for example anything under `src/modules/auth`), stop and tell me.

> Windows may say "LF will be replaced by CRLF". That is harmless.

---

## 3. Install the two new packages

```powershell
npm install multer cloudinary
```

This changes `package.json` and `package-lock.json`. That is expected; mention it in your pull request.

---

## 4. Update your settings

**4a. `.env`** (your private copy). Make sure these are set:

```
DB_NAME=flatmate_dev
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_ACCESS_SECRET=a_long_random_text
OTP_HASH_SECRET=another_long_random_text
```

Generate a random value with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Add these lines too (leave the Cloudinary ones blank until you have an account; photo uploads then reply with "Image storage is not configured yet", which is expected):

```
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
PRIVATE_STORAGE_DIR=./storage/private
```

**4b. `.env.example`** (shared with the team, so no real values). Open it and add the same four lines at the bottom, with empty values.

**4c. `.gitignore`**: keep private uploads out of Git.

```powershell
Add-Content .gitignore "`nstorage/"
```

---

## 5. Register your routes (the one shared-file change)

Open `src/routes/index.js`.

**Add these 5 lines under the existing imports** (below `import authRoutes ...`):

```js
import profileRoutes from "../modules/profiles/profile-routes.js";
import preferenceRoutes from "../modules/preferences/preference-routes.js";
import lifestyleRoutes from "../modules/lifestyle/lifestyle-routes.js";
import accommodationRoutes from "../modules/accommodations/accommodation-routes.js";
import verificationRoutes from "../modules/verifications/verification-routes.js";
```

**Add these 5 lines after `router.use("/auth", authRoutes);` and BEFORE `router.use(mockRoutes);`:**

```js
router.use("/profiles", profileRoutes);
router.use("/preferences", preferenceRoutes);
router.use("/lifestyle-preferences", lifestyleRoutes);
router.use("/accommodations", accommodationRoutes);
router.use("/verifications", verificationRoutes);
```

The position matters: your real routes must come before the mock routes so they take priority.

---

## 6. Create the database tables

First see what the project's migrations already look like:

```powershell
dir migrations
npx sequelize-cli db:migrate:status
```

Person 1's migrations should be listed (as `up` or `down`), followed by your five `20261206...` ones (`down`). Then:

```powershell
npx sequelize-cli db:migrate
```

This runs everything pending, so Person 1's `Users` table is created first if your local database is new. Check the result:

```powershell
psql -U postgres -d flatmate_dev -c "\dt"
```

(If `psql` is not recognised, use the SQL Shell window instead and type `\c flatmate_dev` then `\dt`.)
You should see these tables: `Profiles`, `ProfilePhotos`, `AccommodationPreferences`, `LifestylePreferences`, `Accommodations`, `AccommodationImages`, `Verifications`.

To undo only the most recent migration: `npx sequelize-cli db:migrate:undo`.

---

## 7. Run the server

```powershell
npm run dev
```

You should see `PostgreSQL database connected successfully!` and `Flatmate NG API running on port 3000`.
Leave this window running and open a **second terminal** (the **+** button in the terminal panel) for the next steps.

---

## 8. Test everything

```powershell
node scripts/person2-smoke-test.mjs
```

It registers three test users through Person 1's real auth, then checks about 70 things: permissions, validation, limits, privacy of public profiles, and that verification files are never exposed. Every line should say `PASS` and it ends with `0 failed`.

Once you have Cloudinary keys in `.env`, also run:

```powershell
node scripts/person2-smoke-test.mjs --uploads
```

If you see **429 (rate limited)**: the API allows 100 requests per 15 minutes. Restart `npm run dev` and run the test again.

---

## 9. Format your code

The team uses Prettier. Format **only your files**, so teammates' files stay untouched:

```powershell
npx prettier --write src/modules/profiles src/modules/preferences src/modules/lifestyle src/modules/accommodations src/modules/verifications src/models src/utils src/services src/constants src/middlewares/upload-middleware.js scripts/person2-smoke-test.mjs
```

---

## 10. Save your work in Git (5 small commits)

Check what is staged before each commit, and make sure `.env` never appears:

```powershell
git status
```

```powershell
git add package.json package-lock.json .gitignore .env.example src/constants src/utils src/services src/middlewares/upload-middleware.js src/models migrations
git commit -m "feat(person2): add shared helpers, models and migrations"

git add src/modules/profiles
git commit -m "feat(profiles): add profile and profile photo endpoints"

git add src/modules/preferences src/modules/lifestyle
git commit -m "feat(preferences): add accommodation and lifestyle preference endpoints"

git add src/modules/accommodations
git commit -m "feat(accommodations): add listing and listing image endpoints"

git add src/modules/verifications src/routes/index.js scripts docs
git commit -m "feat(verifications): add verification submission, register routes, add smoke test"
```

Then upload your branch:

```powershell
git push -u origin feature/person2-profiles-listings
```

If GitHub says you do not have permission, ask the repo owner (okoriepeter62) to add you as a **collaborator**, accept the email invitation, and push again.

---

## 11. Open the pull request

1. Go to github.com/okoriepeter62/flatmate-ng-backend.
2. Click **Compare & pull request** (or **Pull requests**, then **New pull request**).
3. Set **base: `dev`** and **compare: `feature/person2-profiles-listings`**. Never `main`.
4. Title: `Person 2: profiles, preferences, lifestyle, accommodations, verification`
5. Paste this description:

```
## What this adds
- Profiles (+ up to 4 photos), accommodation preferences, lifestyle preferences,
  accommodation listings (+ images), identity/workplace verification submission.
- 7 Sequelize models, 5 migrations, helpers, Cloudinary + private file storage.
- Real routes registered before the mock routes in src/routes/index.js.

## New packages
multer, cloudinary (package.json and package-lock.json changed).

## How I tested
node scripts/person2-smoke-test.mjs  ->  all checks pass, 0 failed.

## Needs team input
See the "Differences from the mock API" list below.

## Note for Person 4
Verification documents are saved privately (src/services/private-storage-service.js).
Use createPrivateReadStream(storageKey) behind an ADMIN-only route; never expose them by URL.
The Verification model already has adminComment, reviewedBy and reviewedAt for admin review.

## Note for Person 3
Matching can read Profile, AccommodationPreference, LifestylePreference and Accommodation
(use rentContribution, not totalRent, for budget comparison). Allowed values live in
src/constants/options.js. Import models from src/models/person2-associations.js.
```

6. Choose a reviewer on the right, then **Create pull request**.
7. If a reviewer asks for changes: edit, then `git add`, `git commit`, `git push`. The same pull request updates itself.
8. After it is merged:

```powershell
git checkout dev
git pull origin dev
```

---

## 12. Message to send your team lead (before or with the PR)

> The mock API and the API contract disagree in a few places. I built the real endpoints from the
> contract, and kept the mock's response style. Please confirm, or tell me what to change:

| Area                      | Mock API                                                                     | Contract                           | What I built                                                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Profile fields            | `firstName`, `lastName`, `age`, `state`, `occupation`                        | `fullName`, `dateOfBirth`, `phone` | Contract fields. `age` is calculated. There is no `state` or `occupation`.                                                            |
| Profile photos            | `profilePhotos` list                                                         | not named                          | `profilePhotos`, uploaded as real files (`photos` field)                                                                              |
| Lifestyle values          | `kitchenHabits: CLEAN_AS_YOU_GO`, `sleepTime: "10:00 PM"`, any text accepted | examples only                      | Fixed lists in `src/constants/options.js` (e.g. kitchen `CLEANS_AFTER_USE`, sleep `EARLY/NIGHT/LATE_NIGHT`). Frontend must use these. |
| Religion                  | `"Christianity"`                                                             | `CHRISTIANITY`                     | Accepts any casing, stores `CHRISTIANITY`                                                                                             |
| Listing owner             | `userId`                                                                     | not named                          | `userId`, plus `owner: { id, fullName }` on the details endpoint                                                                      |
| Listing images            | JSON `imageUrl`                                                              | not specified                      | Real files (`images` field); returns `{ images: [...] }`                                                                              |
| Verification              | JSON `documentUrl`                                                           | uploaded file                      | Real file (`document` field); stored privately                                                                                        |
| Rejection note            | `rejectionReason`                                                            | `adminComment`                     | `adminComment` (shown only when REJECTED)                                                                                             |
| Authentication            | `x-mock-user-id` header                                                      | JWT                                | **Real endpoints need the `Authorization: Bearer <token>` header.** The mock header no longer works for these routes.                 |
| `GET /api/accommodations` | not in mock                                                                  | only in the pagination example     | Not built. Say if you want it.                                                                                                        |

Also confirm: rent figures are one fixed period (yearly assumed), 8 images per listing,
minimum age 18, the document types listed in `options.js`, and Lagos as the only city.

---

## 13. Troubleshooting

| You see                                                  | What it means and what to do                                                                                 |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `Cannot find package 'multer'`                           | Run `npm install multer cloudinary` (step 3).                                                                |
| `relation "Users" does not exist`                        | Person 1's migration has not run. Run `npx sequelize-cli db:migrate`.                                        |
| `relation "Profiles" does not exist`                     | Your migrations have not run. Step 6.                                                                        |
| `Unable to connect to PostgreSQL`                        | Check `DB_NAME`, `DB_USER`, `DB_PASSWORD` in `.env`, and that Postgres is running.                           |
| `sequelize-cli` fails with a "require / ES module" error | Ask Person 1 exactly how they run migrations; the CLI setup is theirs.                                       |
| Smoke test says `Register failed`                        | Server not running, or `.env` is missing `JWT_ACCESS_SECRET`.                                                |
| Photo upload says "Image storage is not configured yet"  | Add the three Cloudinary values to `.env` (a free Cloudinary account has them).                              |
| `403` on a Room Haver route                              | The user must pick a role first: `PATCH /api/auth/select-user-type`.                                         |
| `git push` is rejected                                   | Collaborator access (step 10), or run `git pull origin dev`, then push again.                                |
| Merge conflict                                           | Do not guess. Run `git merge --abort` and ask. Files in `src/routes/index.js` and `package.json` are shared. |

---

## 14. What was tested, and what was not

- Every file passes a syntax check, and all five route files load with every import resolving.
- The business logic of all five features was run (34 checks) against an **in-memory stand-in for the database**: permissions, ownership, photo and image limits, rejection of fake files, private document storage, and that public profiles hide phone, date of birth and email.
- **Not run**: real PostgreSQL queries and migrations, real Express request validation, and real Cloudinary uploads. `scripts/person2-smoke-test.mjs` exists to prove exactly those on your machine, so run it before opening the pull request.
