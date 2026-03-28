import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";

const problemsRef = collection(db, "problems");

const normalizeTestcases = (testcases) => {
  if (!Array.isArray(testcases)) {
    return [];
  }

  return testcases
    .map((item) => ({
      input: (item?.input || "").toString(),
      expected_output: (item?.expected_output || "").toString(),
    }))
    .filter((item) => item.input || item.expected_output);
};

const normalizeProblem = (item) => ({
  id: item.id,
  ...item.data(),
  testcases: normalizeTestcases(item.data()?.testcases),
});

export const getProblems = async () => {
  const snapshot = await getDocs(problemsRef);

  return snapshot.docs.map((item) => normalizeProblem(item));
};

export const getProblemById = async (id) => {
  const snapshot = await getDoc(doc(db, "problems", id));
  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
    testcases: normalizeTestcases(snapshot.data()?.testcases),
  };
};

export const createProblem = async (payload) => {
  const docRef = await addDoc(problemsRef, {
    ...payload,
    testcases: normalizeTestcases(payload?.testcases),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
};

export const updateProblem = async (id, payload) => {
  await updateDoc(doc(db, "problems", id), {
    ...payload,
    testcases: normalizeTestcases(payload?.testcases),
    updatedAt: serverTimestamp(),
  });
};

export const deleteProblem = async (id) => {
  await deleteDoc(doc(db, "problems", id));
};
