import { useState } from "react";

const initialState = {
  title: "",
  description: "",
  input_example: "",
  output_example: "",
  testcases: [{ input: "", expected_output: "" }],
};

const normalizeTestcases = (testcases) => {
  if (!Array.isArray(testcases) || testcases.length === 0) {
    return [{ input: "", expected_output: "" }];
  }

  return testcases.map((item) => ({
    input: item?.input ?? "",
    expected_output: item?.expected_output ?? "",
  }));
};

const buildFormState = (value) => {
  if (!value) {
    return initialState;
  }

  return {
    ...initialState,
    ...value,
    testcases: normalizeTestcases(value.testcases),
  };
};

export default function ProblemForm({ initialValue, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(buildFormState(initialValue));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTestcaseChange = (index, field, value) => {
    setForm((prev) => {
      const nextTestcases = [...prev.testcases];
      nextTestcases[index] = {
        ...nextTestcases[index],
        [field]: value,
      };

      return {
        ...prev,
        testcases: nextTestcases,
      };
    });
  };

  const handleAddTestcase = () => {
    setForm((prev) => ({
      ...prev,
      testcases: [...prev.testcases, { input: "", expected_output: "" }],
    }));
  };

  const handleRemoveTestcase = (index) => {
    setForm((prev) => {
      if (prev.testcases.length <= 1) {
        return prev;
      }

      return {
        ...prev,
        testcases: prev.testcases.filter((_, itemIndex) => itemIndex !== index),
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const sanitizedTestcases = (form.testcases || [])
      .map((item) => ({
        input: (item.input || "").trim(),
        expected_output: (item.expected_output || "").trim(),
      }))
      .filter((item) => item.input || item.expected_output);

    await onSubmit({
      ...form,
      testcases: sanitizedTestcases,
    });
    setForm(initialState);
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>{submitLabel}</h3>
      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} required />
      </label>

      <label>
        Description
        <textarea name="description" value={form.description} onChange={handleChange} rows={5} required />
      </label>

      <label>
        Input Example
        <textarea name="input_example" value={form.input_example} onChange={handleChange} rows={3} required />
      </label>

      <label>
        Output Example
        <textarea name="output_example" value={form.output_example} onChange={handleChange} rows={3} required />
      </label>

      <div>
        <h4>Testcases</h4>
        {(form.testcases || []).map((testcase, index) => (
          <div key={`testcase-${index}`} className="card" style={{ marginBottom: "0.75rem", padding: "0.75rem" }}>
            <label>
              Input
              <textarea
                value={testcase.input}
                onChange={(event) => handleTestcaseChange(index, "input", event.target.value)}
                rows={2}
                required
              />
            </label>
            <label>
              Expected Output
              <textarea
                value={testcase.expected_output}
                onChange={(event) => handleTestcaseChange(index, "expected_output", event.target.value)}
                rows={2}
                required
              />
            </label>
            <button
              type="button"
              className="btn danger"
              onClick={() => handleRemoveTestcase(index)}
              disabled={(form.testcases || []).length <= 1}
            >
              Remove
            </button>
          </div>
        ))}

        <button type="button" className="btn ghost" onClick={handleAddTestcase}>
          Add Testcase
        </button>
      </div>

      <div className="actions">
        <button type="submit" className="btn">{submitLabel}</button>
        {onCancel && (
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
}
