
import re
from datetime import date
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.rag import ask_question


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "processed_train.csv"
MODEL_PATH = BASE_DIR / "models" / "linear_regression_model.pkl"
FEATURES_PATH = BASE_DIR / "models" / "model_features.pkl"

app = FastAPI(
    title="CampusCycle API",
    description="Smart Bicycle Demand Intelligence System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://campus-cycle-beige.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load(MODEL_PATH)
model_features = joblib.load(FEATURES_PATH)


class PredictionInput(BaseModel):
    season: int
    holiday: int
    workingday: int
    weather: int
    temp: float
    atemp: float
    humidity: float
    windspeed: float
    year: int
    month: int
    hour: int
    weekday: int
    is_weekend: int


class QuestionInput(BaseModel):
    question: str


def load_filtered_data(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    if not DATA_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="CampusCycle dataset file is missing."
        )

    data = pd.read_csv(DATA_PATH)
    data["datetime"] = pd.to_datetime(data["datetime"])

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date."
        )

    if year is not None:
        data = data[data["year"] == year]

    if season is not None:
        if season not in [1, 2, 3, 4]:
            raise HTTPException(
                status_code=400,
                detail="Season must be 1, 2, 3, or 4."
            )
        data = data[data["season"] == season]

    if start_date is not None:
        data = data[data["datetime"].dt.date >= start_date]

    if end_date is not None:
        data = data[data["datetime"].dt.date <= end_date]

    return data


def answer_dataset_question(question: str):
    question_lower = question.lower()

    average_words = ["average", "mean"]
    rental_words = [
        "rental", "rentals", "bicycle",
        "bicycles", "bike", "bikes", "demand"
    ]

    asks_for_average = any(
        word in question_lower for word in average_words
    )

    asks_about_rentals = any(
        word in question_lower for word in rental_words
    )

    if not asks_for_average or not asks_about_rentals:
        return None

    year_match = re.search(r"\b(20\d{2})\b", question_lower)

    season_names = {
        "spring": 1,
        "summer": 2,
        "fall": 3,
        "autumn": 3,
        "winter": 4
    }

    selected_season = None
    selected_season_name = None

    for season_name, season_number in season_names.items():
        if re.search(rf"\b{season_name}\b", question_lower):
            selected_season = season_number
            selected_season_name = (
                "Fall" if season_name == "autumn"
                else season_name.capitalize()
            )
            break

    if year_match is None or selected_season is None:
        return None

    selected_year = int(year_match.group(1))

    data = load_filtered_data(
        year=selected_year,
        season=selected_season
    )

    if data.empty:
        return (
            f"No bicycle rental data is available for "
            f"{selected_season_name} {selected_year}."
        )

    average_rentals = round(float(data["count"].mean()), 2)

    return (
        f"During {selected_season_name} {selected_year}, "
        f"the average bicycle rental demand was "
        f"{average_rentals} rentals per hour."
    )


@app.get("/")
def home():
    return {
        "message": "Welcome to CampusCycle API",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "CampusCycle"
    }


@app.get("/summary")
def get_summary(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    if data.empty:
        return {
            "total_records": 0,
            "total_rentals": 0,
            "average_hourly_rentals": 0,
            "average_daily_rentals": 0,
            "peak_demand_hour": None,
            "peak_demand_time": None,
            "data_start_date": None,
            "data_end_date": None
        }

    total_rentals = int(data["count"].sum())
    average_hourly_rentals = round(float(data["count"].mean()), 2)

    daily_rentals = data.groupby(
        data["datetime"].dt.date
    )["count"].sum()

    average_daily_rentals = round(float(daily_rentals.mean()), 2)

    hourly_demand = data.groupby("hour")["count"].mean()
    peak_hour = int(hourly_demand.idxmax())

    return {
        "total_records": int(len(data)),
        "total_rentals": total_rentals,
        "average_hourly_rentals": average_hourly_rentals,
        "average_daily_rentals": average_daily_rentals,
        "peak_demand_hour": peak_hour,
        "peak_demand_time": f"{peak_hour}:00",
        "data_start_date": str(data["datetime"].min().date()),
        "data_end_date": str(data["datetime"].max().date())
    }


@app.get("/hourly-demand")
def get_hourly_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    result = (
        data.groupby("hour")["count"]
        .mean().round(2).reset_index()
    )

    result.columns = ["hour", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/seasonal-demand")
def get_seasonal_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    result = (
        data.groupby("season")["count"]
        .mean().round(2).reset_index()
    )

    result["season"] = result["season"].map({
        1: "Spring",
        2: "Summer",
        3: "Fall",
        4: "Winter"
    })

    result.columns = ["season", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/weather-demand")
def get_weather_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    result = (
        data.groupby("weather")["count"]
        .mean().round(2).reset_index()
    )

    result["weather"] = result["weather"].map({
        1: "Clear",
        2: "Mist / Cloudy",
        3: "Light Rain / Snow",
        4: "Heavy Rain / Snow"
    })

    result.columns = ["weather", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/weekday-demand")
def get_weekday_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    result = (
        data.groupby("weekday")["count"]
        .mean().round(2).reset_index()
    )

    result["weekday"] = result["weekday"].map({
        0: "Sunday",
        1: "Monday",
        2: "Tuesday",
        3: "Wednesday",
        4: "Thursday",
        5: "Friday",
        6: "Saturday"
    })

    result.columns = ["weekday", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/monthly-demand")
def get_monthly_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    result = (
        data.groupby("month")["count"]
        .mean().round(2).reset_index()
    )

    result["month"] = result["month"].map({
        1: "January",
        2: "February",
        3: "March",
        4: "April",
        5: "May",
        6: "June",
        7: "July",
        8: "August",
        9: "September",
        10: "October",
        11: "November",
        12: "December"
    })

    result.columns = ["month", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/temperature-demand")
def get_temperature_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)
    data = data.dropna(subset=["temp", "count"]).copy()

    data["temperature_range"] = pd.cut(
        data["temp"],
        bins=[0, 10, 20, 30, 41.1],
        labels=["0–10°C", "10–20°C", "20–30°C", "30–41°C"],
        include_lowest=True
    )

    result = (
        data.dropna(subset=["temperature_range"])
        .groupby("temperature_range", observed=True)["count"]
        .mean().round(2).reset_index()
    )

    result.columns = ["temperature_range", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/humidity-demand")
def get_humidity_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)
    data = data.dropna(subset=["humidity", "count"]).copy()

    data["humidity_range"] = pd.cut(
        data["humidity"],
        bins=[0, 20, 40, 60, 80, 100],
        labels=[
            "0–20%", "20–40%", "40–60%",
            "60–80%", "80–100%"
        ],
        include_lowest=True
    )

    result = (
        data.dropna(subset=["humidity_range"])
        .groupby("humidity_range", observed=True)["count"]
        .mean().round(2).reset_index()
    )

    result.columns = ["humidity_range", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/windspeed-demand")
def get_windspeed_demand(
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)
    data = data.dropna(subset=["windspeed", "count"]).copy()

    data["windspeed_range"] = pd.cut(
        data["windspeed"],
        bins=[0, 10, 20, 30, 40, 60],
        labels=["0–10", "10–20", "20–30", "30–40", "40–60"],
        include_lowest=True
    )

    result = (
        data.dropna(subset=["windspeed_range"])
        .groupby("windspeed_range", observed=True)["count"]
        .mean().round(2).reset_index()
    )

    result.columns = ["windspeed_range", "average_rentals"]
    return result.to_dict(orient="records")


@app.get("/rental-records")
def get_rental_records(
    search: str = "",
    sort_by: str = "datetime",
    order: str = "asc",
    page: int = 1,
    page_size: int = 10,
    year: int | None = None,
    season: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None
):
    data = load_filtered_data(year, season, start_date, end_date)

    allowed_columns = [
        "datetime", "season", "holiday", "workingday",
        "weather", "temp", "atemp", "humidity",
        "windspeed", "hour", "weekday", "count"
    ]

    if sort_by not in allowed_columns:
        sort_by = "datetime"

    if order.lower() not in ["asc", "desc"]:
        order = "asc"

    if search:
        search_mask = data.astype(str).apply(
            lambda row: row.str.contains(
                search, case=False, na=False
            ).any(),
            axis=1
        )
        data = data[search_mask]

    data = data.sort_values(
        by=sort_by,
        ascending=(order.lower() == "asc")
    )

    total_records = len(data)
    page = max(1, page)
    page_size = min(max(1, page_size), 100)

    start = (page - 1) * page_size
    records = data.iloc[start:start + page_size].copy()

    records["datetime"] = records["datetime"].dt.strftime(
        "%Y-%m-%d %H:%M:%S"
    )

    return {
        "total_records": total_records,
        "page": page,
        "page_size": page_size,
        "records": records.to_dict(orient="records")
    }


@app.post("/predict")
def predict_demand(inputs: PredictionInput):
    input_data = pd.DataFrame([inputs.model_dump()])

    categorical_features = [
        "season", "holiday", "workingday", "weather",
        "year", "month", "hour", "weekday", "is_weekend"
    ]

    input_data = pd.get_dummies(
        input_data,
        columns=categorical_features,
        dtype=int
    )

    input_data = input_data.reindex(
        columns=model_features,
        fill_value=0
    )

    prediction = model.predict(input_data)[0]

    return {
        "predicted_bicycle_rentals": max(
            0, round(float(prediction))
        ),
        "message": (
            "This is a machine-learning estimate, "
            "not a live rental count."
        )
    }


@app.post("/ask")
def ask_campuscycle(inputs: QuestionInput):
    dataset_answer = answer_dataset_question(inputs.question)

    if dataset_answer is not None:
        return {
            "question": inputs.question,
            "answer": dataset_answer,
            "source": "CampusCycle rental dataset"
        }

    answer = ask_question(inputs.question)

    return {
        "question": inputs.question,
        "answer": answer,
        "source": "Bicycle-sharing research documents"
    }
