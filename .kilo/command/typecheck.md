---
description: Typecheck both frontend and backend
agent: code
---
Run TypeScript typecheck in both workspaces.

```bash
cd backend && npx tsc --noEmit
cd ../frontend && npx tsc --noEmit
```
