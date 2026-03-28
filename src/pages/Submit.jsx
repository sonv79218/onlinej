import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SubmissionHistory from "../components/SubmissionHistory";
import { useAuth } from "../context/useAuth";
import { executeCode, languageOptions } from "../services/judge0Service";
import { getProblemById } from "../services/problemService";
import { createSubmission, getSubmissionsByUser } from "../services/submissionService";

const normalize = (text) => (text || "").replace(/\r\n/g, "\n").trim();

const isRuntimeErrorStatus = (statusText) =>
  (statusText || "").toLowerCase().includes("runtime error");

const getLanguageLabel = (languageId) => {
  const matched = languageOptions.find((option) => option.id === languageId);
  return matched?.label || `Language ${languageId}`;
};

export default function Submit() {
  const { authUser } = useAuth();
  const [searchParams] = useSearchParams();

  const problemId = searchParams.get("problemId") || "";

  const [languageId, setLanguageId] = useState(71);
  const [stdin, setStdin] = useState("");
  const [code, setCode] = useState("print('Hello from Judge0')");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const loadHistory = useCallback(async () => {
    if (!authUser) {
      return;
    }

    const rows = await getSubmissionsByUser(authUser.uid);
    setSubmissions(rows);
  }, [authUser]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const loadProblem = async () => {
      if (!problemId) {
        setProblem(null);
        return;
      }

      const data = await getProblemById(problemId);
      setProblem(data);
    };

    loadProblem();
  }, [problemId]);

  const runCode = async () => {
    if (!authUser) {
      return;
    }

    if (!problem?.id) {
      setSubmitError("Please select a problem");
      return;
    }

    setLoading(true);
    setOutput("");
    setStatus("");
    setSubmitError("");

    try {
      const testcases = Array.isArray(problem.testcases) ? problem.testcases : [];
      if (testcases.length === 0) {
        setStatus("Error");
        setOutput("This problem has no testcases configured.");
        return;
      }

      let finalStatus = "Accepted";
      let finalOutput = "All testcases passed";
      let passedCount = 0;
      let executionTime = 0;
      const testcaseResults = [];
      const totalCases = testcases.length;

      for (let index = 0; index < testcases.length; index += 1) {
        const testcase = testcases[index];
        const result = await executeCode({
          languageId,
          sourceCode: code,
          stdin: testcase.input || "",
        });

        executionTime += Number(result.executionTime) || 0;

        const actualOutput = normalize(result.stdout || result.output);
        const expectedOutput = normalize(testcase.expected_output);

        if (isRuntimeErrorStatus(result.status)) {
          finalStatus = "Runtime Error";
          finalOutput = `Testcase ${index + 1} failed with runtime error.\n${result.output}`;

           testcaseResults.push({
            input: testcase.input || "",
            expected_output: testcase.expected_output || "",
            actual_output: actualOutput,
            status: "Runtime Error",
          });
          break;
        }

        if (actualOutput !== expectedOutput) {
          finalStatus = "Wrong Answer";
          finalOutput = `Testcase ${index + 1} failed.\nExpected:\n${expectedOutput}\n\nGot:\n${actualOutput}`;

          testcaseResults.push({
            input: testcase.input || "",
            expected_output: testcase.expected_output || "",
            actual_output: actualOutput,
            status: "Wrong Answer",
          });
          break;
        }

        passedCount += 1;
        testcaseResults.push({
          input: testcase.input || "",
          expected_output: testcase.expected_output || "",
          actual_output: actualOutput,
          status: "Accepted",
        });
      }

      setOutput(finalOutput);
      setStatus(finalStatus);

      await createSubmission({
        userId: authUser.uid,
        problemId: problem.id,
        code,
        language: getLanguageLabel(languageId),
        output: finalOutput,
        status: finalStatus,
        passedCount,
        totalCases,
        executionTime,
        testcaseResults,
      });

      await loadHistory();
    } catch (error) {
      setOutput(error.message || "Execution failed");
      setStatus("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <section className="card">
        <h2>Code Submission</h2>
        <p>
          {problem
            ? `Submitting for: ${problem.title}`
            : "Choose a problem from the list, then submit your solution here."}
        </p>

        <div className="grid">
          <label>
            Language
            <select value={languageId} onChange={(event) => setLanguageId(Number(event.target.value))}>
              {languageOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>

          <label>
            Standard Input
            <textarea value={stdin} onChange={(event) => setStdin(event.target.value)} rows={3} />
          </label>
        </div>

        <label>
          Source Code
          <textarea
            className="editor"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            rows={14}
          />
        </label>

        <button className="btn" type="button" onClick={runCode} disabled={loading || !problem?.id}>
          {loading ? "Running..." : !problem?.id ? "Please select a problem" : "Run & Submit"}
        </button>

        {submitError && <p style={{ color: "#b00020", marginTop: "0.75rem" }}>{submitError}</p>}

        <div className="sample-block">
          <h4>Status</h4>
          <pre>{status || "No result yet"}</pre>
        </div>

        <div className="sample-block">
          <h4>Output</h4>
          <pre>{output || "No output yet"}</pre>
        </div>
      </section>

      <SubmissionHistory submissions={submissions} />
    </div>
  );
}