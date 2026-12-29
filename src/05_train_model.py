
import pandas as pd
import matplotlib.pyplot as plt
import joblib
import os

from sklearn.linear_model import LinearRegression
from sklearn.dummy import DummyRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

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
y = data["count"]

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

X = pd.get_dummies(
    X,
    columns=categorical_features,
    dtype=int
)

split_index = int(len(data) * 0.8)

X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]

print("Training data:", X_train.shape)
print("Testing data:", X_test.shape)

# Baseline model
baseline_model = DummyRegressor(strategy="mean")
baseline_model.fit(X_train, y_train)

baseline_predictions = baseline_model.predict(X_test)

# Linear Regression model
model = LinearRegression()
model.fit(X_train, y_train)

# Create models folder if it does not exist
os.makedirs("models", exist_ok=True)

# Save model and feature names
joblib.dump(model, "models/linear_regression_model.pkl")
joblib.dump(X.columns.tolist(), "models/model_features.pkl")

print("\nModel saved successfully!")

# Predictions
predictions = model.predict(X_test)

# Baseline evaluation
print("\nBASELINE MODEL RESULTS")
print("MAE:", mean_absolute_error(y_test, baseline_predictions))
print("RMSE:", mean_squared_error(y_test, baseline_predictions) ** 0.5)
print("R2 Score:", r2_score(y_test, baseline_predictions))

# Linear Regression evaluation
print("\nLINEAR REGRESSION RESULTS")
print("MAE:", mean_absolute_error(y_test, predictions))
print("RMSE:", mean_squared_error(y_test, predictions) ** 0.5)
print("R2 Score:", r2_score(y_test, predictions))

# Actual vs predicted visualization
plt.figure(figsize=(12, 6))

plt.plot(y_test.iloc[:200].values, label="Actual Demand")
plt.plot(predictions[:200], label="Predicted Demand")

plt.title("Actual vs Predicted Bicycle Rental Demand")
plt.xlabel("Test Records")
plt.ylabel("Rental Count")
plt.legend()

plt.tight_layout()
plt.savefig("visualizations/model_predictions.png")
plt.show()

print("\nModel training and evaluation completed!")
