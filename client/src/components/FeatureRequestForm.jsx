import { useState } from "react";
import { createFeatureRequest } from "../api/featureRequests";
import { getErrorMessage } from "../utils/errors";

export default function FeatureRequestForm({ onCreated }) {
  const [form, setForm] = useState({ title: "", description: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess("");
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.description.trim()) e.description = "Description is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    setSuccess("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const created = await createFeatureRequest({
        title: form.title.trim(),
        description: form.description.trim(),
      });
      onCreated(created);
      setForm({ title: "", description: "" });
      setSuccess("Feature request submitted.");
    } catch (err) {
      const message = getErrorMessage(err);
      if (err.response?.status === 409) {
        // Duplicate title: show it right under the title field
        setErrors({ title: message });
      } else {
        setApiError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h2>Submit a feature request</h2>
      {apiError && <div className="alert-error">{apiError}</div>}
      {success && <div className="alert-success">{success}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
          />
          {errors.description && (
            <span className="field-error">{errors.description}</span>
          )}
        </div>
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit request"}
        </button>
      </form>
    </div>
  );
}
