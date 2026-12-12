import React, { useEffect, useState } from "react";
import axios from "axios";
import "./JobApplicationTracker.css";

const API_URL =
  `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"}/job-applications`;

const initialForm = {
  companyName: "",
  jobRole: "",
  jobType: "Full-time",
  location: "",
  jobLink: "",
  salary: "",
  applicationDate: new Date().toISOString().split("T")[0],
  status: "Applied",
  resumeUsed: "",
  notes: "",
};

const statuses = [
  "Wishlist",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
];

function JobApplicationTracker({ token }) {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch applications
  const fetchApplications = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/my-applications`,
        { headers }
      );

      setApplications(response.data.applications || []);
    } catch (error) {
      console.error("Fetch applications error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to load job applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchApplications();
    }
  }, [token]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open add form
  const openAddForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
  };

  // Open edit form
  const handleEdit = (application) => {
    setForm({
      companyName: application.companyName || "",
      jobRole: application.jobRole || "",
      jobType: application.jobType || "Full-time",
      location: application.location || "",
      jobLink: application.jobLink || "",
      salary: application.salary || "",
      applicationDate: application.applicationDate
        ? new Date(application.applicationDate)
            .toISOString()
            .split("T")[0]
        : "",
      status: application.status || "Applied",
      resumeUsed: application.resumeUsed || "",
      notes: application.notes || "",
    });

    setEditingId(application._id);
    setShowForm(true);
  };

  // Save application
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.companyName.trim() || !form.jobRole.trim()) {
      alert("Company name and job role are required.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          form,
          { headers }
        );
      } else {
        await axios.post(
          API_URL,
          form,
          { headers }
        );
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await fetchApplications();

    } catch (error) {
      console.error("Save application error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to save application."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete application
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${id}`,
        { headers }
      );

      setApplications((prev) =>
        prev.filter((item) => item._id !== id)
      );

    } catch (error) {
      console.error("Delete application error:", error);
      alert("Unable to delete application.");
    }
  };

  // Update status
  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(
        `${API_URL}/${id}`,
        { status },
        { headers }
      );

      setApplications((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, status }
            : item
        )
      );

    } catch (error) {
      console.error("Status update error:", error);
      alert("Unable to update status.");
    }
  };

  // Filter applications
  const filteredApplications = applications.filter((item) => {
    const matchesSearch =
      item.companyName.toLowerCase().includes(search.toLowerCase()) ||
      item.jobRole.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" ||
      item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const getCount = (status) =>
    applications.filter((item) => item.status === status).length;

  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
    },
    {
      label: "Applied",
      value: getCount("Applied"),
    },
    {
      label: "Interviews",
      value: getCount("Interview"),
    },
    {
      label: "Offers",
      value: getCount("Offer"),
    },
  ];

  if (loading) {
    return (
      <div className="ja-loading">
        Loading your applications...
      </div>
    );
  }

  return (
    <div className="ja-container">

      {/* Header */}
      <div className="ja-header">
        <div>
          <span className="ja-eyebrow">
            CAREER MANAGEMENT
          </span>

          <h1>Job Application Tracker</h1>

          <p>
            Organize your applications and keep track
            of every opportunity.
          </p>
        </div>

        <button
          className="ja-add-btn"
          onClick={openAddForm}
        >
          + Add Application
        </button>
      </div>

      {/* Statistics */}
      <div className="ja-stats">
        {stats.map((stat) => (
          <div className="ja-stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <h2>{stat.value}</h2>
          </div>
        ))}
      </div>

      {/* Application Form */}
      {showForm && (
        <div className="ja-form-card">
          <div className="ja-form-header">
            <div>
              <h2>
                {editingId
                  ? "Edit Application"
                  : "Add New Application"}
              </h2>

              <p>
                Enter the details of your job opportunity.
              </p>
            </div>

            <button
              className="ja-close-btn"
              onClick={() => setShowForm(false)}
              type="button"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="ja-form-grid">

              <div className="ja-field">
                <label>Company Name *</label>
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="e.g. Google"
                  required
                />
              </div>

              <div className="ja-field">
                <label>Job Role *</label>
                <input
                  name="jobRole"
                  value={form.jobRole}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineer"
                  required
                />
              </div>

              <div className="ja-field">
                <label>Job Type</label>
                <select
                  name="jobType"
                  value={form.jobType}
                  onChange={handleChange}
                >
                  <option>Full-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Part-time</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="ja-field">
                <label>Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Hyderabad / Remote"
                />
              </div>

              <div className="ja-field">
                <label>Salary / Package</label>
                <input
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="e.g. 8 LPA"
                />
              </div>

              <div className="ja-field">
                <label>Application Date</label>
                <input
                  type="date"
                  name="applicationDate"
                  value={form.applicationDate}
                  onChange={handleChange}
                />
              </div>

              <div className="ja-field">
                <label>Application Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="ja-field">
                <label>Job Link</label>
                <input
                  name="jobLink"
                  value={form.jobLink}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div className="ja-field ja-full">
                <label>Resume Used</label>
                <input
                  name="resumeUsed"
                  value={form.resumeUsed}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineer Resume"
                />
              </div>

              <div className="ja-field ja-full">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Add important details about this application..."
                  rows="3"
                />
              </div>

            </div>

            <div className="ja-form-actions">
              <button
                type="button"
                className="ja-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="ja-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Application"
                  : "Save Application"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filters */}
      <div className="ja-toolbar">
        <input
          type="text"
          placeholder="Search company or job role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>

          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      {/* Applications */}
      <div className="ja-section-heading">
        <div>
          <h2>Your Applications</h2>
          <span>
            {filteredApplications.length} applications found
          </span>
        </div>
      </div>

      {filteredApplications.length === 0 ? (
        <div className="ja-empty">
          <div className="ja-empty-icon">📋</div>

          <h3>
            {applications.length === 0
              ? "No applications yet"
              : "No matching applications"}
          </h3>

          <p>
            {applications.length === 0
              ? "Start tracking your job search by adding your first application."
              : "Try changing your search or filter."}
          </p>

          {applications.length === 0 && (
            <button
              className="ja-add-btn"
              onClick={openAddForm}
            >
              + Add Your First Application
            </button>
          )}
        </div>
      ) : (
        <div className="ja-application-list">
          {filteredApplications.map((application) => (
            <div
              className="ja-application-card"
              key={application._id}
            >
              <div className="ja-card-top">
                <div className="ja-company-icon">
                  {application.companyName
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="ja-company-details">
                  <h3>{application.companyName}</h3>
                  <p>{application.jobRole}</p>
                </div>

                <span
                  className={`ja-status ja-status-${application.status
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {application.status}
                </span>
              </div>

              <div className="ja-card-details">
                <span>💼 {application.jobType}</span>

                {application.location && (
                  <span>📍 {application.location}</span>
                )}

                {application.salary && (
                  <span>💰 {application.salary}</span>
                )}

                <span>
                  📅{" "}
                  {new Date(
                    application.applicationDate
                  ).toLocaleDateString()}
                </span>
              </div>

              {application.notes && (
                <p className="ja-notes">
                  {application.notes}
                </p>
              )}

              <div className="ja-card-footer">
                <select
                  value={application.status}
                  onChange={(e) =>
                    handleStatusChange(
                      application._id,
                      e.target.value
                    )
                  }
                  aria-label="Change application status"
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>

                <div className="ja-card-actions">
                  {application.jobLink && (
                    <a
                      href={application.jobLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Job ↗
                    </a>
                  )}

                  <button
                    onClick={() => handleEdit(application)}
                  >
                    Edit
                  </button>

                  <button
                    className="ja-delete-btn"
                    onClick={() =>
                      handleDelete(application._id)
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default JobApplicationTracker;