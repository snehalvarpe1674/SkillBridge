
import { useEffect, useState } from "react";
import axios from "axios";
import "./Careers.css";

const API_URL = "http://127.0.0.1:5000/api/careers";

function Careers({ onExploreCareer }) {
  const [careers, setCareers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get career data from Flask backend
  useEffect(() => {
    const fetchCareers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(API_URL);
        setCareers(response.data.careers || []);
      } catch (err) {
        console.error("Error fetching careers:", err);
        setError(
          "Unable to load careers. Please check whether the Flask backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCareers();
  }, []);

  const categories = [
    "All",
    "Software Development",
    "Web Development",
    "Data & Analytics",
    "Artificial Intelligence"
  ];

  // Search and category filtering
  const filteredCareers = careers.filter((career) => {
    const matchesSearch =
      career.name.toLowerCase().includes(search.toLowerCase()) ||
      (career.skills || []).some((skill) =>
        skill.toLowerCase().includes(search.toLowerCase())
      );

    const matchesCategory =
      selectedCategory === "All" ||
      career.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="careers-page">

      <div className="careers-heading">
        <p className="eyebrow">CAREER EXPLORER</p>
        <h1>Explore Career Paths</h1>
        <p>
          Discover different career opportunities and the skills
          required to achieve your career goals.
        </p>
      </div>

      <div className="careers-search">
        <input
          type="text"
          placeholder="Search careers or skills..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="career-filters">
        {categories.map((category) => (
          <button
            key={category}
            className={
              selectedCategory === category ? "active" : ""
            }
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading && (
        <div className="career-message">
          Loading career information...
        </div>
      )}

      {error && (
        <div className="career-error">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="career-results">
            <p>
              Showing <strong>{filteredCareers.length}</strong> career paths
            </p>
            <span>Data received from Flask API</span>
          </div>

          {filteredCareers.length > 0 ? (
            <div className="careers-grid">
              {filteredCareers.map((career) => (
                <div className="career-card" key={career.id}>
                  <div className="career-card-top">
                    <span className="role-category">
                      {career.category}
                    </span>
                    <span className="career-level">
                      {career.level}
                    </span>
                  </div>

                  <h2>{career.name}</h2>

                  <p className="career-description">
                    {career.description}
                  </p>

                  <h4>Required Skills</h4>

                  <div className="skill-tags">
                    {(career.skills || []).map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>

                  <button
                    className="card-btn"
                    onClick={() => onExploreCareer(career)}
                  >
                    Explore role →
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No careers found. Try another search.
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Careers;
