
import pandas as pd

# Load the original training dataset
train_data = pd.read_csv("data/train.csv")

# Convert datetime column into proper datetime format
train_data["datetime"] = pd.to_datetime(train_data["datetime"])

# Extract useful date and time features
train_data["year"] = train_data["datetime"].dt.year
train_data["month"] = train_data["datetime"].dt.month
train_data["day"] = train_data["datetime"].dt.day
train_data["hour"] = train_data["datetime"].dt.hour
train_data["weekday"] = train_data["datetime"].dt.dayofweek
train_data["day_name"] = train_data["datetime"].dt.day_name()

# Identify weekends
train_data["is_weekend"] = (train_data["weekday"] >= 5).astype(int)

# Display the newly created features
print("UPDATED DATASET")
print(train_data.head())

print("\nUPDATED DATASET SHAPE")
print(train_data.shape)

print("\nUPDATED DATA TYPES")
print(train_data.dtypes)

# Save the prepared dataset
train_data.to_csv("data/processed_train.csv", index=False)

print("\nPrepared dataset saved successfully!")
