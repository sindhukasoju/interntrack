# AI Development Log — Code0

This file records how the Code0 VS Code extension was used while building InternTrack.
Each entry: what I asked, how it helped, what I checked myself, and the result.

**Code0 extension:** https://marketplace.visualstudio.com/items?itemName=frigga.code0

**Other AI tools used**
- **Claude (Anthropic):** generated the first version of the project (Express API, React frontend, tests and documentation).
- **Antigravity (Google):** wrote the integration tests for the priority field (commit `eb669a8`) and refactored the login and register forms into the `useForm` hook (commit `8c59407`).
- **Priority field (commit `eb3fb8f`):** added with AI assistance before the tests and the refactor.

---

## Entry 1 — Understanding the request flow for `PATCH /api/applications/:id`

- **Category:** Application understanding
- **What I asked Code0:** "Explain step by step what happens when the frontend sends PATCH /api/applications/:id. Which files and functions run, in what order?"
- **How it helped:** Code0 traced the whole request with file and line references:
  1. Two screens start it: `handleStatusChange` in `ApplicationsPage.jsx` (status dropdown in the list) and `handleUpdate` in `EditApplicationPage.jsx` (edit form).
  2. Both call `updateApplication(id, changes)` in `client/src/api/applications.js`.
  3. The shared Axios instance in `http.js` adds the `Authorization: Bearer <token>` header; in development, Vite forwards `/api` to Express.
  4. In `app.js`, CORS and `express.json()` run, then the request goes to `applicationRoutes`.
  5. The route runs `protect` (JWT check, sets `req.user`, otherwise 401), then `validate(updateRules)` (Mongo ID and field rules, otherwise 400), then `updateApplication`.
  6. The controller finds the application by id **and** owner (otherwise 404), keeps only allowed fields with `pickEditable`, adds a `statusHistory` entry if the status changed, and calls `save()`.
  7. Mongoose validates and saves; the updated application is returned as JSON. Errors go to `errorHandler`, and a 401 makes the Axios interceptor log the user out.

  This was much faster than tracing the path by hand, and it showed me that two different screens share one API call.
- **What I verified myself:** I opened every file and line it named and followed the same path in the code: routes → `protect` → `validate` → `updateApplication` → model → error handler. The order and the details matched.
- **What I changed or rejected:** Nothing; the explanation was accurate.
- **Outcome:** I understand how the frontend, middleware, controller and database connect, and can explain the request flow without notes.

## Entry 2 — Reviewing the priority feature

- **Category:** Code review
- **What I asked Code0:** "Review the commit 'Add application priority field'. Did it miss anything, for example filtering the list by priority or showing priority on the dashboard?"
- **How it helped:** Code0 found two gaps:
  1. **No filter by priority.** The applications page only sends `status`, `search` and `sort`, and the API's list validation and query only accept those, so there is no way to filter by priority in either the UI or the API.
  2. **Priority is not shown on the dashboard.** The dashboard shows status counts and upcoming deadlines only. Code0 noted this may be a reasonable scope choice.

  It also confirmed that the field itself is wired correctly through the model, create/update validation, the form and the list, and that tests cover the default, valid and invalid values, and saving.
- **What I verified myself:** Code0 said it could not read the Git history in its workspace, so it reviewed the current files instead of the commit. I opened the commit on GitHub and compared: both gaps are real. In the app, the filters bar has no priority option and the dashboard shows no priority.
- **What I changed or rejected:** I agreed that the dashboard gap is a scope choice and left it.
- **Outcome:** The feature stays as it is. "Filter and sort applications by priority" is listed under Future improvements in the README.

## Entry 3 — Reviewing the `useForm` hook

- **Category:** Code review / refactoring check
- **What I asked Code0:** "Explain client/src/hooks/useForm.js line by line, and tell me if it has any bugs or missing cases."
- **How it helped:** Code0 explained every line (state for values, errors, form error and submitting; `handleChange`; `handleSubmit` with validation, `try/catch` and server errors; the `field()` helper) and listed five possible issues:
  1. `submitting` stays `true` after a successful submit.
  2. The form-level error message stays visible while the user edits fields.
  3. `initialValues` is only read once, so forms whose values load later would need a reset.
  4. `handleChange` reads `value`, so checkboxes and file inputs are not supported.
  5. There is no guard against a missing `onSubmit` or a validator that throws.
- **What I verified myself:** I read the hook beside its answer and tested the login and register pages in the browser: empty form, wrong password, then a successful login and registration.
- **What I changed or rejected:** I **disagreed with issue 1**. On a successful login or registration, `PublicOnlyRoute` redirects away from the form, so the form disappears and is never stuck; `submitting` only needs resetting when submitting fails, which the hook already does. Issues 3–5 are limitations for possible future reuse, not bugs in the current login and register forms. Issue 2 is a small usability point; I confirmed it in the browser (the "Invalid email or password" message stays while typing) and recorded it rather than changing the code before submission.
- **Outcome:** The hook stays as it is. I understand how it works and why its current behaviour is correct for these two forms.
