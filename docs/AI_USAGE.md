# AI Development Log — Code0

This file records how the Code0 VS Code extension was used while building InternTrack.
Each entry: what I asked, how it helped, what I checked myself, and the result.

> TODO: Replace every TODO below with what really happened. Delete this note and the
> "Suggested tasks" section before submitting. Write entries as you go — it is much
> easier than trying to remember everything at the end.

**Code0 extension:** https://marketplace.visualstudio.com/items?itemName=frigga.code0
**Other AI tools used (if any):** TODO — e.g. which tools, and for which parts of the project

---

## Entry 1 — TODO: title (e.g. "Understanding the request flow for PATCH /api/applications/:id")

- **Category:** TODO (application understanding / component development / API creation / database integration / debugging / refactoring / testing)
- **What I asked Code0:** TODO (paste or summarise your prompt)
- **How it helped:** TODO
- **What I verified myself:** TODO (e.g. ran `npm test`, read the code it produced line by line, tried it in the browser, checked MongoDB data)
- **What I changed or rejected:** TODO (anything it got wrong or that you rewrote)
- **Outcome:** TODO (what ended up in the project — link the commit if you can)

## Entry 2 — TODO

- **Category:** TODO
- **What I asked Code0:** TODO
- **How it helped:** TODO
- **What I verified myself:** TODO
- **What I changed or rejected:** TODO
- **Outcome:** TODO

## Entry 3 — TODO

- **Category:** TODO
- **What I asked Code0:** TODO
- **How it helped:** TODO
- **What I verified myself:** TODO
- **What I changed or rejected:** TODO
- **Outcome:** TODO

<!-- Add entries 4 and 5 the same way if you do them. -->

---

## Suggested tasks (delete this section before submitting)

Five real tasks you can do in Code0 on this codebase. Each one covers a different category from the assignment and leaves you understanding the code better. Commit each one separately.

1. **Application understanding:** Open `server/src/routes/applicationRoutes.js` and ask Code0 to explain what happens, step by step, when the frontend sends `PATCH /api/applications/:id`. Check the answer by following the code yourself through `middleware/auth.js`, `middleware/validate.js` and `controllers/applicationController.js`, and by adding a temporary `console.log` in each step and watching the terminal.

2. **Component development (full feature):** Ask Code0 to help add a **priority** field (Low / Medium / High) end to end: the Mongoose model, the validator, the form dropdown, and a badge in the list. Verify that the form saves it, that an invalid value is rejected by the API (try it in Thunder Client or Postman), and that existing tests still pass.

3. **Testing:** Ask Code0 to write integration tests for the priority field (create with a valid priority, reject an invalid one, update it). Run `npm test`, read every test it wrote, and fix any test that passes for the wrong reason.

4. **Refactoring:** `LoginPage.jsx` and `RegisterPage.jsx` repeat the same form-state logic (`values`, `errors`, `handleChange`, `submitting`). Ask Code0 to pull it into a custom hook such as `useForm`. Verify by testing both pages in the browser: empty submit, wrong password, successful login and registration.

5. **Debugging:** Use Code0 on a real problem you hit while setting up or extending the project (a failing test, a MongoDB connection error, a CORS error after deploying, a React warning in the console). Record the error message, what Code0 suggested, and what actually fixed it.
