import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getProblems } from "../services/problemService";

export default function Problems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProblems = async () => {
      const data = await getProblems();
      setProblems(data);
      setLoading(false);
    };

    fetchProblems();
  }, []);

  return (
    <div className="page">
      <section className="card">
        <h2>Problem List</h2>
        <p>Choose a problem and start coding.</p>

        {loading && <p>Loading problems...</p>}
        {!loading && problems.length === 0 && <p>No problems found.</p>}

        <div className="list">
          {problems.map((problem) => (
            <article key={problem.id} className="list-item">
              <h3>{problem.title}</h3>
              <p>{problem.description.slice(0, 120)}...</p>
              <div className="actions">
                <Link className="btn" to={`/problem/${problem.id}`}>Details</Link>
                <Link className="btn ghost" to={`/submit?problemId=${problem.id}`}>Submit</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
