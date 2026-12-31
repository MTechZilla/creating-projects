---
name: verify-__APP__
description: Runs the __APP__ app and proves in a real browser that a change works. Use after changing anything a user can see, before saying work is done, or when asked to check, test or screenshot __APP__.
---

# Verify __APP__

## 1. Launch

```bash
npm run build && npm run start -- --port 3200
```

Run it in the background and note its process id. It is ready when its own output says `Ready`. If it says `EADDRINUSE`, another program has the port: use another port in every command below, and don't stop a process you didn't start.

`.env.local` must exist. If it doesn't, copy `.env.example`.

## 2. Capture

```bash
node .claude/skills/verify-__APP__/scripts/capture.mjs http://localhost:3200 <evidence-folder> / /tasks
```

Pass every route the change touches. It first checks that the server runs this project's latest build, then saves phone, tablet and desktop screenshots, and fails on console errors, failed requests or sideways scrolling. Use a temporary evidence folder outside the repo, and look at each screenshot.

## 3. Use the feature

Do what a user would do, not only look at the page. The journeys are in `e2e/`. Add one for each new feature, then run:

```bash
npx playwright test
```

The browser tests also save pictures of error states, such as `save-failed.png`, in `test-results/`. Look at those too: an error message must look like an error, not like normal text.

| Feature | Where | Proof that it works |
|---|---|---|
| Tasks (example) | `/tasks` | A new task shows in the list and is still there after a reload |

Update this table when features change.

## 4. Clean up

Stop only the server you started. Keep the screenshots and say where they are.

## 5. Report

Say what was checked, what passed, what failed and what wasn't checked.
