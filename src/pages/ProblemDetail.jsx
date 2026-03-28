import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getProblemById } from "../services/problemService";

export default function ProblemDetail() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblem = async () => {
      const data = await getProblemById(id);
      setProblem(data);
      setLoading(false);
    };

    fetchProblem();
  }, [id]);

  if (loading) {
    return <div className="page"><p>Loading problem...</p></div>;
  }

  if (!problem) {
    return (
      <div className="page">
        <section className="card">
          <h2>Problem Not Found</h2>
          <Link className="btn" to="/problems">Back to Problems</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="card">
        <h2>{problem.title}</h2>
        <p>{problem.description}</p>

        <div className="sample-block">
          <h4>Input Example</h4>
          <pre>{problem.input_example}</pre>
        </div>

        <div className="sample-block">
          <h4>Output Example</h4>
          <pre>{problem.output_example}</pre>
        </div>

        <Link className="btn" to={`/submit?problemId=${problem.id}`}>Solve This Problem</Link>
      </section>
    </div>
  );
}
