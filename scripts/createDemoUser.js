const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(__dirname, '..', 'serviceAccountKey.json');
if (!fs.existsSync(keyPath)) {
  console.error('Service account key not found. Place serviceAccountKey.json at project root or set GOOGLE_APPLICATION_CREDENTIALS.');
  process.exit(1);
}

const serviceAccount = require(keyPath);

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const auth = admin.auth();
const db = admin.firestore();

async function createDemo() {
  const username = 'demouser';
  const email = `${username}@najwagame.local`;
  const password = 'demo123';
  const displayName = username;

  try {
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
      console.log('Auth user already exists:', userRecord.uid);
    } catch (err) {
      if (err.code && err.code === 'auth/user-not-found') {
        userRecord = await auth.createUser({ email, password, displayName });
        console.log('Created auth user:', userRecord.uid);
      } else {
        throw err;
      }
    }

    const usersRef = db.collection('users');
    const q = await usersRef.where('uid', '==', userRecord.uid).get();
    if (q.empty) {
      await usersRef.add({
        uid: userRecord.uid,
        username: displayName,
        email,
        displayName,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        wins: 0,
        losses: 0,
      });
      console.log('Created Firestore user document for', displayName);
    } else {
      console.log('Firestore user document already exists.');
    }

    console.log('\nDemo account ready — username: demouser, password: demo123');
    process.exit(0);
  } catch (err) {
    console.error('Failed to create demo account:', err);
    process.exit(1);
  }
}

createDemo();
