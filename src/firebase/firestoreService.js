import { db } from './firebase';
import {
  collection,
  addDoc,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit
} from 'firebase/firestore';

// Koleksi dasar: users, games, scores

const usersCol = collection(db, 'users');
const gamesCol = collection(db, 'games');
const scoresCol = collection(db, 'scores');

export async function addUser(user) {
  const ref = await addDoc(usersCol, user);
  return ref.id;
}

export async function getUserById(id) {
  const d = await getDoc(doc(db, 'users', id));
  return d.exists() ? { id: d.id, ...d.data() } : null;
}

export async function updateUser(id, data) {
  await updateDoc(doc(db, 'users', id), data);
}

export async function deleteUser(id) {
  await deleteDoc(doc(db, 'users', id));
}

export async function addGame(game) {
  const ref = await addDoc(gamesCol, game);
  return ref.id;
}

export async function listGames(limitCount = 50) {
  const q = query(gamesCol, orderBy('createdAt', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addScore(score) {
  const ref = await addDoc(scoresCol, score);
  return ref.id;
}

export async function getScoresForUser(userId, limitCount = 100) {
  const q = query(scoresCol, where('userId', '==', userId), orderBy('timestamp', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
