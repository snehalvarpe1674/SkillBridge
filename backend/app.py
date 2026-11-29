
import os
import pymysql
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

# --------------------------------
# LOAD ENVIRONMENT VARIABLES
# --------------------------------

load_dotenv()

app = Flask(__name__)
CORS(app)


# --------------------------------
# DATABASE CONNECTION
# --------------------------------

def get_db_connection():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME", "skillbridge"),
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=False
    )


# --------------------------------
# FETCH CAREERS
# --------------------------------

def fetch_careers(career_id=None):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            sql = """
                SELECT
                    c.id,
                    c.name,
                    c.category,
                    c.description,
                    c.level,
                    s.name AS skill
                FROM careers c
                LEFT JOIN career_skills cs
                    ON c.id = cs.career_id
                LEFT JOIN skills s
                    ON cs.skill_id = s.id
            """

            if career_id is not None:
                sql += " WHERE c.id = %s"

            sql += " ORDER BY c.id, s.id"

            if career_id is not None:
                cursor.execute(sql, (career_id,))
            else:
                cursor.execute(sql)

            rows = cursor.fetchall()
            careers = {}

            for row in rows:
                cid = row["id"]

                if cid not in careers:
                    careers[cid] = {
                        "id": row["id"],
                        "name": row["name"],
                        "category": row["category"],
                        "description": row["description"],
                        "level": row["level"],
                        "skills": []
                    }

                if row["skill"]:
                    careers[cid]["skills"].append(row["skill"])

            return list(careers.values())

    finally:
        connection.close()


# --------------------------------
# HOME PAGE
# --------------------------------

@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to SkillBridge Backend!"
    })


# --------------------------------
# BACKEND HEALTH CHECK
# --------------------------------

@app.route("/api/health")
def health():
    return jsonify({
        "status": "Backend is running"
    })


# --------------------------------
# DATABASE HEALTH CHECK
# --------------------------------

@app.route("/api/db-health")
def db_health():
    try:
        connection = get_db_connection()

        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()

            return jsonify({
                "status": "success",
                "message": "MySQL database connected successfully!"
            })

        finally:
            connection.close()

    except Exception:
        app.logger.exception("Database health check failed")

        return jsonify({
            "status": "error",
            "message": "Database connection failed."
        }), 500


# --------------------------------
# GET ALL CAREERS
# --------------------------------

@app.route("/api/careers")
def get_careers():
    try:
        return jsonify({
            "careers": fetch_careers()
        })

    except Exception:
        app.logger.exception("Could not fetch careers")

        return jsonify({
            "error": "Could not fetch careers."
        }), 500


# --------------------------------
# GET ONE CAREER
# --------------------------------

@app.route("/api/careers/<int:career_id>")
def get_career(career_id):
    try:
        careers = fetch_careers(career_id)

        if not careers:
            return jsonify({
                "error": "Career not found."
            }), 404

        return jsonify({
            "career": careers[0]
        })

    except Exception:
        app.logger.exception("Could not fetch career")

        return jsonify({
            "error": "Could not fetch career."
        }), 500


# --------------------------------
# GET ALL AVAILABLE SKILLS
# --------------------------------

@app.route("/api/skills")
def get_skills():
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT id, name
                FROM skills
                ORDER BY name
            """)

            skills = cursor.fetchall()

        return jsonify({
            "skills": skills
        })

    except Exception:
        app.logger.exception("Could not fetch skills")

        return jsonify({
            "error": "Could not fetch skills."
        }), 500

    finally:
        connection.close()


# --------------------------------
# GET USER'S SELECTED SKILLS
# --------------------------------

@app.route("/api/my-skills", methods=["GET"])
def get_my_skills():
    profile_id = request.args.get("profile_id", 1, type=int)

    if not profile_id or profile_id < 1:
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT s.id, s.name
                FROM user_skills us
                JOIN skills s
                    ON us.skill_id = s.id
                WHERE us.profile_id = %s
                ORDER BY s.name
            """, (profile_id,))

            skills = cursor.fetchall()

        return jsonify({
            "my_skills": skills
        })

    except Exception:
        app.logger.exception("Could not fetch user's skills")

        return jsonify({
            "error": "Could not fetch your skills."
        }), 500

    finally:
        connection.close()


# --------------------------------
# ADD SKILL TO USER PROFILE
# --------------------------------

@app.route("/api/my-skills", methods=["POST"])
def add_my_skill():
    data = request.get_json(silent=True) or {}

    skill_id = data.get("skill_id")
    profile_id = data.get("profile_id", 1)

    if (
        not isinstance(skill_id, int)
        or isinstance(skill_id, bool)
        or skill_id <= 0
    ):
        return jsonify({
            "error": "A valid skill ID is required."
        }), 400

    if (
        not isinstance(profile_id, int)
        or isinstance(profile_id, bool)
        or profile_id <= 0
    ):
        return jsonify({
            "error": "A valid profile ID is required."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                INSERT INTO user_skills (profile_id, skill_id)
                VALUES (%s, %s)
            """, (profile_id, skill_id))

        connection.commit()

        return jsonify({
            "message": "Skill added successfully!"
        }), 201

    except pymysql.err.IntegrityError:
        connection.rollback()

        return jsonify({
            "error": "This skill is already selected or does not exist."
        }), 409

    except Exception:
        connection.rollback()
        app.logger.exception("Could not add skill")

        return jsonify({
            "error": "Could not add skill."
        }), 500

    finally:
        connection.close()


# --------------------------------
# REMOVE SKILL FROM USER PROFILE
# --------------------------------

@app.route("/api/my-skills/<int:skill_id>", methods=["DELETE"])
def delete_my_skill(skill_id):
    profile_id = request.args.get("profile_id", 1, type=int)

    if not profile_id or profile_id < 1:
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                DELETE FROM user_skills
                WHERE profile_id = %s
                AND skill_id = %s
            """, (profile_id, skill_id))

            deleted = cursor.rowcount

        connection.commit()

        if deleted == 0:
            return jsonify({
                "error": "Selected skill not found."
            }), 404

        return jsonify({
            "message": "Skill removed successfully!"
        })

    except Exception:
        connection.rollback()
        app.logger.exception("Could not remove skill")

        return jsonify({
            "error": "Could not remove skill."
        }), 500

    finally:
        connection.close()


# --------------------------------
# GET USER PROFILE
# --------------------------------

@app.route("/api/profile", methods=["GET"])
def get_profile():
    profile_id = request.args.get("profile_id", 1, type=int)

    if not profile_id or profile_id < 1:
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute("""
                SELECT
                    profile_id,
                    full_name,
                    email,
                    education,
                    specialization,
                    graduation_year,
                    career_goal
                FROM user_profiles
                WHERE profile_id = %s
            """, (profile_id,))

            profile = cursor.fetchone()

            if not profile:
                return jsonify({
                    "error": "Profile not found."
                }), 404

            cursor.execute("""
                SELECT s.id, s.name
                FROM user_skills us
                JOIN skills s
                    ON us.skill_id = s.id
                WHERE us.profile_id = %s
                ORDER BY s.name
            """, (profile_id,))

            skills = cursor.fetchall()

        return jsonify({
            "profile": profile,
            "skills": skills,
            "skills_count": len(skills)
        })

    except Exception:
        app.logger.exception("Could not fetch profile")

        return jsonify({
            "error": "Could not fetch profile."
        }), 500

    finally:
        connection.close()


# --------------------------------
# UPDATE USER PROFILE
# --------------------------------

@app.route("/api/profile", methods=["PUT"])
def update_profile():
    data = request.get_json(silent=True) or {}

    profile_id = data.get("profile_id", 1)

    if (
        not isinstance(profile_id, int)
        or isinstance(profile_id, bool)
        or profile_id < 1
    ):
        return jsonify({
            "error": "A valid profile ID is required."
        }), 400

    fields = [
        "full_name",
        "email",
        "education",
        "specialization",
        "graduation_year",
        "career_goal"
    ]

    values = []

    for field in fields:
        value = data.get(field, "")

        if value is None:
            value = ""

        if not isinstance(value, str):
            return jsonify({
                "error": f"{field} must be text."
            }), 400

        values.append(value.strip())

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute("""
                INSERT IGNORE INTO user_profiles (profile_id)
                VALUES (%s)
            """, (profile_id,))

            cursor.execute("""
                UPDATE user_profiles
                SET
                    full_name = %s,
                    email = %s,
                    education = %s,
                    specialization = %s,
                    graduation_year = %s,
                    career_goal = %s
                WHERE profile_id = %s
            """, (*values, profile_id))

        connection.commit()

        return jsonify({
            "message": "Profile updated successfully!"
        })

    except Exception:
        connection.rollback()
        app.logger.exception("Could not update profile")

        return jsonify({
            "error": "Could not update profile."
        }), 500

    finally:
        connection.close()


# --------------------------------
# DASHBOARD STATISTICS
# --------------------------------

@app.route("/api/dashboard-stats", methods=["GET"])
def dashboard_stats():
    profile_id = request.args.get("profile_id", 1, type=int)

    if not profile_id or profile_id < 1:
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute("""
                SELECT COUNT(*) AS total
                FROM careers
            """)
            total_careers = cursor.fetchone()["total"]

            cursor.execute("""
                SELECT COUNT(*) AS total
                FROM skills
            """)
            total_skills = cursor.fetchone()["total"]

            cursor.execute("""
                SELECT COUNT(*) AS total
                FROM user_skills
                WHERE profile_id = %s
            """, (profile_id,))
            my_skills = cursor.fetchone()["total"]

            cursor.execute("""
                SELECT COUNT(*) AS total
                FROM learning_topics
            """)
            total_topics = cursor.fetchone()["total"]

            cursor.execute("""
                SELECT COUNT(*) AS total
                FROM topic_progress
                WHERE profile_id = %s
                AND is_completed = 1
            """, (profile_id,))
            completed_topics = cursor.fetchone()["total"]

            remaining_topics = total_topics - completed_topics

            learning_progress = (
                round((completed_topics / total_topics) * 100, 1)
                if total_topics > 0 else 0
            )

        return jsonify({
            "total_careers": total_careers,
            "total_skills": total_skills,
            "my_skills": my_skills,
            "total_topics": total_topics,
            "completed_topics": completed_topics,
            "remaining_topics": remaining_topics,
            "learning_progress": learning_progress
        })

    except Exception:
        app.logger.exception("Could not fetch dashboard statistics")

        return jsonify({
            "error": "Could not fetch dashboard statistics."
        }), 500

    finally:
        connection.close()


# ================================================
# LEARNING ROADMAP APIs
# ================================================


# --------------------------------
# GET CAREER LEARNING ROADMAP
# --------------------------------

@app.route("/api/careers/<int:career_id>/learning", methods=["GET"])
def get_career_learning(career_id):
    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute("""
                SELECT id, name
                FROM careers
                WHERE id = %s
            """, (career_id,))

            career = cursor.fetchone()

            if not career:
                return jsonify({
                    "error": "Career not found."
                }), 404

            cursor.execute("""
                SELECT
                    m.module_id,
                    m.module_name,
                    m.description,
                    m.module_order,
                    t.topic_id,
                    t.topic_name,
                    t.topic_order,
                    r.resource_id,
                    r.resource_name,
                    r.resource_url
                FROM learning_modules m
                LEFT JOIN learning_topics t
                    ON m.module_id = t.module_id
                LEFT JOIN learning_resources r
                    ON t.topic_id = r.topic_id
                WHERE m.career_id = %s
                ORDER BY
                    m.module_order,
                    t.topic_order,
                    r.resource_id
            """, (career_id,))

            rows = cursor.fetchall()
            modules = {}

            for row in rows:
                module_id = row["module_id"]

                if module_id not in modules:
                    modules[module_id] = {
                        "module_id": module_id,
                        "module_name": row["module_name"],
                        "description": row["description"],
                        "module_order": row["module_order"],
                        "topics": []
                    }

                if row["topic_id"] is not None:
                    module = modules[module_id]

                    topic = next(
                        (
                            item for item in module["topics"]
                            if item["topic_id"] == row["topic_id"]
                        ),
                        None
                    )

                    if topic is None:
                        topic = {
                            "topic_id": row["topic_id"],
                            "topic_name": row["topic_name"],
                            "topic_order": row["topic_order"],
                            "resources": []
                        }

                        module["topics"].append(topic)

                    if row["resource_id"] is not None:
                        topic["resources"].append({
                            "resource_id": row["resource_id"],
                            "resource_name": row["resource_name"],
                            "resource_url": row["resource_url"]
                        })

        return jsonify({
            "career": career,
            "modules": list(modules.values())
        })

    except Exception:
        app.logger.exception("Could not fetch learning roadmap")

        return jsonify({
            "error": "Could not fetch learning roadmap."
        }), 500

    finally:
        connection.close()


# --------------------------------
# GET USER LEARNING PROGRESS
# --------------------------------

@app.route("/api/learning-progress", methods=["GET"])
def get_learning_progress():
    profile_id = request.args.get("profile_id", 1, type=int)
    career_id = request.args.get("career_id", type=int)

    if not profile_id or profile_id < 1:
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    if career_id is not None and career_id < 1:
        return jsonify({
            "error": "Invalid career ID."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            sql = """
                SELECT
                    tp.topic_id,
                    tp.is_completed
                FROM topic_progress tp
                JOIN learning_topics t
                    ON tp.topic_id = t.topic_id
                JOIN learning_modules m
                    ON t.module_id = m.module_id
                WHERE tp.profile_id = %s
            """

            params = [profile_id]

            if career_id is not None:
                sql += " AND m.career_id = %s"
                params.append(career_id)

            sql += " ORDER BY tp.topic_id"

            cursor.execute(sql, tuple(params))
            progress = cursor.fetchall()

        return jsonify({
            "progress": progress
        })

    except Exception:
        app.logger.exception("Could not fetch learning progress")

        return jsonify({
            "error": "Could not fetch learning progress."
        }), 500

    finally:
        connection.close()


# --------------------------------
# SAVE OR UPDATE TOPIC COMPLETION
# --------------------------------

@app.route("/api/learning-progress", methods=["POST"])
def update_learning_progress():
    data = request.get_json(silent=True) or {}

    profile_id = data.get("profile_id", 1)
    topic_id = data.get("topic_id")
    is_completed = data.get("is_completed")

    if (
        not isinstance(profile_id, int)
        or isinstance(profile_id, bool)
        or profile_id < 1
    ):
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    if (
        not isinstance(topic_id, int)
        or isinstance(topic_id, bool)
        or topic_id < 1
    ):
        return jsonify({
            "error": "A valid topic ID is required."
        }), 400

    if not isinstance(is_completed, bool):
        return jsonify({
            "error": "is_completed must be true or false."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                INSERT INTO topic_progress
                    (profile_id, topic_id, is_completed)
                VALUES (%s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    is_completed = VALUES(is_completed)
            """, (profile_id, topic_id, is_completed))

        connection.commit()

        return jsonify({
            "message": "Learning progress saved successfully!",
            "topic_id": topic_id,
            "is_completed": is_completed
        })

    except pymysql.err.IntegrityError:
        connection.rollback()

        return jsonify({
            "error": "Profile or topic does not exist."
        }), 404

    except Exception:
        connection.rollback()
        app.logger.exception("Could not save learning progress")

        return jsonify({
            "error": "Could not save learning progress."
        }), 500

    finally:
        connection.close()


# --------------------------------
# GET CAREER-WISE LEARNING PROGRESS
# --------------------------------

@app.route("/api/career-progress", methods=["GET"])
def get_career_progress():
    profile_id = request.args.get("profile_id", 1, type=int)

    if not profile_id or profile_id < 1:
        return jsonify({
            "error": "Invalid profile ID."
        }), 400

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:

            cursor.execute("""
                SELECT
                    c.id AS career_id,
                    c.name AS career_name,
                    c.category,

                    COUNT(DISTINCT t.topic_id) AS total_topics,

                    COUNT(DISTINCT CASE
                        WHEN tp.is_completed = 1
                        THEN t.topic_id
                    END) AS completed_topics

                FROM careers c

                LEFT JOIN learning_modules m
                    ON c.id = m.career_id

                LEFT JOIN learning_topics t
                    ON m.module_id = t.module_id

                LEFT JOIN topic_progress tp
                    ON t.topic_id = tp.topic_id
                    AND tp.profile_id = %s

                GROUP BY
                    c.id,
                    c.name,
                    c.category

                ORDER BY c.id
            """, (profile_id,))

            rows = cursor.fetchall()

            career_progress = []

            for row in rows:
                total = row["total_topics"]
                completed = row["completed_topics"]
                remaining = total - completed

                percentage = (
                    round((completed / total) * 100, 1)
                    if total > 0 else 0
                )

                career_progress.append({
                    "career_id": row["career_id"],
                    "career_name": row["career_name"],
                    "category": row["category"],
                    "total_topics": total,
                    "completed_topics": completed,
                    "remaining_topics": remaining,
                    "learning_progress": percentage
                })

        return jsonify({
            "career_progress": career_progress
        })

    except Exception:
        app.logger.exception(
            "Could not fetch career-wise learning progress"
        )

        return jsonify({
            "error": "Could not fetch career-wise learning progress."
        }), 500

    finally:
        connection.close()


# --------------------------------
# RUN FLASK SERVER
# --------------------------------

if __name__ == "__main__":
    app.run(debug=True, port=5000)
