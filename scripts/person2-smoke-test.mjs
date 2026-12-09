/**
 * Person 2 Smoke Test
 *
 * Project: Flatmate NG
 * Developer: Person 2
 * Purpose: Exercises every Person 2 endpoint against a RUNNING server, using
 * Person 1's real register / login / select-user-type endpoints (no fake tokens).
 *
 * How to run (server must be running and the migrations applied):
 *   node scripts/person2-smoke-test.mjs
 *   node scripts/person2-smoke-test.mjs --uploads   (also tests Cloudinary photo uploads)
 *
 * Needs Node 18+. Creates 3 new test users each time it runs.
 */

const BASE = process.env.API_URL || "http://localhost:3000/api";
const WITH_UPLOADS = process.argv.includes("--uploads");

let passed = 0;
let failed = 0;
const rateLimited = [];

const check = (name, condition, detail = "") => {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${name}${detail ? `\n          ${detail}` : ""}`);
  }
};

const api = async (method, path, { token, json, form } = {}) => {
  const headers = {};
  let body;

  if (token) headers.Authorization = `Bearer ${token}`;

  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (form) {
    body = form; // fetch sets the multipart boundary itself
  }

  const response = await fetch(`${BASE}${path}`, { method, headers, body });
  const text = await response.text();

  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (response.status === 429) rateLimited.push(`${method} ${path}`);

  return { status: response.status, body: data, raw: text };
};

const section = (title) => console.log(`\n${title}`);
const msg = (res) => `got ${res.status}: ${res.body?.message ?? res.raw.slice(0, 120)}`;

// ---------- test data ----------
const stamp = Date.now();
const randomPhone = () => `+23480${Math.floor(10000000 + Math.random() * 89999999)}`;
const futureDate = (days = 30) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const UNKNOWN_UUID = "00000000-0000-4000-8000-000000000000";

const pdfBytes = () => Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(200)]);
const exeBytes = () =>
  Buffer.concat([Buffer.from("MZ this is not a real document"), Buffer.alloc(200)]);
// A real 1x1 PNG, so Cloudinary accepts it.
const pngBytes = () =>
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );

const fileForm = (fields, files) => {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  files.forEach(({ field, bytes, type, name }) =>
    form.append(field, new Blob([bytes], { type }), name),
  );
  return form;
};

const makeUser = async (label, role) => {
  const email = `p2.${label}.${stamp}@example.com`;
  const password = "Test@12345";

  const registered = await api("POST", "/auth/register", {
    json: {
      fullName: `P2 ${label}`,
      email,
      phone: randomPhone(),
      password,
      acceptTerms: true,
      acceptPrivacyPolicy: true,
    },
  });
  if (registered.status !== 201)
    throw new Error(`Register failed for ${label}: ${msg(registered)}`);

  const login = await api("POST", "/auth/login", { json: { email, password } });
  const token = login.body?.data?.accessToken;
  if (!token) throw new Error(`Login failed for ${label}: ${msg(login)}`);

  const selected = await api("PATCH", "/auth/select-user-type", {
    token,
    json: { userType: role },
  });
  if (selected.status !== 200)
    throw new Error(`Selecting role failed for ${label}: ${msg(selected)}`);

  const me = await api("GET", "/auth/me", { token });
  const id = me.body?.data?.user?.id;
  if (!id) throw new Error(`Could not read the id of ${label}: ${msg(me)}`);

  return { label, email, token, id };
};

// ---------- the tests ----------
const run = async () => {
  console.log(`Person 2 smoke test against ${BASE}`);

  const health = await api("GET", "/health").catch(() => null);
  if (!health || health.status !== 200) {
    console.log("\nThe server is not reachable. Start it with: npm run dev");
    process.exit(1);
  }

  section("SETUP (uses Person 1's real auth)");
  const seeker = await makeUser("seeker", "ROOM_SEEKER");
  const haver = await makeUser("haver", "ROOM_HAVER");
  const haver2 = await makeUser("haver2", "ROOM_HAVER");
  check(
    "3 users registered, logged in and given roles",
    Boolean(seeker.id && haver.id && haver2.id),
  );

  // ----- PROFILES -----
  section("PROFILES");
  let res = await api("GET", "/profiles/me");
  check("no token -> 401", res.status === 401, msg(res));

  res = await api("POST", "/profiles", {
    token: seeker.token,
    json: { bio: "x".repeat(301), gender: "ROBOT" },
  });
  check(
    "invalid profile -> 400 with per-field errors",
    res.status === 400 && res.body?.errors?.length > 0,
    msg(res),
  );

  const profileBody = {
    fullName: "John Doe",
    dateOfBirth: "1998-05-12",
    gender: "MALE",
    religion: "CHRISTIANITY",
    bio: "Friendly and responsible person looking for a flatmate.",
    city: "lagos",
    phone: "08012345678",
  };
  res = await api("POST", "/profiles", { token: seeker.token, json: profileBody });
  check("create profile -> 201", res.status === 201, msg(res));
  check(
    "age is calculated",
    typeof res.body?.data?.age === "number",
    JSON.stringify(res.body?.data),
  );
  check(
    "city casing and phone are normalised",
    res.body?.data?.city === "Lagos" && res.body?.data?.phone === "+2348012345678",
    JSON.stringify(res.body?.data),
  );
  check("owner is taken from the token", res.body?.data?.userId === seeker.id);

  res = await api("POST", "/profiles", { token: seeker.token, json: profileBody });
  check("duplicate profile -> 409", res.status === 409, msg(res));

  res = await api("GET", "/profiles/me", { token: seeker.token });
  check(
    "get my profile -> 200",
    res.status === 200 && res.body?.data?.fullName === "John Doe",
    msg(res),
  );

  res = await api("PATCH", "/profiles/me", { token: seeker.token, json: { bio: "Updated bio" } });
  check(
    "update profile -> 200",
    res.status === 200 && res.body?.data?.bio === "Updated bio",
    msg(res),
  );

  res = await api("PATCH", "/profiles/me", { token: seeker.token, json: {} });
  check("empty update -> 400", res.status === 400, msg(res));

  res = await api("PATCH", "/profiles/me", {
    token: seeker.token,
    json: { dateOfBirth: "2020-01-01" },
  });
  check("under-18 date of birth -> 400", res.status === 400, msg(res));

  res = await api("GET", `/profiles/${seeker.id}`, { token: haver.token });
  check("another user can view the public profile -> 200", res.status === 200, msg(res));
  check(
    "public profile has NO phone, date of birth, email",
    !res.raw.includes("phone") &&
      !res.raw.includes("dateOfBirth") &&
      !res.raw.includes(seeker.email) &&
      !res.raw.includes("08012345678") &&
      !res.raw.includes("1998-05-12"),
    "a private field leaked",
  );
  check(
    "public profile shows age and verification badges",
    typeof res.body?.data?.age === "number" && res.body?.data?.verified?.identity === false,
  );

  res = await api("GET", `/profiles/${UNKNOWN_UUID}`, { token: haver.token });
  check("unknown user's profile -> 404", res.status === 404, msg(res));

  res = await api("GET", "/profiles/not-a-uuid", { token: haver.token });
  check("invalid user id -> 400 (not a server error)", res.status === 400, msg(res));

  // ----- PREFERENCES -----
  section("ACCOMMODATION PREFERENCES");
  const prefBody = {
    preferredCity: "Lagos",
    preferredLocations: ["Ikeja", "Yaba", "Surulere"],
    minBudget: 300000,
    maxBudget: 700000,
    accommodationType: "FLAT",
    moveInDate: futureDate(),
    moveInFlexibilityDays: 7,
    preferredGender: "ANY",
    minAge: 22,
    maxAge: 35,
    preferredReligion: null,
  };
  res = await api("POST", "/preferences", { token: seeker.token, json: prefBody });
  check("create preferences -> 201", res.status === 201, msg(res));
  check(
    "values round-trip",
    res.body?.data?.maxBudget === 700000 &&
      res.body?.data?.preferredLocations?.length === 3 &&
      res.body?.data?.preferredReligion === null,
    JSON.stringify(res.body?.data),
  );

  res = await api("POST", "/preferences", { token: seeker.token, json: prefBody });
  check("duplicate preferences -> 409", res.status === 409, msg(res));

  res = await api("POST", "/preferences", {
    token: haver.token,
    json: { ...prefBody, minBudget: 900000 },
  });
  check("min budget above max budget -> 400", res.status === 400, msg(res));

  res = await api("POST", "/preferences", {
    token: haver.token,
    json: { ...prefBody, moveInDate: "2020-01-01" },
  });
  check("move-in date in the past -> 400", res.status === 400, msg(res));

  res = await api("PATCH", "/preferences/me", {
    token: seeker.token,
    json: { minBudget: 99999999 },
  });
  check("PATCH that breaks the stored range -> 400", res.status === 400, msg(res));

  res = await api("PATCH", "/preferences/me", {
    token: seeker.token,
    json: { maxBudget: 900000, preferredReligion: "ISLAM" },
  });
  check(
    "valid PATCH -> 200",
    res.status === 200 &&
      res.body?.data?.maxBudget === 900000 &&
      res.body?.data?.preferredReligion === "ISLAM",
    msg(res),
  );

  res = await api("PATCH", "/preferences/me", {
    token: seeker.token,
    json: { preferredReligion: null },
  });
  check(
    "religion can be cleared with null",
    res.status === 200 && res.body?.data?.preferredReligion === null,
    msg(res),
  );

  res = await api("GET", "/preferences/me", { token: seeker.token });
  check("get my preferences -> 200", res.status === 200, msg(res));

  res = await api("GET", "/preferences/me", { token: haver.token });
  check("no preferences yet -> 404", res.status === 404, msg(res));

  // ----- LIFESTYLE -----
  section("LIFESTYLE PREFERENCES");
  const lifeBody = {
    cleanliness: "VERY_CLEAN",
    noiseTolerance: "MODERATE",
    visitors: "OCCASIONAL",
    smoking: "NO",
    pets: "NO",
    paysBillsOnTime: true,
    privacyPreference: "HIGH",
    cookingHabits: "FREQUENT",
    kitchenHabits: "CLEANS_AFTER_USE",
    workSchedule: "DAY",
    sleepTime: "NIGHT",
  };
  res = await api("POST", "/lifestyle-preferences", { token: seeker.token, json: lifeBody });
  check(
    "create lifestyle -> 201",
    res.status === 201 && res.body?.data?.cleanliness === "VERY_CLEAN",
    msg(res),
  );

  res = await api("POST", "/lifestyle-preferences", { token: seeker.token, json: lifeBody });
  check("duplicate lifestyle -> 409", res.status === 409, msg(res));

  res = await api("POST", "/lifestyle-preferences", {
    token: haver.token,
    json: { ...lifeBody, cleanliness: "SPOTLESS" },
  });
  check("value outside the allowed list -> 400", res.status === 400, msg(res));

  res = await api("POST", "/lifestyle-preferences", {
    token: haver.token,
    json: { ...lifeBody, paysBillsOnTime: "yes" },
  });
  check("paysBillsOnTime must be a real boolean -> 400", res.status === 400, msg(res));

  res = await api("PATCH", "/lifestyle-preferences/me", {
    token: seeker.token,
    json: { smoking: "OCCASIONALLY", paysBillsOnTime: false },
  });
  check(
    "update lifestyle -> 200 (false is kept)",
    res.status === 200 &&
      res.body?.data?.smoking === "OCCASIONALLY" &&
      res.body?.data?.paysBillsOnTime === false,
    msg(res),
  );

  res = await api("GET", "/lifestyle-preferences/me", { token: seeker.token });
  check("get my lifestyle -> 200", res.status === 200, msg(res));

  // ----- ACCOMMODATIONS -----
  section("ACCOMMODATION LISTINGS");
  const listingBody = {
    title: "Shared Apartment in Yaba",
    description: "A comfortable apartment with one available room.",
    city: "Lagos",
    location: "Yaba",
    accommodationType: "SHARED_APARTMENT",
    totalRent: 1200000,
    rentContribution: 600000,
    availableRooms: 1,
    availableFrom: futureDate(),
  };
  res = await api("POST", "/accommodations", { token: seeker.token, json: listingBody });
  check("a ROOM_SEEKER cannot create a listing -> 403", res.status === 403, msg(res));

  res = await api("POST", "/accommodations", { token: haver.token, json: listingBody });
  check("a ROOM_HAVER creates a listing -> 201", res.status === 201, msg(res));
  const listingId = res.body?.data?.id;
  check(
    "owner is the logged-in haver; currency NGN",
    res.body?.data?.userId === haver.id && res.body?.data?.currency === "NGN",
    JSON.stringify(res.body?.data),
  );

  res = await api("POST", "/accommodations", {
    token: haver.token,
    json: { ...listingBody, rentContribution: 2000000 },
  });
  check("contribution above total rent -> 400", res.status === 400, msg(res));

  res = await api("GET", "/accommodations/me?page=1&limit=10", { token: haver.token });
  check(
    "my listings -> 200 with pagination",
    res.status === 200 &&
      res.body?.data?.accommodations?.length === 1 &&
      res.body?.data?.pagination?.totalPages === 1,
    msg(res),
  );

  res = await api("GET", "/accommodations/me?limit=500", { token: haver.token });
  check("limit above 50 -> 400", res.status === 400, msg(res));

  res = await api("GET", "/accommodations/me", { token: seeker.token });
  check("my listings is Room Haver only -> 403", res.status === 403, msg(res));

  res = await api("GET", `/accommodations/${listingId}`, { token: seeker.token });
  check("anyone logged in can view a listing -> 200", res.status === 200, msg(res));
  check(
    "owner shows id + name only (no email/phone)",
    res.body?.data?.owner?.id === haver.id &&
      !res.raw.includes(haver.email) &&
      !res.raw.includes("password"),
    "owner details leaked",
  );

  res = await api("GET", "/accommodations/not-a-uuid", { token: seeker.token });
  check("invalid listing id -> 400", res.status === 400, msg(res));

  res = await api("GET", `/accommodations/${UNKNOWN_UUID}`, { token: seeker.token });
  check("unknown listing -> 404", res.status === 404, msg(res));

  res = await api("PATCH", `/accommodations/${listingId}`, {
    token: haver2.token,
    json: { title: "Hijacked listing" },
  });
  check("another haver cannot edit -> 403", res.status === 403, msg(res));

  res = await api("PATCH", `/accommodations/${listingId}`, {
    token: seeker.token,
    json: { title: "Hijacked listing" },
  });
  check("a seeker cannot edit -> 403", res.status === 403, msg(res));

  res = await api("PATCH", `/accommodations/${listingId}`, {
    token: haver.token,
    json: { availableRooms: 2 },
  });
  check(
    "owner edits -> 200",
    res.status === 200 &&
      res.body?.data?.availableRooms === 2 &&
      res.body?.data?.totalRent === 1200000,
    msg(res),
  );

  res = await api("PATCH", `/accommodations/${listingId}`, {
    token: haver.token,
    json: { rentContribution: 5000000 },
  });
  check("PATCH above the stored total rent -> 400", res.status === 400, msg(res));

  res = await api("DELETE", `/accommodations/${listingId}`, { token: haver2.token });
  check("another haver cannot delete -> 403", res.status === 403, msg(res));

  res = await api("POST", `/accommodations/${listingId}/images`, {
    token: haver.token,
    form: fileForm({ note: "no files" }, []),
  });
  check("image upload with no file -> 400", res.status === 400, msg(res));

  res = await api("POST", `/accommodations/${listingId}/images`, {
    token: seeker.token,
    form: fileForm({}, [{ field: "images", bytes: pngBytes(), type: "image/png", name: "a.png" }]),
  });
  check("a seeker cannot upload listing images -> 403", res.status === 403, msg(res));

  // ----- VERIFICATION -----
  section("IDENTITY / WORKPLACE VERIFICATION");
  // The submit endpoint allows 5 submissions per user per hour (every attempt counts, even invalid
  // ones). The failing requests are therefore sent by haver2 so that the seeker stays under the limit.
  res = await api("POST", "/verifications");
  check("no token -> 401", res.status === 401, msg(res));

  res = await api("POST", "/verifications", {
    token: haver2.token,
    form: fileForm({ verificationType: "IDENTITY", documentType: "NIN" }, []),
  });
  check("missing document -> 400", res.status === 400, msg(res));

  res = await api("POST", "/verifications", {
    token: haver2.token,
    form: fileForm({ verificationType: "IDENTITY", documentType: "NIN" }, [
      { field: "document", bytes: exeBytes(), type: "application/pdf", name: "evil.pdf" },
    ]),
  });
  check("fake PDF (really an executable) -> 400", res.status === 400, msg(res));

  res = await api("POST", "/verifications", {
    token: haver2.token,
    form: fileForm({ verificationType: "IDENTITY", documentType: "PAYSLIP" }, [
      { field: "document", bytes: pdfBytes(), type: "application/pdf", name: "a.pdf" },
    ]),
  });
  check("document type from the wrong category -> 400", res.status === 400, msg(res));

  res = await api("POST", "/verifications", {
    token: seeker.token,
    form: fileForm({ verificationType: "IDENTITY", documentType: "NIN" }, [
      { field: "document", bytes: pdfBytes(), type: "application/pdf", name: "nin.pdf" },
    ]),
  });
  check(
    "valid identity document -> 201 PENDING",
    res.status === 201 && res.body?.data?.status === "PENDING",
    msg(res),
  );
  check(
    "response exposes no storage details",
    !["storageKey", "originalName", "mimeType", "storage/", "http"].some((leak) =>
      res.raw.includes(leak),
    ),
    "a storage detail leaked",
  );

  res = await api("POST", "/verifications", {
    token: seeker.token,
    form: fileForm({ verificationType: "IDENTITY", documentType: "NIN" }, [
      { field: "document", bytes: pdfBytes(), type: "application/pdf", name: "nin.pdf" },
    ]),
  });
  check("second identity submission while PENDING -> 409", res.status === 409, msg(res));

  res = await api("POST", "/verifications", {
    token: seeker.token,
    form: fileForm({ verificationType: "WORKPLACE", documentType: "PAYSLIP" }, [
      { field: "document", bytes: pngBytes(), type: "image/png", name: "pay.png" },
    ]),
  });
  check("workplace document at the same time -> 201", res.status === 201, msg(res));

  res = await api("GET", "/verifications/me", { token: seeker.token });
  check(
    "my verification status -> PENDING, 2 records",
    res.status === 200 && res.body?.data?.status === "PENDING" && res.body?.data?.total === 2,
    msg(res),
  );

  res = await api("GET", "/verifications/me", { token: haver.token });
  check(
    "someone else sees NOT_SUBMITTED, not my records",
    res.status === 200 && res.body?.data?.status === "NOT_SUBMITTED",
    msg(res),
  );

  // ----- UPLOADS (need Cloudinary keys in .env) -----
  if (WITH_UPLOADS) {
    section("PHOTO UPLOADS (real Cloudinary)");
    const png = (name) => ({ field: "photos", bytes: pngBytes(), type: "image/png", name });

    res = await api("POST", "/profiles/me/photos", {
      token: seeker.token,
      form: fileForm({}, [png("a.png")]),
    });
    check(
      "upload 1 profile photo -> 201",
      res.status === 201 && res.body?.data?.profilePhotos?.length === 1,
      msg(res),
    );
    const photoId = res.body?.data?.profilePhotos?.[0]?.id;

    res = await api("POST", "/profiles/me/photos", {
      token: seeker.token,
      form: fileForm(
        {},
        [1, 2, 3, 4, 5].map((n) => png(`p${n}.png`)),
      ),
    });
    check("5 photos at once -> 400", res.status === 400, msg(res));

    res = await api("POST", "/profiles/me/photos", {
      token: seeker.token,
      form: fileForm({}, [
        { field: "photos", bytes: exeBytes(), type: "image/png", name: "evil.png" },
      ]),
    });
    check("fake image (really an executable) -> 400", res.status === 400, msg(res));

    res = await api("DELETE", `/profiles/me/photos/${photoId}`, { token: haver.token });
    check("another user cannot delete my photo -> 404", res.status === 404, msg(res));

    res = await api("DELETE", `/profiles/me/photos/${photoId}`, { token: seeker.token });
    check(
      "delete my photo -> 200",
      res.status === 200 && res.body?.data?.profilePhotos?.length === 0,
      msg(res),
    );

    res = await api("POST", `/accommodations/${listingId}/images`, {
      token: haver.token,
      form: fileForm({}, [
        { field: "images", bytes: pngBytes(), type: "image/png", name: "room.png" },
      ]),
    });
    check(
      "upload listing image -> 201",
      res.status === 201 && res.body?.data?.images?.length === 1,
      msg(res),
    );
    const imageId = res.body?.data?.images?.[0]?.id;

    res = await api("DELETE", `/accommodations/${listingId}/images/${imageId}`, {
      token: haver2.token,
    });
    check("another haver cannot delete the image -> 403", res.status === 403, msg(res));

    res = await api("DELETE", `/accommodations/${listingId}/images/${imageId}`, {
      token: haver.token,
    });
    check("owner deletes the image -> 200", res.status === 200, msg(res));
  } else {
    console.log(
      "\n(Photo uploads skipped. They need Cloudinary keys; run with --uploads once those are in .env.)",
    );
  }

  // ----- CLEANUP -----
  section("CLEANUP");
  res = await api("DELETE", `/accommodations/${listingId}`, { token: haver.token });
  check("owner deletes the listing -> 200", res.status === 200, msg(res));

  res = await api("GET", `/accommodations/${listingId}`, { token: seeker.token });
  check("deleted listing -> 404", res.status === 404, msg(res));

  console.log(`\n${passed} passed, ${failed} failed`);

  if (rateLimited.length > 0) {
    console.log(`\nThese requests were rate limited (429):\n  ${rateLimited.join("\n  ")}`);
    console.log(
      "\nTwo limits exist: the whole API allows 100 requests per 15 minutes, and a single user may submit\n" +
        "5 verification documents per hour. If the list above is /verifications, that limit was reached.\n" +
        "If it is something else, restart the server (npm run dev) to reset the counters and run the test again.",
    );
  }

  process.exit(failed > 0 ? 1 : 0);
};

run().catch((error) => {
  console.error(`\nTest run stopped: ${error.message}`);
  process.exit(1);
});
