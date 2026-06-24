import { db, auth } from './firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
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

function mapUsernameToEmail(username) {
  const normalized = username.trim().toLowerCase().replace(/\s+/g, '');
  return `${normalized}@najwagame.local`;
}

export async function registerUser(username, password) {
  try {
    const email = mapUsernameToEmail(username);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const displayName = username;

    // Update profile dengan display name dari username
    await updateProfile(user, { displayName });

    // Simpan data user ke Firestore
    const userData = {
      uid: user.uid,
      username,
      email: user.email,
      displayName,
      createdAt: new Date(),
      wins: 0,
      losses: 0,
    };

    await addDoc(usersCol, userData);
    console.log('User registered successfully:', user.email);
    return { success: true, user };
  } catch (error) {
    console.error('Register error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function loginUser(username, password) {
  try {
    const email = mapUsernameToEmail(username);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    console.log('User logged in successfully:', user.email, 'Name:', user.displayName);
    return { success: true, user };
  } catch (error) {
    console.error('Login error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// USER FUNCTIONS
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

// GAME FUNCTIONS
export async function addGame(game) {
  const ref = await addDoc(gamesCol, game);
  return ref.id;
}

export async function listGames(limitCount = 50) {
  const q = query(gamesCol, orderBy('createdAt', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// SCORE FUNCTIONS
export async function addScore(score) {
  const ref = await addDoc(scoresCol, score);
  return ref.id;
}

export async function getScoresForUser(userId, limitCount = 100) {
  const q = query(scoresCol, where('userId', '==', userId), orderBy('timestamp', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
