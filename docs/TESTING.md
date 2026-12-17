# Testing

## Automated tests (backend)

```bash
cd server
npm test            # everything
npm run test:unit   # only tests that need no database
```

The integration tests start an in-memory MongoDB with `mongodb-memory-server`. The first run downloads a MongoDB binary (about 100 MB), so it needs internet and takes a minute. To use your own MongoDB instead:

```bash
# macOS / Linux / Git Bash
MONGO_TEST_URI=mongodb://127.0.0.1:27017/interntrack_test npm test

# Windows PowerShell
$env:MONGO_TEST_URI="mongodb://127.0.0.1:27017/interntrack_test"; npm test
```

Use a separate test database: the tests delete everything in it.

### What is covered

| Area | File | Checks |
|---|---|---|
| Routing and errors | `tests/unit/app.test.js` | health check, JSON 404, malformed JSON → 400 |
| Auth validation | `tests/unit/app.test.js` | missing fields, invalid email, short password |
| Auth guard | `tests/unit/app.test.js` | no token, malformed token, token signed with another secret, expired token, wrong scheme |
| Validation rules | `tests/unit/validators.test.js` | required fields, enums, URL, dates, numbers, type conversion, update vs create, list filters |
| Schemas | `tests/unit/models.test.js` | required fields, defaults, enums, negative stipend, email lowercasing, password hidden in JSON |
| Auth API + DB | `tests/integration/auth.test.js` | register, password stored as bcrypt hash, duplicate email (case-insensitive), login, same error for unknown email and wrong password, `/me`, token of a deleted user |
| Applications API + DB | `tests/integration/applications.test.js` | create, `user` field in body ignored, field errors, priority (default, valid/invalid, update), users only see their own data, filter, search (case-insensitive, special characters), sorting (undated last for deadline), get/update/delete, other users get 404 and cannot change or delete, status history, clearing a date, stats counts and 7-day window |

## Manual test checklist (frontend)

Run both servers, open http://localhost:5173 and tick each row.

Result: 22 of 23 rows pass. Row 18 fails and is listed under Known limitations in the README.

| # | Workflow | Steps | Expected | ✓ |
|---|---|---|---|---|
| 1 | Protected pages | Open `/applications` while logged out | Redirected to login | ✅ |
| 2 | Register validation | Submit the empty register form; then mismatched passwords | Field errors; "Passwords do not match" | ✅ |
| 3 | Register | Fill valid details | Lands on dashboard with empty state | ✅ |
| 4 | Duplicate email | Log out, register again with the same email | "An account with this email already exists" | ✅ |
| 5 | Add validation | Submit an empty add form; then a job link without `https://` | Company/Role required; link error | ✅ |
| 6 | Add | Fill a valid application | Back on the list with a success message | ✅ |
| 7 | Dashboard | Add several with different statuses and deadlines | Counts are correct; only open items due within 7 days are listed; colours for due today / soon | ✅ |
| 8 | Filter, search, sort | Click a status card; type in search; change sort | List updates; URL changes; refresh keeps filters | ✅ |
| 9 | Inline status | Change a status from the list dropdown, then refresh | New status is kept | ✅ |
| 10 | Edit + history | Open an application, change status and notes, save | Changes saved; status history shows each change | ✅ |
| 11 | Clear a field | Clear the deadline and save | Deadline shows "—" | ✅ |
| 12 | Delete | Delete an application, confirm | Removed from list and dashboard | ✅ |
| 13 | Bad URL | Open `/applications/123/edit` and `/nothing` | "Application not found" / "Page not found" | ✅ |
| 14 | Wrong password | Log out, log in with a wrong password | "Invalid email or password" | ✅ |
| 15 | Session restore | Log in, refresh the page | Still logged in | ✅ |
| 16 | Return after login | While logged out open `/applications?sort=deadline`, then log in | Lands back on that page | ✅ |
| 17 | Expired session | Log in, then in DevTools → Application → Local Storage change `interntrack_token`, then use the app | Sent to the login page | ✅ |
| 18 | Backend down | Stop the API server, reload the dashboard | "Cannot reach the server" with a Try again button | ❌ |
| 19 | Data isolation | Register a second user | Sees none of the first user's applications | ✅ |
| 20 | Mobile | DevTools device toolbar, ~390px wide | Table becomes cards; nothing overflows | ✅ |
| 21 | Priority default | Add an application without changing the priority field | Saved as `Medium` and shown in the list | ✅ |
| 22 | Edit priority | Change an application's priority to `High`, save, and refresh (`F5`) | `High` priority is kept and shown in the list | ✅ |
| 23 | Database check | In MongoDB Atlas → Browse Collections → `interntrack`, open `users` and `applications` | Passwords start with `$2b$`; saved applications appear in `applications` | ✅ |
