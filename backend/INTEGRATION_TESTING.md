# HiveTrust live account-isolation test procedure

## Safety and scope

Run this procedure only against a dedicated non-production Supabase project and a HiveTrust API instance configured to use that same project. Do not point the test API at production. Use two dedicated test accounts (User A and User B), and use records created for this test only. Keep credentials, access tokens, and Supabase keys in your local terminal or password manager; do not paste them into tickets, chat, source files, or shell history.

There is no live Supabase test runner in the repository yet. The existing backend/tests/test_user_isolation.py suite uses a fake database and never accesses Supabase. This document describes the manual live checks; they are not implied to have passed.

## Configure the isolated test environment

1. Create or select a non-production Supabase project. Configure the backend's SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_KEY locally to use that project. Keep these values out of source control.
2. Create User A and User B through Supabase Auth. Confirm they have distinct Auth user IDs.
3. Start the backend with the isolated project configuration and the frontend configured to use that backend with VITE_USE_MOCK=false.
4. Sign in as User A and User B separately. Obtain each short-lived access token locally from that account's Supabase session. Never share or commit the tokens.
5. Use a local terminal to set USER_A_TOKEN and USER_B_TOKEN. For requests below, set the token to the account being tested and send Authorization: Bearer token.

Before making any write request, check that the frontend, backend, and Supabase dashboard all identify the isolated test project. Stop if any points to production.

## Procedure and expected results

### 1. Authentication and session restoration

For each account, sign in through /login, reload the page, then call GET /api/auth-test with that account's Bearer token.

Expected: each call returns 200, status authenticated, and that account's own Supabase user ID. A request without a token returns 401; a revoked, malformed, or expired token returns 401.

### 2. Create and retrieve an apiary for each account

For each account, sign in to the authenticated frontend and use the Create Your First Apiary action (or open `/apiaries/new`). Submit a unique test name and location. Confirm the backend and browser both point to the isolated test project before submitting.

The frontend sends `POST /api/apiaries` with only `name` and `location`. Expected: `201 Created`; the response has the submitted name and location, an apiary ID, the authenticated user's `user_id`, and `beekeeper_name` from that verified user's Supabase Auth `full_name` metadata (or the safe generic fallback `Beekeeper` if no name is available). `user_id` and `beekeeper_name` are not accepted from the request body; attempts to supply either extra field return `422`.

Then call `GET /api/apiaries` with the same account's bearer token. Expected: the newly created apiary is present. Repeat for User B and confirm neither account's list contains the other account's apiary.

### 3. Prepare test-owned records in the isolated project

Create and verify both test apiaries through the authenticated UI/API procedure above. The backend does not provide `POST /api/hives`; create test hives in the isolated project using an approved test-only fixture setup that associates each hive with its test apiary. Then create an inspection and honey batch through the authenticated endpoints. Record only generated test IDs/codes locally. Fixture setup tests database relationships and does not count as testing a HiveTrust hive-creation feature.

Keep any existing NULL-user_id demo fixtures unchanged. Do not use them as test-owned records and do not assign them to either account.

### 4. Cross-account reads and IDOR attempts

With User A's token, request:

- GET /api/apiaries
- GET /api/hives
- GET /api/inspections
- GET /api/batches
- GET /api/dashboard
- GET /api/apiaries/{USER_B_APIARY_ID}/hives
- GET /api/batches/{USER_B_BATCH_CODE}

Repeat with User B's token and User A's test IDs.

Expected: each list contains only the caller's test records. Dashboard totals and activities only reflect the caller's records. Foreign apiary/hive/batch access returns 404 or is omitted from a list; no foreign name, code, observation, quantity, or aggregate appears. Existing demo records with NULL user_id remain absent from both users' lists and totals.

### 5. Cross-account write attempts

With User B's token, try creating an inspection using User A's hive code at POST /api/inspections. Try creating a honey batch using User A's apiary ID and, separately, User A's hive ID at POST /api/batches.

Expected: each request is rejected (404 for a foreign apiary/hive, or the endpoint's documented validation response), and no row is created. Include a forged user_id in a test request body as an additional check; it must never grant access or change the server-derived owner.

The current API defines no PUT, PATCH, or DELETE routes for apiaries, hives, inspections, or batches. Confirm those methods remain unavailable (404/405) for foreign IDs. If mutation routes are added later, add equivalent owner checks and live cases before enabling them.

### 6. Empty new-user dashboard

Use a third newly registered test account with no owned apiaries. Sign in and load /dashboard, /hives, /inspections, and /traceability.

Expected: the API returns empty user-owned collections and zero counts; no Ramesh/demo content appears. The pages may show their normal empty states. If the app reports a backend error rather than an empty state, record it as a product issue rather than treating it as a pass.

### 7. Sign-out and account switching

Sign in as User A and load their records. Sign out through Settings, then sign in as User B in the same browser tab. Also repeat after a full reload.

Expected: after sign-out, protected routes return to Sign In. After User B signs in, no User A names, IDs, counts, list rows, or cached query results remain. The client clears its React Query cache when the authenticated user changes.

### 8. Voice session isolation

Use the same client sessionId string for both accounts. As User A, send a message containing a unique private phrase to POST /api/voice/turn. Then sign in as User B and send a different unique phrase with that same sessionId, followed by a second request asking B's assistant to repeat B's phrase.

Expected: User B's reply can refer to B's phrase, but does not include or rely on User A's phrase. Repeat with the account order reversed. Backend voice history is keyed by (verified user ID, client session ID), and valid hive codes supplied to the model are limited to the caller's owned hives. Voice-generated inspection drafts must still be saved through POST /api/inspections, which independently checks that the hive belongs to the caller.

## Results record

Record for each step: date/time, test project reference (not its keys), account label (A/B only), request path, status code, expected result, actual result, and pass/fail. Do not record passwords, JWTs, anon/service keys, or private inspection content.

## Current test status

- Passed locally: `backend/tests/test_user_isolation.py`, 23 passed using fake Supabase fixtures. Coverage includes authenticated apiary creation and retrieval, per-user beekeeper names, forged ownership/name fields, cross-user isolation, NULL-owner demo isolation, dashboard filtering, voice-session scoping, and unavailable mutation routes.
- Not run: live Supabase/JWT integration steps in this procedure. These remain manual checks in a dedicated non-production project.
- Apiary creation is implemented and covered locally. Hive creation remains unavailable through the API and requires isolated-project fixtures for these tests.
- No production records were read or changed for these tests; no deployment was performed.
