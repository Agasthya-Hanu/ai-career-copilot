import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./LearningProgressTracker.css";
import learningRoadmaps from "../data/learningRoadmaps";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function LearningProgressTracker({ token }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [totalStudySeconds, setTotalStudySeconds] = useState(0);
  const [activeTimer, setActiveTimer] = useState(null);

  const [selectedRoadmap, setSelectedRoadmap] = useState("");
  const [roadmapPreview, setRoadmapPreview] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");

  const [formData, setFormData] = useState({
    title: "",
    category: "General",
    estimatedHours: "",
    description: "",
  });

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // LOAD SAVED LEARNING PROGRESS
  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_BASE_URL}/learning-progress/my-progress`,
        { headers }
      );

      setTasks(response.data.progress?.tasks || []);
      setTotalStudySeconds(response.data.progress?.totalSeconds || 0);
    } catch (err) {
      console.error("Loading progress error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your learning progress."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProgress();
    }
  }, [token]);

  // SAVE TASKS
  const saveTasks = async (
    updatedTasks,
    roadmapTitle = "My Learning Roadmap"
  ) => {
    try {
      setSaving(true);
      setError("");

      const response = await axios.post(
        `${API_BASE_URL}/learning-progress`,
        {
          roadmapTitle,
          targetRole: "",
          tasks: updatedTasks,
        },
        { headers }
      );

      setTasks(response.data.progress.tasks || updatedTasks);

      return true;
    } catch (err) {
      console.error("Saving progress error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save your learning progress."
      );

      return false;
    } finally {
      setSaving(false);
    }
  };

  // SELECT ROADMAP
  const handleRoadmapSelect = (event) => {
    const roadmapId = event.target.value;

    setSelectedRoadmap(roadmapId);

    const selected = learningRoadmaps.find(
      (roadmap) => roadmap.id === roadmapId
    );

    setRoadmapPreview(selected || null);
  };

  // IMPORT ROADMAP
  const importRoadmap = async () => {
    if (!roadmapPreview) {
      alert("Please select a roadmap first.");
      return;
    }

    const alreadyImported = tasks.some(
      (task) => task.roadmapId === roadmapPreview.id
    );

    if (alreadyImported) {
      alert("This roadmap has already been imported.");
      return;
    }

    const importedTasks = roadmapPreview.topics.map(
      (topic, index) => ({
        title: topic.title,
        category:
          roadmapPreview.category || roadmapPreview.title,
        description: topic.description || "",
        estimatedHours: topic.hours || 0,
        status: "pending",
        completedAt: null,
        order: index,
        roadmapId: roadmapPreview.id,

        subtopics: (topic.subtopics || []).map(
          (subtopic) => ({
            title:
              typeof subtopic === "string"
                ? subtopic
                : subtopic.title,
            status: "pending",
            completedAt: null,
            totalSeconds: 0,
          })
        ),
      })
    );

    const updatedTasks = [...tasks, ...importedTasks];

    const success = await saveTasks(
      updatedTasks,
      roadmapPreview.title
    );

    if (success) {
      alert(
        `${roadmapPreview.title} imported successfully!`
      );
    }
  };

  // UPDATE INDIVIDUAL SUBTOPIC
  const handleSubtopicToggle = async (
    taskId,
    subtopicId,
    currentStatus
  ) => {
    const newStatus =
      currentStatus === "completed"
        ? "pending"
        : "completed";

    try {
      setError("");

      const response = await axios.patch(
        `${API_BASE_URL}/learning-progress/tasks/${taskId}/subtopics/${subtopicId}`,
        {
          status: newStatus,
        },
        { headers }
      );

      // Use the updated progress returned by the backend.
      setTasks(response.data.progress.tasks || []);
      setTotalStudySeconds(response.data.progress.totalSeconds || 0);
    } catch (err) {
      console.error("Subtopic update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update subtopic progress."
      );
    }
  };

  // UPDATE MAIN TASK STATUS
  const handleTaskStatusChange = async (taskId, status) => {
    try {
      setError("");

      const response = await axios.patch(
        `${API_BASE_URL}/learning-progress/tasks/${taskId}`,
        { status },
        { headers }
      );

      setTasks(response.data.progress.tasks || []);
      setTotalStudySeconds(response.data.progress.totalSeconds || 0);
    } catch (err) {
      console.error("Task status error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update task status."
      );
    }
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingTask(null);

    setFormData({
      title: "",
      category: "General",
      estimatedHours: "",
      description: "",
    });

    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (task) => {
    setEditingTask(task);

    setFormData({
      title: task.title || "",
      category: task.category || "General",
      estimatedHours: task.estimatedHours || "",
      description: task.description || "",
    });

    setShowForm(true);
  };

  // HANDLE FORM INPUT
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR EDIT TASK
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      alert("Please enter a task title.");
      return;
    }

    let updatedTasks;

    if (editingTask) {
      updatedTasks = tasks.map((task) =>
        task._id === editingTask._id
          ? {
              ...task,
              ...formData,
              estimatedHours:
                Number(formData.estimatedHours) || 0,
            }
          : task
      );
    } else {
      updatedTasks = [
        ...tasks,
        {
          ...formData,
          estimatedHours:
            Number(formData.estimatedHours) || 0,
          status: "pending",
          completedAt: null,
          order: tasks.length,
          subtopics: [],
        },
      ];
    }

    const success = await saveTasks(updatedTasks);

    if (success) {
      setShowForm(false);
      setEditingTask(null);
    }
  };

  // DELETE TASK
  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this learning task?"
    );

    if (!confirmed) return;

    const updatedTasks = tasks.filter(
      (task) => task._id !== taskId
    );

    await saveTasks(updatedTasks);
  };

  // FORMAT STUDY TIME AS HH:MM:SS
  const formatTime = (seconds = 0) => {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const remainingSeconds = safeSeconds % 60;

    return [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  // UPDATE THE ACTIVE TIMER EVERY SECOND
  useEffect(() => {
    if (!activeTimer) return undefined;

    const intervalId = setInterval(() => {
      setActiveTimer((current) =>
        current
          ? { ...current, seconds: current.seconds + 1 }
          : null
      );
    }, 1000);

    return () => clearInterval(intervalId);
  }, [activeTimer?.taskId, activeTimer?.subtopicId]);

  // START A TIMER FOR ONE SUBTOPIC
  const handleStartTimer = (taskId, subtopic) => {
    if (activeTimer) {
      setError("Pause the currently running timer before starting another.");
      return;
    }

    setError("");
    setActiveTimer({
      taskId,
      subtopicId: subtopic._id,
      seconds: 0,
    });
  };

  // PAUSE THE TIMER AND SAVE THE SESSION TO MONGODB
  const handlePauseTimer = async () => {
    if (!activeTimer) return;

    const session = { ...activeTimer };
    setActiveTimer(null);

    if (session.seconds <= 0) return;

    try {
      setError("");

      const response = await axios.patch(
        `${API_BASE_URL}/learning-progress/tasks/${session.taskId}/subtopics/${session.subtopicId}/time`,
        { seconds: session.seconds },
        { headers }
      );

      setTasks(response.data.progress?.tasks || []);
      setTotalStudySeconds(
        response.data.overallTotalSeconds ??
          response.data.progress?.totalSeconds ??
          0
      );
    } catch (err) {
      console.error("Study time save error:", err);

      // Resume the timer so the elapsed session is not silently discarded.
      setActiveTimer(session);
      setError(
        err.response?.data?.message ||
          "Unable to save study time. The timer has been resumed; try pausing again."
      );
    }
  };

  // FILTER TASKS
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (searchTerm.trim()) {
      result = result.filter((task) =>
        task.title
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      result = result.filter(
        (task) => task.status === statusFilter
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter(
        (task) => task.category === categoryFilter
      );
    }

    if (sortOrder === "az") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (sortOrder === "za") {
      result.sort((a, b) =>
        b.title.localeCompare(a.title)
      );
    }

    if (sortOrder === "hours") {
      result.sort(
        (a, b) =>
          (b.estimatedHours || 0) -
          (a.estimatedHours || 0)
      );
    }

    return result;
  }, [
    tasks,
    searchTerm,
    statusFilter,
    categoryFilter,
    sortOrder,
  ]);

  // CALCULATE PROGRESS
  const progressStats = useMemo(() => {
    let totalUnits = 0;
    let completedUnits = 0;

    tasks.forEach((task) => {
      if (task.subtopics?.length > 0) {
        totalUnits += task.subtopics.length;

        completedUnits += task.subtopics.filter(
          (subtopic) => subtopic.status === "completed"
        ).length;
      } else {
        totalUnits += 1;

        if (task.status === "completed") {
          completedUnits += 1;
        }
      }
    });

    const percentage =
      totalUnits === 0
        ? 0
        : Math.round(
            (completedUnits / totalUnits) * 100
          );

    return {
      totalUnits,
      completedUnits,
      percentage,
      totalTasks: tasks.length,
      completedTasks: tasks.filter(
        (task) => task.status === "completed"
      ).length,
      pendingTasks: tasks.filter(
        (task) => task.status === "pending"
      ).length,
      inProgressTasks: tasks.filter(
        (task) => task.status === "in-progress"
      ).length,
    };
  }, [tasks]);

  const categories = [
    ...new Set(
      tasks.map((task) => task.category).filter(Boolean)
    ),
  ];

  if (loading) {
    return (
      <div className="lp-page">
        <p>Loading your learning progress...</p>
      </div>
    );
  }

  return (
    <div className="lp-page">

      {/* HEADER */}
      <div className="lp-header">
        <div>
          <h1>Learning Progress</h1>
          <p>
            Build your skills, track your learning and
            achieve your career goals.
          </p>
        </div>

        <button
          className="lp-primary-btn"
          onClick={openAddForm}
        >
          + Add Learning Task
        </button>
      </div>

      {error && (
        <div className="lp-error">
          {error}
        </div>
      )}

      {saving && (
        <p className="lp-saving-message">
          Saving your progress...
        </p>
      )}

      {/* ROADMAP SELECTOR */}
      <section className="lp-roadmap-picker">
        <h2>Explore Learning Roadmaps</h2>

        <select
          className="lp-roadmap-select"
          value={selectedRoadmap}
          onChange={handleRoadmapSelect}
        >
          <option value="">Select a learning roadmap</option>

          {learningRoadmaps.map((roadmap) => (
            <option
              key={roadmap.id}
              value={roadmap.id}
            >
              {roadmap.title}
            </option>
          ))}
        </select>

        {roadmapPreview && (
          <div className="lp-roadmap-preview">
            <div className="lp-roadmap-preview-header">
              <h3>{roadmapPreview.title}</h3>

              <span className="lp-roadmap-category">
                {roadmapPreview.category}
              </span>
            </div>

            <p className="lp-roadmap-description">
              {roadmapPreview.description}
            </p>

            <p className="lp-roadmap-topic-count">
              {roadmapPreview.topics.length} learning topics
            </p>

            <div className="lp-roadmap-topics">
              {roadmapPreview.topics.map(
                (topic, index) => (
                  <details
                    className="lp-roadmap-topic"
                    key={index}
                  >
                    <summary>
                      <span className="lp-topic-title">
                        <span className="lp-topic-number">
                          {index + 1}.
                        </span>

                        {topic.title}
                      </span>

                      <span className="lp-topic-hours">
                        {topic.hours || 0} hrs
                      </span>
                    </summary>

                    <ul className="lp-subtopic-list">
                      {(topic.subtopics || []).map(
                        (subtopic, subIndex) => (
                          <li
                            key={subIndex}
                            className="lp-preview-subtopic"
                          >
                            <span className="lp-subtopic-dot">
                              •
                            </span>

                            {typeof subtopic === "string"
                              ? subtopic
                              : subtopic.title}
                          </li>
                        )
                      )}
                    </ul>
                  </details>
                )
              )}
            </div>

            <button
              className="lp-primary-btn lp-import-roadmap-btn"
              onClick={importRoadmap}
              disabled={saving}
            >
              Add Roadmap to My Learning
            </button>

            <p className="lp-roadmap-preview-note">
              Import this roadmap to start tracking
              your individual topics and subtopics.
            </p>
          </div>
        )}
      </section>

      {/* PROGRESS OVERVIEW */}
      <section className="lp-overview">
        <h2>Overall Learning Progress</h2>

        <div className="lp-progress-bar-container">
          <div className="lp-progress-info">
            <span>Completion</span>

            <strong>
              {progressStats.percentage}%
            </strong>
          </div>

          <div className="lp-progress-bar">
            <div
              className="lp-progress-fill"
              style={{
                width: `${progressStats.percentage}%`,
              }}
            />
          </div>

          <p>
            {progressStats.completedUnits} of{" "}
            {progressStats.totalUnits} learning units
            completed
          </p>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="lp-stats">
        <div className="lp-stat-card">
          <h3>{progressStats.totalTasks}</h3>
          <p>Total Topics</p>
        </div>

        <div className="lp-stat-card">
          <h3>{progressStats.completedTasks}</h3>
          <p>Completed</p>
        </div>

        <div className="lp-stat-card">
          <h3>{progressStats.inProgressTasks}</h3>
          <p>In Progress</p>
        </div>

        <div className="lp-stat-card">
          <h3>{progressStats.pendingTasks}</h3>
          <p>Pending</p>
        </div>
        <div className="lp-stat-card">
          <h3>{formatTime(totalStudySeconds)}</h3>
          <p>Total Study Time</p>
        </div>
      </section>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <section className="lp-form-card">
          <h2>
            {editingTask
              ? "Edit Learning Task"
              : "Add Learning Task"}
          </h2>

          <form onSubmit={handleFormSubmit}>
            <input
              type="text"
              name="title"
              placeholder="Task title"
              value={formData.title}
              onChange={handleFormChange}
              required
            />

            <input
              type="text"
              name="category"
              placeholder="Category"
              value={formData.category}
              onChange={handleFormChange}
            />

            <input
              type="number"
              name="estimatedHours"
              placeholder="Estimated hours"
              min="0"
              value={formData.estimatedHours}
              onChange={handleFormChange}
            />

            <textarea
              name="description"
              placeholder="Task description"
              value={formData.description}
              onChange={handleFormChange}
            />

            <button
              type="submit"
              disabled={saving}
            >
              {editingTask ? "Update Task" : "Save Task"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </form>
        </section>
      )}

      {/* TASK FILTERS */}
      <section className="lp-filters">
        <input
          type="text"
          placeholder="Search learning topics..."
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
        />

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value)
          }
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(event) =>
            setSortOrder(event.target.value)
          }
        >
          <option value="default">Default Order</option>
          <option value="az">Name: A to Z</option>
          <option value="za">Name: Z to A</option>
          <option value="hours">Estimated Hours</option>
        </select>
      </section>

      <p className="lp-filter-result">
        Showing {filteredTasks.length} of {tasks.length} topics
      </p>

      {/* TASK LIST */}
      <section className="lp-task-list">
        <h2>My Learning Tasks</h2>

        {filteredTasks.length === 0 ? (
          <div className="lp-no-results">
            <h3>No learning tasks found</h3>
            <p>
              Import a roadmap or add a learning task
              to get started.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const subtopics = task.subtopics || [];

            const completedSubtopics =
              subtopics.filter(
                (subtopic) =>
                  subtopic.status === "completed"
              ).length;

            const subtopicPercentage =
              subtopics.length > 0
                ? Math.round(
                    (completedSubtopics /
                      subtopics.length) *
                      100
                  )
                : task.status === "completed"
                ? 100
                : 0;

            return (
              <article
                className="lp-task-card"
                key={task._id}
              >
                <div className="lp-task-header">
                  <div>
                    <h3>{task.title}</h3>

                    <p>{task.category}</p>

                    {task.description && (
                      <p>{task.description}</p>
                    )}
                  </div>

                  <span className={`lp-status-badge ${task.status}`}>
                    {task.status}
                  </span>
                </div>

                <div className="lp-task-meta">
                  <span>
                    Estimated time:{" "}
                    {task.estimatedHours || 0} hours
                  </span>

                  {subtopics.length > 0 && (
                    <span>
                      {completedSubtopics}/
                      {subtopics.length} subtopics completed
                    </span>
                  )}
                </div>

                {subtopics.length > 0 && (
                  <>
                    <div className="lp-progress-bar">
                      <div
                        className="lp-progress-fill"
                        style={{
                          width: `${subtopicPercentage}%`,
                        }}
                      />
                    </div>

                    <details className="lp-saved-subtopics">
                      <summary>
                        View and track subtopics (
                        {completedSubtopics}/
                        {subtopics.length})
                      </summary>

                      <ul>
                        {subtopics.map((subtopic) => (
                          <li key={subtopic._id}>
                            <div className="lp-subtopic-row">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={
                                    subtopic.status === "completed"
                                  }
                                  onChange={() =>
                                    handleSubtopicToggle(
                                      task._id,
                                      subtopic._id,
                                      subtopic.status
                                    )
                                  }
                                />

                                <span
                                  className={
                                    subtopic.status === "completed"
                                      ? "lp-subtopic-completed"
                                      : ""
                                  }
                                >
                                  {subtopic.title}
                                </span>
                              </label>

                              <div className="lp-timer-controls">
                                <span className="lp-timer-display">
                                  {formatTime(
                                    (subtopic.totalSeconds || 0) +
                                      (activeTimer?.taskId === task._id &&
                                      activeTimer?.subtopicId === subtopic._id
                                        ? activeTimer.seconds
                                        : 0)
                                  )}
                                </span>

                                {activeTimer?.taskId === task._id &&
                                activeTimer?.subtopicId === subtopic._id ? (
                                  <button
                                    type="button"
                                    className="lp-timer-btn pause"
                                    onClick={handlePauseTimer}
                                  >
                                    Pause
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="lp-timer-btn start"
                                    onClick={() =>
                                      handleStartTimer(task._id, subtopic)
                                    }
                                    disabled={Boolean(activeTimer) || saving}
                                  >
                                    Start
                                  </button>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </>
                )}

                <div className="lp-task-actions">
                  <select
                    className="lp-status-select"
                    value={task.status}
                    onChange={(event) =>
                      handleTaskStatusChange(
                        task._id,
                        event.target.value
                      )
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">
                      In Progress
                    </option>
                    <option value="completed">Completed</option>
                  </select>

                  <button
                    className="lp-action-btn"
                    onClick={() => openEditForm(task)}
                  >
                    Edit
                  </button>

                  <button
                    className="lp-action-btn"
                    onClick={() =>
                      handleDeleteTask(task._id)
                    }
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}

export default LearningProgressTracker;