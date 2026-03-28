import { useEffect, useState } from "react";
import ProblemForm from "../components/ProblemForm";
import {
  createProblem,
  deleteProblem,
  getProblems,
  updateProblem,
} from "../services/problemService";

export default function Admin() {
  const [problems, setProblems] = useState([]);
  const [editingProblem, setEditingProblem] = useState(null);

  const loadProblems = async () => {
    const data = await getProblems();
    setProblems(data);
  };

  useEffect(() => {
    const fetchInitialProblems = async () => {
      const data = await getProblems();
      setProblems(data);
    };

    fetchInitialProblems();
  }, []);

  const handleCreate = async (payload) => {
    await createProblem(payload);
    await loadProblems();
  };

  const handleUpdate = async (payload) => {
    if (!editingProblem) {
      return;
    }

    await updateProblem(editingProblem.id, payload);
    setEditingProblem(null);
    await loadProblems();
  };

  const handleDelete = async (id) => {
    const shouldDelete = window.confirm("Delete this problem?");
    if (!shouldDelete) {
      return;
    }

    await deleteProblem(id);
    await loadProblems();
  };

  return (
    <div className="page two-column">
      <ProblemForm
        key={editingProblem ? editingProblem.id : "new"}
        submitLabel={editingProblem ? "Update Problem" : "Create Problem"}
        initialValue={editingProblem}
        onSubmit={editingProblem ? handleUpdate : handleCreate}
        onCancel={editingProblem ? () => setEditingProblem(null) : null}
      />

      <section className="card">
        <h3>Manage Problems</h3>
        <div className="list">
          {problems.map((problem) => (
            <article key={problem.id} className="list-item">
              <h4>{problem.title}</h4>
              <p>{problem.description.slice(0, 100)}...</p>
              <div className="actions">
                <button className="btn" type="button" onClick={() => setEditingProblem(problem)}>
                  Edit
                </button>
                <button className="btn danger" type="button" onClick={() => handleDelete(problem.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
