

# CampusCycle — Smart Bicycle Demand Intelligence System

CampusCycle is a data-driven bicycle demand intelligence system developed to analyze bicycle rental patterns, predict future rental demand, and support better bicycle-sharing and campus mobility planning.

The project combines Exploratory Data Analysis (EDA), Machine Learning, an interactive React dashboard, a FastAPI backend, and a Retrieval-Augmented Generation (RAG) AI research assistant.

## 1. Project Objectives

- Analyze historical bicycle rental demand.
- Identify hourly, daily, monthly and seasonal demand patterns.
- Understand how weather and environmental conditions relate to bicycle rentals.
- Predict bicycle rental demand using Machine Learning.
- Provide an interactive dashboard for exploring rental data.
- Develop an AI assistant that answers bicycle-sharing and cycling infrastructure questions using research documents.

## 2. Main Features

### Interactive Dashboard
- Total rental statistics and demand KPIs.
- Interactive demand visualizations.
- Global filters for year, season and date range.
- Hourly, seasonal, weather-based and weekday analysis.
- Monthly, temperature, humidity and windspeed analysis.

### Rental Records
- Search individual rental records.
- Sort records by different columns.
- Paginated data table.
- Filter records using dashboard filters.

### Machine Learning Prediction
- Linear Regression model.
- Bicycle rental demand prediction.
- User-defined weather and environmental conditions.
- Estimated rental count based on selected inputs.

### CampusCycle AI Assistant
- Retrieval-Augmented Generation (RAG).
- Document-based information retrieval.
- Sentence Transformer embeddings.
- FAISS vector database.
- Google Gemini API for generating answers.
- Research-based responses with document references.

## 3. Technologies Used

| Component | Technologies |
|---|---|
| Programming | Python |
| Data Analysis | Pandas, NumPy |
| Visualization | Matplotlib, Seaborn |
| Machine Learning | Scikit-learn |
| Frontend | React, Vite |
| Charts | Recharts |
| Backend | FastAPI |
| API Validation | Pydantic |
| AI Model | Google Gemini |
| Embeddings | Sentence Transformers |
| Vector Database | FAISS |
| Deployment | Vercel, Railway |
| Version Control | Git, GitHub |

## 4. Machine Learning

The project uses Linear Regression to estimate bicycle rental demand.

A Dummy Regressor is used as the baseline model for comparison.

### Model Evaluation Results

| Metric | Baseline | Linear Regression |
|---|---:|---:|
| MAE | 176.58 | 98.38 |
| RMSE | 233.93 | 131.27 |
| R² Score | -0.1558 | 0.6361 |

The Linear Regression model achieved a 44.3% reduction in Mean Absolute Error compared with the baseline.

An 80/20 chronological train-test split was used.

The model uses environmental, calendar and time-based features. The target components `casual` and `registered` are excluded from the input features to prevent target leakage.

## 5. Exploratory Data Analysis

The project includes ten major visualizations:

1. Hourly bicycle rental demand.
2. Seasonal bicycle rental demand.
3. Working day versus non-working day demand.
4. Weather-based demand.
5. Weekday demand.
6. Monthly demand.
7. Temperature-based demand.
8. Humidity-based demand.
9. Windspeed-based demand.
10. Correlation heatmap.

### Key Findings

- Bicycle rental demand reaches its highest average level during the evening rush hour.
- Demand varies considerably across seasons.
- Warmer months generally show higher rental demand.
- Temperature has a positive relationship with rental demand.
- Humidity has a negative relationship with rental demand.
- Weather conditions are associated with differences in rental behavior.

Visualization images are stored in the project's visualization folder.

## 6. Project Structure

```text
CampusCycle/
│
├── backend/
│   └── backend/
│       ├── main.py
│       └── rag.py
│
├── data/
│   ├── train.csv
│   ├── test.csv
│   ├── processed_train.csv
│   └── processed_test.csv
│
├── document/
│   └── Research and reference documents
│
├── frontend-react/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── models/
│   ├── linear_regression_model.pkl
│   ├── model_features.pkl
│   ├── campuscycle_faiss.index
│   └── rag_chunks.json
│
├── reports/
│   └── eda_findings.md
│
├── src/
│   ├── dataset_inspection.py
│   ├── data_preparation.py
│   ├── test_data_preparation.py
│   ├── eda.py
│   ├── train_model.py
│   ├── test_saved_model.py
│   └── RAG development scripts
│
├── visualisations/
│   └── EDA visualization images
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

*Note: The structure above describes the main project components. Individual filenames and folder names should match the actual repository.*

## 7. Installation and Setup

### Requirements

- Python 3.11
- Node.js and npm
- Git

### Clone the Repository

```bash
git clone https://github.com/alihaider631/CampusCycle.git

cd CampusCycle
```

### Backend Setup

Create and activate a virtual environment:

```bash
python -m venv venv

venv\Scripts\activate
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the project root and configure:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend from the project root:

```bash
uvicorn backend.main:app --reload
```

Backend documentation:

http://127.0.0.1:8000/docs

### Frontend Setup

Navigate to the React frontend:

```bash
cd frontend-react
```

Install dependencies:

```bash
npm install
```

Configure the frontend environment variable in `.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

## 8. API Endpoints

The FastAPI backend provides endpoints for:

| Endpoint | Purpose |
|---|---|
| `/` | API information |
| `/health` | Backend health check |
| `/summary` | Dashboard statistics |
| `/hourly-demand` | Hourly demand |
| `/seasonal-demand` | Seasonal demand |
| `/weather-demand` | Weather analysis |
| `/weekday-demand` | Weekday analysis |
| `/monthly-demand` | Monthly analysis |
| `/temperature-demand` | Temperature analysis |
| `/humidity-demand` | Humidity analysis |
| `/windspeed-demand` | Windspeed analysis |
| `/rental-records` | Searchable rental records |
| `/predict` | Machine Learning predictions |
| `/ask` | AI assistant |

Dashboard endpoints support relevant filters where applicable.

## 9. Deployment

CampusCycle is deployed using:

- **Frontend:** Vercel
- **Backend:** Railway

Live application:

https://campus-cycle-beige.vercel.app/

Backend API:

https://campuscycle-production-152cac2d.up.railway.app/

API documentation:

https://campuscycle-production-152cac2d.up.railway.app/docs

## 10. Security

- API credentials are configured using environment variables.
- Secret keys should not be committed to GitHub.
- The `.env` file should remain excluded from version control.
- The `.env.example` file provides an example configuration without exposing actual credentials.

## 11. Future Improvements

- Explore additional Machine Learning algorithms.
- Improve prediction accuracy through feature engineering.
- Add more research documents to the RAG knowledge base.
- Expand campus-specific bicycle infrastructure analysis.
- Introduce additional dashboard visualizations and filters.

## 12. Author and Project

**Project:** CampusCycle — Smart Bicycle Demand Intelligence System

**GitHub Repository:**  
https://github.com/alihaider631/CampusCycle

**Live Application:**  
https://campus-cycle-beige.vercel.app/

---

*Developed as an Introduction to Data Science academic project.*

