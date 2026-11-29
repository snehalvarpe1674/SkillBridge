
import { useState, useEffect } from "react";
import "./App.css";
import Careers from "./Careers";
import MySkills from "./MySkills";
import LearningRoadmap from "./LearningRoadmap";
import Profile from "./Profile";

const API = "http://127.0.0.1:5000";

function App() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [selectedCareerId, setSelectedCareerId] = useState("");

  // Dashboard statistics
  const [stats, setStats] = useState({
    total_careers: 0,
    total_skills: 0,
    my_skills: 0,
    total_topics: 0,
    completed_topics: 0,
    remaining_topics: 0,
    learning_progress: 0
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Career-wise progress
  const [careerProgress, setCareerProgress] = useState([]);
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState("");

  // Careers
  const [careers, setCareers] = useState([]);
  const [careersLoading, setCareersLoading] = useState(true);

  // Fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      setStatsError("");

      const response = await fetch(
        `${API}/api/dashboard-stats?profile_id=1`
      );

      if (!response.ok) {
        throw new Error("Could not load dashboard statistics.");
      }

      const data = await response.json();
      setStats(data);

    } catch (error) {
      console.error("Dashboard statistics error:", error);
      setStatsError("Unable to load statistics. Please check the backend.");

    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch career-wise learning progress
  const fetchCareerProgress = async () => {
    try {
      setProgressError("");

      const response = await fetch(
        `${API}/api/career-progress?profile_id=1`
      );

      if (!response.ok) {
        throw new Error("Could not load career progress.");
      }

      const data = await response.json();
      setCareerProgress(data.career_progress || []);

    } catch (error) {
      console.error("Career progress error:", error);
      setProgressError(
        "Unable to load career-wise progress. Please check the backend."
      );

    } finally {
      setProgressLoading(false);
    }
  };

  // Fetch all careers
  const fetchCareers = async () => {
    try {
      const response = await fetch(`${API}/api/careers`);

      if (!response.ok) {
        throw new Error("Could not load careers.");
      }

      const data = await response.json();
      setCareers(data.careers || []);

    } catch (error) {
      console.error("Career loading error:", error);

    } finally {
      setCareersLoading(false);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  // Refresh dashboard information whenever Overview opens
  useEffect(() => {
    if (activeTab === "Overview") {
      fetchDashboardStats();
      fetchCareerProgress();
    }
  }, [activeTab]);

  // Open selected career roadmap
  const openCareerRoadmap = (career) => {
    setSelectedCareerId(String(career.id));
    setActiveTab("Learning Roadmap");
  };

  // Career card colors
  const getCareerColor = (category) => {
    const colors = {
      "Software Development": "purple",
      "Web Development": "blue",
      "Data & Analytics": "green",
      "Artificial Intelligence": "orange"
    };

    return colors[category] || "purple";
  };

  const navItems = [
    { name: "Overview", icon: "◫" },
    { name: "Explore Careers", icon: "⌕" },
    { name: "My Skills", icon: "◇" },
    { name: "Learning Roadmap", icon: "☷" }
  ];

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">S</div>
          <span>SkillBridge</span>
        </div>

        <p className="nav-label">WORKSPACE</p>

        {navItems.map((item) => (
          <button
            key={item.name}
            className={`nav-item ${
              activeTab === item.name ? "active" : ""
            }`}
            onClick={() => setActiveTab(item.name)}
          >
            <span>{item.icon}</span>
            {item.name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <button
            className={`profile profile-button ${
              activeTab === "My Profile" ? "active" : ""
            }`}
            onClick={() => setActiveTab("My Profile")}
            style={{
              width: "100%",
              border: "none",
              cursor: "pointer",
              textAlign: "left",
              font: "inherit"
            }}
          >
            <div className="avatar">S</div>

            <div>
              <strong>My Profile</strong>
              <small>Career Explorer</small>
            </div>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{activeTab}</strong>
          </div>

          <div className="top-right">
            <span className="status-dot"></span>
            <span>Career journey starts here</span>
          </div>
        </header>

        <section className="content">

          {activeTab === "Explore Careers" ? (

            <Careers onExploreCareer={openCareerRoadmap} />

          ) : activeTab === "My Skills" ? (

            <MySkills />

          ) : activeTab === "Learning Roadmap" ? (

            <LearningRoadmap
              selectedCareerId={selectedCareerId}
            />

          ) : activeTab === "My Profile" ? (

            <Profile />

          ) : activeTab === "Overview" ? (

            <>

              {/* WELCOME SECTION */}
              <div className="welcome">

                <div>
                  <p className="eyebrow">
                    YOUR CAREER, YOUR JOURNEY
                  </p>

                  <h1>
                    Build skills. <span>Bridge gaps.</span>
                    <br />
                    Reach your goals.
                  </h1>

                  <p className="welcome-text">
                    Discover the skills you need, create your learning roadmap,
                    and move closer to your dream career.
                  </p>

                  <button
                    className="primary-btn"
                    onClick={() => setActiveTab("Explore Careers")}
                  >
                    Explore career paths <span>→</span>
                  </button>
                </div>

                <div className="hero-art">
                  <div className="hero-circle">
                    <div className="hero-symbol">✦</div>
                    <div className="floating-card card-one">✓ Skills</div>
                    <div className="floating-card card-two">↗ Growth</div>
                    <div className="floating-card card-three">◎ Goals</div>
                  </div>
                </div>

              </div>

              {/* DASHBOARD STATISTICS */}
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR OVERVIEW</p>
                  <h2>Career dashboard</h2>
                </div>

                <span className="date-label">
                  Your learning workspace
                </span>
              </div>

              <div className="stats-grid">

                <div className="stat-card">
                  <div className="stat-icon purple-bg">◇</div>
                  <p>Career paths</p>
                  <h2>
                    {statsLoading ? "..." : stats.total_careers}
                  </h2>
                  <small>Available to explore</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue-bg">✧</div>
                  <p>Available skills</p>
                  <h2>
                    {statsLoading ? "..." : stats.total_skills}
                  </h2>
                  <small>Skills across career paths</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green-bg">✓</div>
                  <p>My skills</p>
                  <h2>
                    {statsLoading ? "..." : stats.my_skills}
                  </h2>
                  <small>Skills added to your profile</small>
                </div>

              </div>

              {/* OVERALL LEARNING PROGRESS */}
              <div className="section-heading career-heading">
                <div>
                  <p className="eyebrow">YOUR LEARNING JOURNEY</p>
                  <h2>Learning progress</h2>

                  <p className="subheading">
                    Track your completed learning topics.
                  </p>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setActiveTab("Learning Roadmap")}
                >
                  Open roadmap →
                </button>
              </div>

              <div className="learning-progress-card">

                <div className="progress-top">
                  <div>
                    <h3>Overall learning progress</h3>

                    <p>
                      Keep learning and move closer to your career goal.
                    </p>
                  </div>

                  <div className="progress-percentage">
                    {statsLoading
                      ? "..."
                      : `${stats.learning_progress || 0}%`}
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(stats.learning_progress) || 0)
                      )}%`
                    }}
                  ></div>
                </div>

                <div className="progress-details">

                  <div>
                    <span className="progress-dot completed-dot"></span>
                    <span>Completed topics</span>
                    <strong>
                      {statsLoading ? "..." : stats.completed_topics}
                    </strong>
                  </div>

                  <div>
                    <span className="progress-dot remaining-dot"></span>
                    <span>Remaining topics</span>
                    <strong>
                      {statsLoading ? "..." : stats.remaining_topics}
                    </strong>
                  </div>

                  <div>
                    <span className="progress-dot total-dot"></span>
                    <span>Total topics</span>
                    <strong>
                      {statsLoading ? "..." : stats.total_topics}
                    </strong>
                  </div>

                </div>
              </div>

              {/* CAREER-WISE LEARNING PROGRESS */}
              <div className="section-heading career-heading">
                <div>
                  <p className="eyebrow">TRACK YOUR GROWTH</p>
                  <h2>Career-wise learning progress</h2>

                  <p className="subheading">
                    See how much you have completed in each career path.
                  </p>
                </div>
              </div>

              {progressLoading ? (

                <p>Loading career-wise progress...</p>

              ) : progressError ? (

                <div className="stats-error">
                  <p>{progressError}</p>

                  <button
                    className="text-btn"
                    onClick={() => {
                      setProgressLoading(true);
                      fetchCareerProgress();
                    }}
                  >
                    Try again
                  </button>
                </div>

              ) : (

                <div className="career-progress-grid">

                  {careerProgress.map((career) => {

                    const percentage = Math.min(
                      100,
                      Math.max(
                        0,
                        Number(career.learning_progress) || 0
                      )
                    );

                    return (
                      <div
                        className="career-progress-card"
                        key={career.career_id}
                      >

                        <div className="career-progress-header">

                          <div>
                            <p className="role-category">
                              {career.category}
                            </p>

                            <h3>{career.career_name}</h3>
                          </div>

                          <div
                            className={`role-icon ${getCareerColor(
                              career.category
                            )}`}
                          >
                            ✦
                          </div>

                        </div>

                        <div className="career-progress-percentage">
                          {percentage}%
                        </div>

                        <div className="career-progress-track">
                          <div
                            className="career-progress-fill"
                            style={{
                              width: `${percentage}%`
                            }}
                          ></div>
                        </div>

                        <div className="career-progress-details">

                          <div>
                            <span>Completed</span>
                            <strong>{career.completed_topics}</strong>
                          </div>

                          <div>
                            <span>Remaining</span>
                            <strong>{career.remaining_topics}</strong>
                          </div>

                          <div>
                            <span>Total topics</span>
                            <strong>{career.total_topics}</strong>
                          </div>

                        </div>

                        <button
                          className="card-btn"
                          onClick={() => {
                            setSelectedCareerId(
                              String(career.career_id)
                            );
                            setActiveTab("Learning Roadmap");
                          }}
                        >
                          Continue learning <span>→</span>
                        </button>

                      </div>
                    );
                  })}

                </div>

              )}

              {/* DASHBOARD STATISTICS ERROR */}
              {statsError && (
                <div className="stats-error">
                  <p>{statsError}</p>

                  <button
                    className="text-btn"
                    onClick={() => {
                      setStatsLoading(true);
                      fetchDashboardStats();
                    }}
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* EXPLORE CAREER PATHS */}
              <div className="section-heading career-heading">

                <div>
                  <p className="eyebrow">FIND YOUR DIRECTION</p>
                  <h2>Explore career paths</h2>

                  <p className="subheading">
                    Choose a role to discover its required skills.
                  </p>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setActiveTab("Explore Careers")}
                >
                  View all →
                </button>

              </div>

              {careersLoading ? (

                <p>Loading career paths...</p>

              ) : (

                <div className="career-grid">

                  {careers.map((career) => (

                    <div className="career-card" key={career.id}>

                      <div
                        className={`role-icon ${getCareerColor(
                          career.category
                        )}`}
                      >
                        ✦
                      </div>

                      <p className="role-category">
                        {career.category}
                      </p>

                      <h3>{career.name}</h3>

                      <div className="skill-tags">
                        {(career.skills || []).map((skill) => (
                          <span key={skill}>{skill}</span>
                        ))}
                      </div>

                      <button
                        className="card-btn"
                        onClick={() => openCareerRoadmap(career)}
                      >
                        Explore role <span>→</span>
                      </button>

                    </div>

                  ))}

                </div>

              )}

            </>

          ) : (

            <div className="empty-state">
              <p className="eyebrow">COMING NEXT</p>
              <h2>{activeTab}</h2>

              <p>
                We'll build this feature in the next development phase.
              </p>

              <button
                className="primary-btn"
                onClick={() => setActiveTab("Overview")}
              >
                Back to Overview
              </button>
            </div>

          )}

          <footer>
            <span>SkillBridge © 2026</span>
            <span>Small steps. Strong careers.</span>
          </footer>

        </section>
      </main>
    </div>
  );
}

export default App;
