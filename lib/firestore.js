import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

// ── Students ────────────────────────────────────────────────────────────────

export async function getStudent(code) {
  const ref = doc(db, 'students', code);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createStudent(code, displayName) {
  const ref = doc(db, 'students', code);
  await setDoc(ref, {
    code,
    displayName,
    createdAt: serverTimestamp(),
    quizResults: [],
  });
}

// ── Maps ─────────────────────────────────────────────────────────────────────

export async function getStudentMaps(code) {
  const q = query(
    collection(db, 'maps'),
    where('studentCode', '==', code)
  );
  const snap = await getDocs(q);
  const maps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  maps.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
  return maps;
}

export async function createMap(code) {
  const ref = await addDoc(collection(db, 'maps'), {
    studentCode: code,
    name: 'Untitled Map',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    layers: [{ id: crypto.randomUUID(), name: 'Layer 1', visible: true }],
  });
  return ref.id;
}

export async function updateMap(mapId, data) {
  await updateDoc(doc(db, 'maps', mapId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMap(mapId) {
  // Delete all features first
  const featSnap = await getDocs(collection(db, 'maps', mapId, 'features'));
  await Promise.all(featSnap.docs.map((d) => deleteDoc(d.ref)));
  await deleteDoc(doc(db, 'maps', mapId));
}

export async function getMap(mapId) {
  const snap = await getDoc(doc(db, 'maps', mapId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// ── Features ─────────────────────────────────────────────────────────────────

export function subscribeToFeatures(mapId, callback) {
  return onSnapshot(collection(db, 'maps', mapId, 'features'), (snap) => {
    const features = snap.docs.map((d) => {
      const data = { id: d.id, ...d.data() };
      // Normalize vertices from {lat, lng} objects back to [lat, lng] arrays for Leaflet
      if (data.vertices) {
        data.vertices = data.vertices.map((v) =>
          Array.isArray(v) ? v : [v.lat, v.lng]
        );
      }
      return data;
    });
    callback(features);
  });
}

export async function addFeature(mapId, feature) {
  // Firestore doesn't support nested arrays — convert vertices to objects
  const data = { ...feature };
  if (data.vertices) {
    data.vertices = data.vertices.map((v) =>
      Array.isArray(v) ? { lat: v[0], lng: v[1] } : v
    );
  }
  const ref = await addDoc(collection(db, 'maps', mapId, 'features'), data);
  return ref.id;
}

export async function updateFeature(mapId, featureId, data) {
  await updateDoc(doc(db, 'maps', mapId, 'features', featureId), data);
}

export async function deleteFeature(mapId, featureId) {
  await deleteDoc(doc(db, 'maps', mapId, 'features', featureId));
}

// ── Quiz Progress ─────────────────────────────────────────────────────────────

export async function getQuizProgress(code, quizId) {
  const ref = doc(db, 'students', code, 'quizProgress', quizId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function saveQuizProgress(code, quizId, progress) {
  await setDoc(doc(db, 'students', code, 'quizProgress', quizId), progress, { merge: true });
}

export async function saveQuizResult(code, quizId, score, total) {
  const studentRef = doc(db, 'students', code);
  const studentSnap = await getDoc(studentRef);
  if (!studentSnap.exists()) return;

  const data = studentSnap.data();
  const existing = data.quizResults || [];
  const filtered = existing.filter((r) => r.quizId !== quizId);
  const newResults = [
    ...filtered,
    { quizId, score, total, completedAt: new Date().toISOString() },
  ];
  await updateDoc(studentRef, { quizResults: newResults });
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function getAllStudents() {
  const snap = await getDocs(collection(db, 'students'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteStudent(code) {
  // Delete all maps by this student
  const mapsQ = query(collection(db, 'maps'), where('studentCode', '==', code));
  const mapsSnap = await getDocs(mapsQ);
  await Promise.all(mapsSnap.docs.map((d) => deleteMap(d.id)));

  // Delete quiz progress subcollection
  const progressSnap = await getDocs(collection(db, 'students', code, 'quizProgress'));
  await Promise.all(progressSnap.docs.map((d) => deleteDoc(d.ref)));

  await deleteDoc(doc(db, 'students', code));
}
