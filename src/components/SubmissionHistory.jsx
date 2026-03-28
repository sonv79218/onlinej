import { useEffect, useState } from "react";
import { getProblems } from "../services/problemService";

const getStatusColor = (status) => {
  if (!status) return "inherit";
  const normalized = (status || "").toLowerCase();
  if (normalized.includes("accepted")) return "#4caf50";
  if (normalized.includes("wrong")) return "#f44336";
  if (normalized.includes("runtime")) return "#ff9800";
  return "inherit";
};

const truncateOutput = (output, maxLength = 80) => {
  if (!output) return "";
  if (output.length > maxLength) {
    return output.substring(0, maxLength) + "...";
  }
  return output;
};

export default function SubmissionHistory({ submissions }) {
  const [problemsMap, setProblemsMap] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProblems = async () => {
      try {
        setLoading(true);
        const problems = await getProblems();
        const map = {};
        problems.forEach((problem) => {
          map[problem.id] = problem.title || "Untitled";
        });
        setProblemsMap(map);
      } catch (error) {
        console.error("Failed to load problems:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProblems();
  }, []);

  const getProblemTitle = (problemId) => {
    if (!problemId) return "N/A";
    return problemsMap[problemId] || "N/A";
  };

  return (
    <section className="card">
      <h3>Submission History</h3>
      {submissions.length === 0 ? (
        <p>No submissions yet.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Problem</th>
                <th>Status</th>
                <th>Output</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id}>
                  <td>{getProblemTitle(submission.problemId)}</td>
                  <td style={{ color: getStatusColor(submission.status), fontWeight: "600" }}>
                    {submission.status || "Unknown"}
                  </td>
                  <td className="mono">{truncateOutput(submission.output)}</td>
                  <td>
                    {submission.createdAt?.toDate
                      ? submission.createdAt.toDate().toLocaleString()
                      : "Just now"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
