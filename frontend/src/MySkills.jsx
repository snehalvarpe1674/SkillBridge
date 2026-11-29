
import { useEffect, useState } from "react";
import axios from "axios";
import "./MySkills.css";

const API_URL = "http://127.0.0.1:5000/api";

function MySkills() {
  const [allSkills, setAllSkills] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const loadSkills = async () => {
    try {
      const [allResponse, myResponse] = await Promise.all([
        axios.get(`${API_URL}/skills`),
        axios.get(`${API_URL}/my-skills`)
      ]);

      setAllSkills(allResponse.data.skills);
      setMySkills(myResponse.data.my_skills);
    } catch (error) {
      setMessage("Unable to load skills. Please check your backend.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const addSkill = async (skillId) => {
    setUpdatingId(skillId);
    setMessage("");

    try {
      await axios.post(`${API_URL}/my-skills`, {
        skill_id: skillId
      });

      await loadSkills();

      setMessage("Skill added successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Unable to add skill."
      );
      setMessageType("error");
    } finally {
      setUpdatingId(null);
    }
  };

  const removeSkill = async (skillId) => {
    setUpdatingId(skillId);
    setMessage("");

    try {
      await axios.delete(`${API_URL}/my-skills/${skillId}`);

      await loadSkills();

      setMessage("Skill removed successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage("Unable to remove skill.");
      setMessageType("error");
    } finally {
      setUpdatingId(null);
    }
  };

  const selectedIds = mySkills.map((skill) => skill.id);

  const filteredSkills = allSkills.filter((skill) =>
    skill.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="my-skills-page">
        <div className="skills-loading">Loading your skills...</div>
      </div>
    );
  }

  return (
    <div className="my-skills-page">

      {/* Page heading */}
      <div className="skills-page-heading">
        <div>
          <p className="skills-eyebrow">YOUR SKILLS</p>
          <h1>My Skills</h1>
          <p className="skills-description">
            Track the skills you already know and build
            your professional skill profile.
          </p>
        </div>

        <div className="skills-heading-icon">
          ✦
        </div>
      </div>

      {/* Success and error messages */}
      {message && (
        <div className={`skills-message ${messageType}`}>
          <span>{messageType === "success" ? "✓" : "!"}</span>
          {message}
        </div>
      )}

      {/* Overview cards */}
      <div className="skills-stats-grid">

        <div className="skills-stat-card">
          <div className="skills-stat-icon purple-icon">◇</div>
          <div>
            <p>Skills Selected</p>
            <h2>{mySkills.length}</h2>
            <small>Skills you already know</small>
          </div>
        </div>

        <div className="skills-stat-card">
          <div className="skills-stat-icon blue-icon">✧</div>
          <div>
            <p>Available Skills</p>
            <h2>{allSkills.length}</h2>
            <small>Explore your abilities</small>
          </div>
        </div>

        <div className="skills-stat-card">
          <div className="skills-stat-icon green-icon">✓</div>
          <div>
            <p>Skills Remaining</p>
            <h2>{allSkills.length - mySkills.length}</h2>
            <small>Not selected yet</small>
          </div>
        </div>

      </div>

      {/* Selected skills */}
      <section className="skills-section">

        <div className="skills-section-heading">
          <div>
            <p className="skills-eyebrow">YOUR PROFILE</p>
            <h2>Skills I Know</h2>
            <p>These skills are part of your professional profile.</p>
          </div>

          <span className="skills-count">
            {mySkills.length} Selected
          </span>
        </div>

        {mySkills.length === 0 ? (
          <div className="skills-empty">
            <div className="empty-skill-icon">◇</div>
            <h3>No skills added yet</h3>
            <p>
              Start building your profile by adding
              the skills you already know.
            </p>
          </div>
        ) : (
          <div className="selected-skills-grid">
            {mySkills.map((skill) => (
              <div className="selected-skill-card" key={skill.id}>
                <div className="skill-card-symbol">✓</div>

                <div className="selected-skill-name">
                  <strong>{skill.name}</strong>
                  <small>Added to your profile</small>
                </div>

                <button
                  className="remove-skill-btn"
                  onClick={() => removeSkill(skill.id)}
                  disabled={updatingId === skill.id}
                >
                  {updatingId === skill.id ? "..." : "Remove"}
                </button>
              </div>
            ))}
          </div>
        )}

      </section>

      {/* Available skills */}
      <section className="skills-section available-section">

        <div className="skills-section-heading">
          <div>
            <p className="skills-eyebrow">GROW YOUR PROFILE</p>
            <h2>Explore Available Skills</h2>
            <p>Select the skills you already know.</p>
          </div>

          <span className="skills-count">
            {filteredSkills.length} Skills
          </span>
        </div>

        {/* Search */}
        <div className="skills-search-box">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search for a skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Skill cards */}
        {filteredSkills.length === 0 ? (
          <div className="skills-empty search-empty">
            <h3>No skills found</h3>
            <p>Try searching with another skill name.</p>
          </div>
        ) : (
          <div className="available-skills-grid">
            {filteredSkills.map((skill) => {
              const isSelected = selectedIds.includes(skill.id);

              return (
                <div className="available-skill-card" key={skill.id}>

                  <div className="available-skill-symbol">
                    {skill.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="available-skill-info">
                    <strong>{skill.name}</strong>
                    <small>
                      {isSelected ? "Already in your profile" : "Available skill"}
                    </small>
                  </div>

                  <button
                    className={`add-skill-btn ${isSelected ? "added" : ""}`}
                    onClick={() =>
                      isSelected
                        ? removeSkill(skill.id)
                        : addSkill(skill.id)
                    }
                    disabled={updatingId === skill.id}
                  >
                    {updatingId === skill.id
                      ? "..."
                      : isSelected
                        ? "✓ Added"
                        : "+ Add"}
                  </button>

                </div>
              );
            })}
          </div>
        )}

      </section>

      <div className="skills-bottom-note">
        <span>✦</span>
        Every skill you add brings you one step closer to your career goals.
      </div>

    </div>
  );
}

export default MySkills;
