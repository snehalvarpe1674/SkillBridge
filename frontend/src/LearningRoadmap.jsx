
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./LearningRoadmap.css";

const API = "http://127.0.0.1:5000";
const PROFILE_ID = 1;

function LearningRoadmap({ selectedCareerId }) {
  const [careers, setCareers] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [learningModules, setLearningModules] = useState([]);
  const [completedTopics, setCompletedTopics] = useState({});

  const [selectedCareer, setSelectedCareer] = useState(
    selectedCareerId ? String(selectedCareerId) : ""
  );

  const [loading, setLoading] = useState(true);
  const [learningLoading, setLearningLoading] = useState(false);
  const [error, setError] = useState("");
  const [addingSkill, setAddingSkill] = useState(null);
  const [savingTopic, setSavingTopic] = useState(null);

  // Update career when App.jsx sends a new career ID.
  useEffect(() => {
    if (selectedCareerId) {
      setSelectedCareer(String(selectedCareerId));
    }
  }, [selectedCareerId]);

  // Load careers and user's selected skills.
  useEffect(() => {
    loadRoadmapData();
  }, []);

  const loadRoadmapData = async () => {
    try {
      setError("");

      const [careerResponse, skillResponse] = await Promise.all([
        axios.get(`${API}/api/careers`),
        axios.get(`${API}/api/my-skills`, {
          params: { profile_id: PROFILE_ID }
        })
      ]);

      const careerList = careerResponse.data.careers || [];

      setCareers(careerList);
      setMySkills(skillResponse.data.my_skills || []);

      setSelectedCareer((current) => {
        if (current) return current;

        if (selectedCareerId) {
          return String(selectedCareerId);
        }

        return careerList.length
          ? String(careerList[0].id)
          : "";
      });
    } catch (err) {
      console.error("Roadmap loading error:", err);
      setError("Unable to load roadmap. Please check the backend.");
    } finally {
      setLoading(false);
    }
  };

  // Find currently selected career.
  const currentCareer = careers.find(
    (career) => String(career.id) === String(selectedCareer)
  );

  // Load modules, topics, resources and progress from MySQL.
  useEffect(() => {
    if (!selectedCareer) {
      setLearningModules([]);
      setCompletedTopics({});
      return;
    }

    loadLearningData(selectedCareer);
  }, [selectedCareer]);

  const loadLearningData = async (careerId) => {
    try {
      setLearningLoading(true);
      setError("");

      const [learningResponse, progressResponse] = await Promise.all([
        axios.get(`${API}/api/careers/${careerId}/learning`),
        axios.get(`${API}/api/learning-progress`, {
          params: {
            profile_id: PROFILE_ID,
            career_id: careerId
          }
        })
      ]);

      const modules = learningResponse.data.modules || [];
      const progress = progressResponse.data.progress || [];

      setLearningModules(modules);

      const progressMap = {};

      progress.forEach((item) => {
        progressMap[item.topic_id] = Boolean(item.is_completed);
      });

      setCompletedTopics(progressMap);
    } catch (err) {
      console.error("Learning data error:", err);

      setLearningModules([]);
      setCompletedTopics({});

      setError(
        "Unable to load learning modules. Please check your learning API."
      );
    } finally {
      setLearningLoading(false);
    }
  };

  // Get user's skill names.
  const knownSkillNames = useMemo(
    () =>
      mySkills.map((skill) =>
        String(skill.name || skill.skill_name || "").toLowerCase()
      ),
    [mySkills]
  );

  // Required skills for the selected career.
  const requiredSkills = currentCareer?.skills || [];

  const completedSkills = requiredSkills.filter((skill) =>
    knownSkillNames.includes(String(skill).toLowerCase())
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !knownSkillNames.includes(String(skill).toLowerCase())
  );

  const progress = requiredSkills.length
    ? Math.round(
        (completedSkills.length / requiredSkills.length) * 100
      )
    : 0;

  // Calculate total topics.
  const totalTopics = learningModules.reduce(
    (total, module) => total + module.topics.length,
    0
  );

  // Calculate completed topics.
  const completedTopicCount = learningModules.reduce(
    (total, module) =>
      total +
      module.topics.filter(
        (topic) => completedTopics[topic.topic_id]
      ).length,
    0
  );

  const topicProgress = totalTopics
    ? Math.round((completedTopicCount / totalTopics) * 100)
    : 0;

  // Save checkbox changes directly to MySQL.
  const toggleTopic = async (topicId) => {
    const newStatus = !completedTopics[topicId];

    try {
      setSavingTopic(topicId);
      setError("");

      await axios.post(`${API}/api/learning-progress`, {
        profile_id: PROFILE_ID,
        topic_id: topicId,
        is_completed: newStatus
      });

      setCompletedTopics((previous) => ({
        ...previous,
        [topicId]: newStatus
      }));
    } catch (err) {
      console.error("Topic progress error:", err);

      setError(
        "Could not save topic progress. Please try again."
      );
    } finally {
      setSavingTopic(null);
    }
  };

  // Add a required skill to My Skills.
  const addSkill = async (skillName) => {
    try {
      setAddingSkill(skillName);
      setError("");

      const response = await axios.get(`${API}/api/skills`);

      const allSkills = response.data.skills || [];

      const matchingSkill = allSkills.find(
        (skill) =>
          skill.name.toLowerCase() === skillName.toLowerCase()
      );

      if (!matchingSkill) {
        setError(
          `The skill "${skillName}" was not found in the database.`
        );
        return;
      }

      await axios.post(`${API}/api/my-skills`, {
        profile_id: PROFILE_ID,
        skill_id: matchingSkill.id
      });

      await loadRoadmapData();
    } catch (err) {
      console.error("Add skill error:", err);

      setError(
        err.response?.data?.error ||
        "Could not add this skill. Please try again."
      );
    } finally {
      setAddingSkill(null);
    }
  };

  if (loading) {
    return (
      <div className="roadmap-page">
        <p>Loading your learning roadmap...</p>
      </div>
    );
  }

  return (
    <div className="roadmap-page">

      {/* Page Header */}
      <div className="roadmap-header">
        <div>
          <p className="roadmap-breadcrumb">
            Workspace / Learning Roadmap
          </p>

          <h1>Learning Roadmap</h1>

          <p className="roadmap-subtitle">
            Learn step by step, practice your skills and track your progress.
          </p>
        </div>

        <div className="roadmap-header-icon">✦</div>
      </div>

      {error && (
        <div className="roadmap-error">
          {error}
        </div>
      )}

      {/* Career Selector */}
      <section className="roadmap-career-selector">
        <div>
          <span className="roadmap-label">
            YOUR CAREER GOAL
          </span>

          <h2>Choose your dream career</h2>

          <p>Select a career to view its learning path.</p>
        </div>

        <select
          value={selectedCareer}
          onChange={(event) => setSelectedCareer(event.target.value)}
        >
          {careers.map((career) => (
            <option key={career.id} value={String(career.id)}>
              {career.name}
            </option>
          ))}
        </select>
      </section>

      {currentCareer && (
        <>
          {/* Career Progress */}
          <section className="roadmap-progress-card">
            <div className="roadmap-progress-top">
              <div>
                <span className="roadmap-label">
                  YOUR CAREER PROGRESS
                </span>

                <h2>{currentCareer.name}</h2>

                <p>{currentCareer.description}</p>
              </div>

              <div className="roadmap-percentage">
                {progress}%
              </div>
            </div>

            <div className="roadmap-progress-track">
              <div
                className="roadmap-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="roadmap-progress-footer">
              <span>{completedSkills.length} skills completed</span>
              <span>{missingSkills.length} skills remaining</span>
            </div>
          </section>

          {/* Skill Statistics */}
          <div className="roadmap-stats">
            <div className="roadmap-stat">
              <span className="stat-icon purple">✦</span>

              <div>
                <strong>{requiredSkills.length}</strong>
                <span>Total required skills</span>
              </div>
            </div>

            <div className="roadmap-stat">
              <span className="stat-icon green">✓</span>

              <div>
                <strong>{completedSkills.length}</strong>
                <span>Skills you know</span>
              </div>
            </div>

            <div className="roadmap-stat">
              <span className="stat-icon orange">◎</span>

              <div>
                <strong>{missingSkills.length}</strong>
                <span>Skills to learn</span>
              </div>
            </div>
          </div>

          {/* Topic Progress */}
          <section className="roadmap-progress-card topic-progress-card">
            <div className="roadmap-progress-top">
              <div>
                <span className="roadmap-label">
                  YOUR STUDY PROGRESS
                </span>

                <h2>Learning modules completed</h2>

                <p>
                  Mark each topic as completed as you learn it.
                </p>
              </div>

              <div className="roadmap-percentage">
                {topicProgress}%
              </div>
            </div>

            <div className="roadmap-progress-track">
              <div
                className="roadmap-progress-fill"
                style={{ width: `${topicProgress}%` }}
              />
            </div>

            <div className="roadmap-progress-footer">
              <span>{completedTopicCount} topics completed</span>

              <span>
                {totalTopics - completedTopicCount} topics remaining
              </span>
            </div>
          </section>

          {/* Learning Modules */}
          <section className="roadmap-section modules-section">
            <div className="roadmap-section-heading">
              <div>
                <span className="roadmap-label">
                  STEP-BY-STEP LEARNING
                </span>

                <h2>Your learning modules</h2>

                <p>
                  Follow these modules in order. Study each topic and
                  complete the learning activities.
                </p>
              </div>
            </div>

            {learningLoading ? (
              <p>Loading learning modules...</p>
            ) : learningModules.length > 0 ? (
              <div className="learning-module-list">
                {learningModules.map((module, moduleIndex) => {
                  const moduleCompleted = module.topics.filter(
                    (topic) => completedTopics[topic.topic_id]
                  ).length;

                  const moduleProgress = module.topics.length
                    ? Math.round(
                        (moduleCompleted / module.topics.length) * 100
                      )
                    : 0;

                  return (
                    <details
                      className="learning-module"
                      key={module.module_id}
                      open={moduleIndex === 0}
                    >
                      <summary className="learning-module-summary">
                        <div className="module-number">
                          {moduleIndex + 1}
                        </div>

                        <div className="module-summary-info">
                          <h3>
                            {module.module_name}
                          </h3>

                          <p>{module.description}</p>

                          <span>
                            {moduleCompleted} of {module.topics.length} topics
                            completed
                          </span>
                        </div>

                        <div className="module-summary-progress">
                          <strong>{moduleProgress}%</strong>

                          <div className="module-mini-track">
                            <div
                              className="module-mini-fill"
                              style={{
                                width: `${moduleProgress}%`
                              }}
                            />
                          </div>
                        </div>

                        <span className="module-arrow">⌄</span>
                      </summary>

                      <div className="module-content">
                        <h4>Topics to learn</h4>

                        <div className="module-topic-list">
                          {module.topics.map((topic, topicIndex) => {
                            const isCompleted = Boolean(
                              completedTopics[topic.topic_id]
                            );

                            return (
                              <div key={topic.topic_id}>
                                <label
                                  className={`module-topic ${
                                    isCompleted ? "topic-done" : ""
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isCompleted}
                                    disabled={
                                      savingTopic === topic.topic_id
                                    }
                                    onChange={() =>
                                      toggleTopic(topic.topic_id)
                                    }
                                  />

                                  <span className="topic-number">
                                    {isCompleted
                                      ? "✓"
                                      : topicIndex + 1}
                                  </span>

                                  <span className="topic-title">
                                    {topic.topic_name}
                                  </span>

                                  <span className="topic-status">
                                    {savingTopic === topic.topic_id
                                      ? "Saving..."
                                      : isCompleted
                                      ? "Completed"
                                      : "Mark complete"}
                                  </span>
                                </label>

                                {topic.resources?.length > 0 && (
                                  <div className="module-resources">
                                    <div className="resource-links">
                                      {topic.resources.map((resource) => (
                                        <a
                                          href={resource.resource_url}
                                          target="_blank"
                                          rel="noreferrer"
                                          key={resource.resource_id}
                                        >
                                          <span>↗</span>
                                          {resource.resource_name}
                                        </a>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </details>
                  );
                })}
              </div>
            ) : (
              <div className="roadmap-error">
                No learning modules have been added for this career yet.
              </div>
            )}
          </section>

          {/* Career Skills */}
          <section className="roadmap-section skills-section">
            <div className="roadmap-section-heading">
              <span className="roadmap-label">
                CAREER REQUIREMENTS
              </span>

              <h2>Skills required for this career</h2>

              <p>
                Add the skills you know to your My Skills section.
              </p>
            </div>

            <div className="roadmap-skill-list">
              {requiredSkills.map((skill, index) => {
                const completed = knownSkillNames.includes(
                  String(skill).toLowerCase()
                );

                return (
                  <div className="roadmap-skill-item" key={skill}>
                    <div
                      className={`roadmap-step ${
                        completed ? "done" : ""
                      }`}
                    >
                      {completed ? "✓" : index + 1}
                    </div>

                    <div className="roadmap-skill-info">
                      <strong>{skill}</strong>

                      <span>
                        {completed
                          ? "Already in your skills"
                          : "Not added yet"}
                      </span>
                    </div>

                    {completed ? (
                      <span className="roadmap-completed">
                        Added
                      </span>
                    ) : (
                      <button
                        className="roadmap-add-button"
                        disabled={addingSkill === skill}
                        onClick={() => addSkill(skill)}
                      >
                        {addingSkill === skill
                          ? "Adding..."
                          : "+ Add to My Skills"}
                      </button>
                    )}
                  </div>
                );
              })}

              {requiredSkills.length === 0 && (
                <p>
                  No required skills are available for this career yet.
                </p>
              )}
            </div>

            {progress === 100 && requiredSkills.length > 0 && (
              <div className="roadmap-success">
                🎉 Great work! You have added all the required skills
                for this career.
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default LearningRoadmap;
