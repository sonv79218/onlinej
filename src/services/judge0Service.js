import axios from "axios";

const judge0Client = axios.create({
  baseURL: import.meta.env.VITE_JUDGE0_BASE_URL || "https://ce.judge0.com",
});

export const languageOptions = [
  { id: 71, label: "Python (3.8.1)" },
  { id: 63, label: "JavaScript (Node.js 12.14.0)" },
  { id: 54, label: "C++ (GCC 9.2.0)" },
];

export const executeCode = async ({ languageId, sourceCode, stdin }) => {
  // Using wait=true keeps the flow simple for student projects: we submit and get result in one call.
  const response = await judge0Client.post("/submissions?wait=true", {
    language_id: languageId,
    source_code: sourceCode,
    stdin,
  });

  const {
    stdout,
    stderr,
    compile_output: compileOutput,
    status,
    time,
  } = response.data;

  const output = stdout || stderr || compileOutput || "No output";

  return {
    output,
    stdout,
    stderr,
    compileOutput,
    status: status?.description || "Unknown",
    executionTime: Number(time) || 0,
  };
};
