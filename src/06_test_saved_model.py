
import pandas as pd
import joblib

model = joblib.load("models/linear_regression_model.pkl")
feature_columns = joblib.load("models/model_features.pkl")

data = pd.read_csv("data/processed_train.csv")

features = [
    "season",
    "holiday",
    "workingday",
    "weather",
    "temp",
    "atemp",
    "humidity",
    "windspeed",
    "year",
    "month",
    "hour",
    "weekday",
    "is_weekend"
]

X = data[features]

categorical_features = [
    "season",
    "holiday",
    "workingday",
    "weather",
    "year",
    "month",
    "hour",
    "weekday",
    "is_weekend"
]

X = pd.get_dummies(X, columns=categorical_features, dtype=int)

X = X.reindex(columns=feature_columns, fill_value=0)

sample = X.iloc[[100]]

prediction = model.predict(sample)

print("Saved model loaded successfully!")
print("Predicted bicycle rentals:", round(prediction[0]))
print("Actual bicycle rentals:", data["count"].iloc[100])
