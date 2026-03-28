import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const submissionsRef = collection(db, "submissions");

const normalizeText = (value) => (value || "").toString();

const normalizeTestcaseResults = (results) => {
  if (!Array.isArray(results)) {
    return [];
  }

  return results.map((item) => ({
    input: normalizeText(item?.input),
    expected_output: normalizeText(item?.expected_output),
    actual_output: normalizeText(item?.actual_output),
    status: normalizeText(item?.status) || "Unknown",
  }));
};

const normalizeSubmissionPayload = (payload) => ({
  userId: normalizeText(payload?.userId),
  problemId: normalizeText(payload?.problemId),
  code: normalizeText(payload?.code),
  language: normalizeText(payload?.language),
  status: normalizeText(payload?.status) || "Unknown",
  output: normalizeText(payload?.output),
  passedCount: Number(payload?.passedCount) || 0,
  totalCases: Number(payload?.totalCases) || 0,
  executionTime: Number(payload?.executionTime) || 0,
  testcaseResults: normalizeTestcaseResults(payload?.testcaseResults),
});

export const createSubmission = async (payload) => {
  const normalizedPayload = normalizeSubmissionPayload(payload);

  if (!normalizedPayload.problemId) {
    throw new Error("Submission requires problemId");
  }

  if (!normalizedPayload.userId) {
    throw new Error("Submission requires userId");
  }

  await addDoc(submissionsRef, {
    ...normalizedPayload,
    createdAt: serverTimestamp(),
  });
};

export const getSubmissionsByUser = async (userId) => {
  const q = query(
    submissionsRef,
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};
