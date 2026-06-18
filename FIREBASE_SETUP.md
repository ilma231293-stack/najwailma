Firestore setup and seeding

1. Create a Firebase project in the Firebase Console and enable Firestore.
2. Generate a service account key (JSON) from Project settings → Service accounts.
3. Place the downloaded file at the project root as `serviceAccountKey.json` OR set `GOOGLE_APPLICATION_CREDENTIALS` to its path.
4. Install dependencies:

```bash
npm install
```

5. Run the seeding script to create example collections (`users`, `games`, `scores`):

```bash
npm run seed:firebase
```

Notes:
- The script uses the Firebase Admin SDK and requires a service account key with proper Firestore permissions.
- If you prefer client-side seeding, update `src/firebase/firebase.js` with your web config and run a small script in the browser.
