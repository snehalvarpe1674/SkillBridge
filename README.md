# SkillBridge – Career Guidance and Learning Platform

## About the Project

SkillBridge is a web-based career guidance and learning platform designed to help users explore career opportunities, identify required skills, and follow structured learning roadmaps.

The platform helps users track their learning progress and move towards their career goals.

## Features

- **Dashboard:** Displays career statistics and overall learning progress.
- **Explore Careers:** Explore six career paths and their required skills.
- **My Skills:** Add and manage personal skills.
- **Learning Roadmap:** Follow structured modules and topics for each career.
- **Career-wise Progress:** Track completed and remaining topics for individual career paths.
- **My Profile:** View and manage personal career information.

## Career Paths

1. Python Developer
2. Frontend Developer
3. Data Analyst
4. AI Engineer
5. Full Stack Developer
6. Machine Learning Engineer

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Axios

### Backend
- Python
- Flask
- Flask-CORS
- REST APIs

### Database
- MySQL

## Project Structure

```text
SkillBridge/
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── Careers.jsx
│       ├── MySkills.jsx
│       ├── LearningRoadmap.jsx
│       └── Profile.jsx
│
├── backend/
│   ├── app.py
│   ├── .env
│   └── requirements.txt
│
└── README.md
```

## How to Run the Project

### 1. Start MySQL

Make sure MySQL Server is running.

### 2. Start the Backend

Open a terminal and run:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python app.py
```

Backend URL:

```text
http://127.0.0.1:5000
```

### 3. Start the Frontend

Open another terminal and run:

```powershell
cd frontend
npm run dev
```

Frontend URL:

```text
http://localhost:5173/
```

## Learning Progress Tracking

SkillBridge allows users to track their learning journey by recording completed topics.

The dashboard displays:
- Total learning topics
- Completed topics
- Remaining topics
- Overall learning percentage
- Individual progress for each career path

## Project Objective

The main objective of SkillBridge is to make career exploration and skill development easier by providing career-specific learning paths and progress tracking in one platform.

## Future Enhancements

- User authentication and registration
- Personalized career recommendations
- Additional learning resources
- Course completion certificates

## Developed By

BTech Computer Science and Engineering (AI & ML)
