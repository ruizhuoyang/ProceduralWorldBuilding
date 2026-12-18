# Firebase

Hosting, Google sign-in and saved settings for **Procedural World**. Run every command from `my-react-app/`.

| Service | Role | Config |
|---------|------|--------|
| **Hosting** | Serves the built site from `dist/` | `firebase.json` |
| **Authentication** | Google sign-in | Firebase console |
| **Firestore** | One settings document per user: `users/{uid}/configs/main` | `firestore.rules` |

Live: https://procedural-world-buildin-f602c.web.app

## One-time setup

1. Install the command-line tool and sign in:
   ```powershell
   npm install -g firebase-tools
   firebase login
   ```
2. In the [Firebase console](https://console.firebase.google.com/), enable **Google** sign-in, create a **Firestore** database, and register a **Web** app.
3. Copy `.env.example` to `.env.local` and fill in the values from **Project settings → Your apps**:

   | Variable | Value |
   |----------|-------|
   | `VITE_FIREBASE_API_KEY` | Web API key |
   | `VITE_FIREBASE_AUTH_DOMAIN` | Usually `{projectId}.firebaseapp.com` |
   | `VITE_FIREBASE_PROJECT_ID` | Project ID |
   | `VITE_FIREBASE_APP_ID` | Web app ID |

4. In **Authentication → Settings → Authorized domains**, add `localhost` and the Hosting domains.
5. To use your own project instead of the one in `.firebaserc`, run `firebase use --add`.

## Test, then deploy

```powershell
npm run dev          # sign in, Save, Load
npm run build        # the .env.local values are built in here
firebase deploy --only hosting,firestore:rules
```

Use `--only hosting` when the rules have not changed. Build again after changing any `VITE_` value.

## If something fails

| Symptom | Fix |
|---------|-----|
| Sign-in is missing or fails at once | Fill `.env.local`, build and deploy again |
| Sign-in works locally but not online | Add the Hosting domain to the authorized domains |
| Save or Load is refused | Deploy `firestore.rules`; check that the saved values are in range |
| The old version still shows | Hard refresh the browser |

## Security

The web config is visible in the browser by design. What protects the data is sign-in plus `firestore.rules`, which let each user read and write only their own document. Never commit `.env.local` or a service account file.

**Code:** [firebase.ts](src/firebase.ts) · [FirebaseControls.tsx](src/components/FirebaseControls.tsx)
