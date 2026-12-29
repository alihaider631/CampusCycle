import pandas as pd

train_data = pd.read_csv("data/train.csv")

print("FIRST FIVE RECORDS")
print(train_data.head())

print("\nDATASET SHAPE")
print(train_data.shape)

print("\nCOLUMN NAMES")
print(train_data.columns)

print("\nDATA TYPES")
print(train_data.dtypes)

print("\nMISSING VALUES")
print(train_data.isnull().sum())

print("\nSTATISTICAL SUMMARY")
print(train_data.describe())
print("\nDUPLICATE ROWS")
print(train_data.duplicated().sum())

print("\nUNIQUE VALUES IN CATEGORICAL COLUMNS")
print("Season:", train_data["season"].unique())
print("Weather:", train_data["weather"].unique())
print("Holiday:", train_data["holiday"].unique())
print("Working Day:", train_data["workingday"].unique())
print("\nDUPLICATE DATETIME VALUES")
print(train_data["datetime"].duplicated().sum())

print("\nCHECK TOTAL RENTALS")
print(
    (train_data["casual"] + train_data["registered"] == train_data["count"]).all()
)