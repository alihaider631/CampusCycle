
import pandas as pd

# Load test dataset
test_data = pd.read_csv("data/test.csv")

# Convert datetime into proper datetime format
test_data["datetime"] = pd.to_datetime(test_data["datetime"])

# Extract date and time features
test_data["year"] = test_data["datetime"].dt.year
test_data["month"] = test_data["datetime"].dt.month
test_data["day"] = test_data["datetime"].dt.day
test_data["hour"] = test_data["datetime"].dt.hour
test_data["weekday"] = test_data["datetime"].dt.dayofweek
test_data["day_name"] = test_data["datetime"].dt.day_name()

# Identify weekends
test_data["is_weekend"] = (test_data["weekday"] >= 5).astype(int)

# Display results
print("PREPARED TEST DATASET")
print(test_data.head())

print("\nTEST DATASET SHAPE")
print(test_data.shape)

print("\nMISSING VALUES")
print(test_data.isnull().sum())

# Save prepared test dataset
test_data.to_csv("data/processed_test.csv", index=False)

print("\nPrepared test dataset saved successfully!")
