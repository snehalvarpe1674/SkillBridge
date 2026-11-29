
import { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

const API_URL = "http://127.0.0.1:5000/api/profile";

const emptyProfile = {
  full_name: "",
  email: "",
  education: "",
  specialization: "",
  graduation_year: "",
  career_goal: ""
};

function Profile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL);

      setProfile({
        ...emptyProfile,
        ...response.data.profile
      });

      setSkills(response.data.skills || []);
    } catch (err) {
      console.error("Profile loading error:", err);
      setError("Could not load your profile. Please check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      await axios.put(API_URL, {
        profile_id: 1,
        ...profile
      });

      setMessage("Your profile has been saved successfully!");
      setEditing(false);
    } catch (err) {
      console.error("Profile saving error:", err);
      setError(
        err.response?.data?.error ||
        "Could not save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">Loading your profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <p className="profile-eyebrow">YOUR PERSONAL SPACE</p>
          <h1>My Profile</h1>
          <p>Manage your details and keep your career journey up to date.</p>
        </div>

        {!editing && (
          <button
            className="profile-edit-btn"
            onClick={() => {
              setMessage("");
              setError("");
              setEditing(true);
            }}
          >
            ✎ Edit Profile
          </button>
        )}
      </div>

      {message && <div className="profile-success">{message}</div>}
      {error && <div className="profile-error">{error}</div>}

      <div className="profile-layout">
        <div className="profile-main-card">
          <div className="profile-card-heading">
            <div className="profile-large-avatar">
              {profile.full_name
                ? profile.full_name.charAt(0).toUpperCase()
                : "S"}
            </div>

            <div>
              <h2>{profile.full_name || "Your Name"}</h2>
              <p>{profile.career_goal || "Set your career goal"}</p>
            </div>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-section-title">
            <div>
              <span className="profile-section-icon">♙</span>
              <h3>Personal Information</h3>
            </div>
            <span className="profile-section-caption">
              Your basic details
            </span>
          </div>

          <form onSubmit={handleSave}>
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  name="full_name"
                  value={profile.full_name || ""}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  disabled={!editing}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={profile.email || ""}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  disabled={!editing}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="education">Education</label>
                <input
                  id="education"
                  name="education"
                  value={profile.education || ""}
                  onChange={handleChange}
                  placeholder="e.g. B.Tech"
                  disabled={!editing}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="specialization">Specialization</label>
                <input
                  id="specialization"
                  name="specialization"
                  value={profile.specialization || ""}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science - AI & ML"
                  disabled={!editing}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="graduation_year">Graduation Year</label>
                <input
                  id="graduation_year"
                  name="graduation_year"
                  value={profile.graduation_year || ""}
                  onChange={handleChange}
                  placeholder="e.g. 2026"
                  disabled={!editing}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="career_goal">Career Goal</label>
                <input
                  id="career_goal"
                  name="career_goal"
                  value={profile.career_goal || ""}
                  onChange={handleChange}
                  placeholder="e.g. AI Engineer"
                  disabled={!editing}
                />
              </div>
            </div>

            {editing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={() => {
                    setEditing(false);
                    loadProfile();
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="profile-side-card">
          <div className="profile-section-title">
            <div>
              <span className="profile-section-icon">✧</span>
              <h3>My Skills</h3>
            </div>
          </div>

          <div className="profile-skill-count">
            <strong>{skills.length}</strong>
            <span>Skills added to your profile</span>
          </div>

          {skills.length > 0 ? (
            <div className="profile-skill-list">
              {skills.map((skill) => (
                <span className="profile-skill-tag" key={skill.id}>
                  ✓ {skill.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="profile-no-skills">
              You haven't added any skills yet. Visit My Skills to get started.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
