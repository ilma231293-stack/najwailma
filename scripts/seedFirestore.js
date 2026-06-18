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
const db = admin.firestore();

async function seed() {
  console.log('Starting Firestore seed...');

  const users = [
    { name: 'Alice', email: 'alice@example.com', createdAt: admin.firestore.FieldValue.serverTimestamp() },
    { name: 'Bob', email: 'bob@example.com', createdAt: admin.firestore.FieldValue.serverTimestamp() }
  ];

  const userIds = [];
  for (const u of users) {
    const ref = await db.collection('users').add(u);
    console.log('Added user', ref.id);
    userIds.push(ref.id);
  }

  const games = [
    { title: 'Tebak Angka', createdAt: admin.firestore.FieldValue.serverTimestamp() },
    { title: 'Puzzle', createdAt: admin.firestore.FieldValue.serverTimestamp() }
  ];

  const gameIds = [];
  for (const g of games) {
    const ref = await db.collection('games').add(g);
    console.log('Added game', ref.id);
    gameIds.push(ref.id);
  }

  const scores = [
    { userId: userIds[0], gameId: gameIds[0], score: 150, timestamp: admin.firestore.FieldValue.serverTimestamp() },
    { userId: userIds[1], gameId: gameIds[1], score: 200, timestamp: admin.firestore.FieldValue.serverTimestamp() }
  ];

  for (const s of scores) {
    const ref = await db.collection('scores').add(s);
    console.log('Added score', ref.id);
  }

  console.log('Firestore seed complete.');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
