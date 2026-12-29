# CampusCycle – Smart Bicycle Demand Intelligence System

An end-to-end data science web application that analyzes bicycle-sharing demand, visualizes rental patterns, predicts rental demand using Machine Learning, and answers bicycle-mobility questions through an AI-powered knowledge assistant.

## Live Application

- **Frontend:** https://campus-cycle-beige.vercel.app/
- **Backend API:** https://campuscycle-production-152cac2d.up.railway.app
- **API Documentation:** https://campuscycle-production-152cac2d.up.railway.app/docs
- **GitHub Repository:** https://github.com/alihaider631/CampusCycle

## Project Overview

CampusCycle uses historical bicycle-sharing data to understand how time, weather, seasons, and calendar conditions influence rental demand.

The application provides an interactive dashboard, machine-learning predictions, and a Retrieval-Augmented Generation (RAG) assistant for bicycle-sharing and urban mobility knowledge.

## Key Features

### 1. Exploratory Data Analysis
- Data inspection and preprocessing.
- Hourly, daily, monthly, and seasonal demand analysis.
- Weather and temperature impact analysis.
- Correlation analysis.
- Ten analytical visualizations using Matplotlib and Seaborn.

### 2. Interactive Dashboard
- Key performance indicators.
- Interactive demand charts.
- Weather and seasonal comparisons.
- Searchable and sortable rental records.
- Data exploration through React and Recharts.

### 3. Machine Learning
- Linear Regression model.
- Dummy Regressor baseline.
- Feature engineering and categorical encoding.
- Model evaluation using MAE, RMSE, and R².
- Interactive demand prediction.

### 4. AI Knowledge Assistant
- Retrieval-Augmented Generation (RAG).
- Sentence Transformers embeddings.
- FAISS vector database.
- Google Gemini API.
- Answers supported by retrieved document references.

### 5. REST API
- FastAPI backend.
- Data analytics endpoints.
- Machine-learning prediction endpoint.
- AI question-answering endpoint.
- Interactive API documentation.

### 6. Docker Support
- Backend Dockerfile.
- Frontend Dockerfile.
- Docker Compose configuration.
- CPU-only PyTorch installation.
- Separate frontend and backend containers.

## Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Data Analysis | Pandas, NumPy |
| Visualization | Matplotlib, Seaborn |
| Machine Learning | Scikit-learn |
| Frontend | React, Vite |
| Charts | Recharts |
| Backend | FastAPI |
| AI | Google Gemini |
| Embeddings | Sentence Transformers |
| Vector Search | FAISS |
| Containerization | Docker, Docker Compose |
| Deployment | Vercel, Railway |
| Version Control | Git, GitHub |

## Machine Learning Results

The project compares a Dummy Regressor baseline with Linear Regression.

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| Dummy Regressor | 176.58 | 233.93 | -0.1558 |
| Linear Regression | 98.38 | 131.27 | 0.6361 |

Linear Regression improves prediction error compared with the baseline.

The reported evaluation uses an 80/20 split. See the training implementation for the exact splitting procedure.

## Exploratory Data Analysis Findings

Some important findings include:

- Peak rental demand occurs around 5 PM.
- Early morning hours have considerably lower demand.
- Fall has the highest average seasonal demand.
- Temperature has a positive relationship with rentals.
- Humidity has a negative relationship with rentals.
- Clear weather has higher average rental demand than other weather conditions.

## Project Structure

```text
CampusCycle/
│
├── backend/
│   ├── main.py
│   ├── rag.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── data/
├── documents/
├── frontend-react/
│   ├── src/
│   ├── public/
│   └── Dockerfile
│
├── models/
├── reports/
├── src/
├── visualizations/
│
├── docker-compose.yml
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Python 3.11
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/alihaider631/CampusCycle.git
cd CampusCycle
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Never upload your actual API key to GitHub.

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the Backend

```bash
uvicorn backend.main:app --reload
```

Backend:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend-react
npm install
npm run dev
```

## Docker Setup

Docker Compose allows the frontend and backend to run together in containers.

### Prerequisites

- Docker Desktop
- Docker Compose

### 1. Configure Environment

Make sure the root `.env` file contains:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Build the Containers

From the project root:

```bash
docker compose build
```

### 3. Start the Application

```bash
docker compose up -d
```

### 4. Access the Application

| Service | Local URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

### 5. Check Running Containers

```bash
docker compose ps
```

### 6. View Logs

```bash
docker compose logs -f
```

### 7. Stop Containers

```bash
docker compose down
```

## API Endpoints

The backend provides endpoints for:

| Endpoint | Purpose |
|---|---|
| `/` | API root |
| `/health` | Backend health |
| `/summary` | Overall dataset summary |
| `/hourly-demand` | Hourly rental analysis |
| `/seasonal-demand` | Seasonal analysis |
| `/weather-demand` | Weather analysis |
| `/weekday-demand` | Weekday analysis |
| `/monthly-demand` | Monthly analysis |
| `/temperature-demand` | Temperature analysis |
| `/humidity-demand` | Humidity analysis |
| `/windspeed-demand` | Wind-speed analysis |
| `/rental-records` | Rental records |
| `/predict` | Demand prediction |
| `/ask` | AI knowledge assistant |

For request parameters and response schemas, visit the interactive Swagger documentation.

## Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `VITE_API_URL` | Backend API URL used by the frontend |

## Security

- Environment variables are stored locally.
- `.env` is excluded through `.gitignore`.
- `.env.example` provides a configuration template.
- API keys should never be committed to the repository.

## Future Improvements

- Additional prediction models.
- Improved demand forecasting.
- More advanced mobility analytics.
- Expanded domain knowledge base.
- Enhanced dashboard functionality.

## Author

Developed as an individual Introduction to Data Science semester project.

**CampusCycle – Smart Bicycle Demand Intelligence System**