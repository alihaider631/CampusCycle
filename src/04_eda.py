
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Load prepared training dataset
data = pd.read_csv("data/processed_train.csv")

# Calculate average bicycle rentals for each hour
hourly_demand = data.groupby("hour")["count"].mean().reset_index()

# Create hourly demand chart
plt.figure(figsize=(10, 5))

sns.lineplot(
    data=hourly_demand,
    x="hour",
    y="count",
    marker="o"
)

plt.title("Average Bicycle Rentals by Hour")
plt.xlabel("Hour of the Day")
plt.ylabel("Average Bicycle Rentals")
plt.xticks(range(0, 24))
plt.grid(True)

# Save chart
plt.savefig("visualizations/hourly_demand.png")

plt.show()

print("Hourly demand analysis completed!")
print(hourly_demand)

# Average bicycle rentals by season

season_demand = data.groupby("season")["count"].mean().reset_index()

season_names = {
    1: "Spring",
    2: "Summer",
    3: "Fall",
    4: "Winter"
}

season_demand["season"] = season_demand["season"].map(season_names)

plt.figure(figsize=(9, 5))

sns.barplot(
    data=season_demand,
    x="season",
    y="count"
)

plt.title("Average Bicycle Rentals by Season")
plt.xlabel("Season")
plt.ylabel("Average Bicycle Rentals")

plt.savefig("visualizations/seasonal_demand.png")

plt.show()

print("\nAVERAGE RENTALS BY SEASON")
print(season_demand)

# Average bicycle rentals: working days vs weekends

day_demand = data.groupby("workingday")["count"].mean().reset_index()

day_names = {
    0: "Non-working Day",
    1: "Working Day"
}

day_demand["day_type"] = day_demand["workingday"].map(day_names)

plt.figure(figsize=(8, 5))

sns.barplot(
    data=day_demand,
    x="day_type",
    y="count"
)

plt.title("Average Bicycle Rentals: Working Days vs Non-working Days")
plt.xlabel("Day Type")
plt.ylabel("Average Bicycle Rentals")

plt.savefig("visualizations/workingday_demand.png")

plt.show()

print("\nAVERAGE RENTALS BY DAY TYPE")
print(day_demand[["day_type", "count"]])
# Average bicycle rentals by weather condition
weather_demand = data.groupby("weather")["count"].mean().reset_index()

weather_names = {
    1: "Clear",
    2: "Mist / Cloudy",
    3: "Light Rain / Snow",
    4: "Heavy Rain / Snow"
}

weather_demand["weather"] = weather_demand["weather"].map(weather_names)

plt.figure(figsize=(10, 5))

sns.barplot(
    data=weather_demand,
    x="weather",
    y="count"
)

plt.title("Average Bicycle Rentals by Weather Condition")
plt.xlabel("Weather Condition")
plt.ylabel("Average Bicycle Rentals")
plt.xticks(rotation=15)

plt.savefig("visualizations/weather_demand.png")
plt.show()

print("\nAVERAGE RENTALS BY WEATHER")
print(weather_demand)
# Average bicycle rentals by day of the week
weekday_demand = data.groupby("day_name")["count"].mean().reindex([
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday", "Sunday"
])

plt.figure(figsize=(10, 5))

sns.barplot(
    x=weekday_demand.index,
    y=weekday_demand.values
)

plt.title("Average Bicycle Rentals by Day of the Week")
plt.xlabel("Day of the Week")
plt.ylabel("Average Bicycle Rentals")
plt.xticks(rotation=30)

plt.savefig("visualizations/weekday_demand.png")
plt.show()

print("\nAVERAGE RENTALS BY WEEKDAY")
print(weekday_demand)
# Average bicycle rentals by month
monthly_demand = data.groupby("month")["count"].mean().reset_index()

month_names = {
    1: "Jan", 2: "Feb", 3: "Mar",
    4: "Apr", 5: "May", 6: "Jun",
    7: "Jul", 8: "Aug", 9: "Sep",
    10: "Oct", 11: "Nov", 12: "Dec"
}

monthly_demand["month"] = monthly_demand["month"].map(month_names)

plt.figure(figsize=(11, 5))

sns.lineplot(
    data=monthly_demand,
    x="month",
    y="count",
    marker="o"
)

plt.title("Average Bicycle Rentals by Month")
plt.xlabel("Month")
plt.ylabel("Average Bicycle Rentals")

plt.savefig("visualizations/monthly_demand.png")
plt.show()

print("\nAVERAGE RENTALS BY MONTH")
print(monthly_demand)
# Relationship between temperature and bicycle rentals
plt.figure(figsize=(10, 5))

sns.scatterplot(
    data=data,
    x="temp",
    y="count",
    alpha=0.4
)

plt.title("Temperature vs Bicycle Rental Demand")
plt.xlabel("Temperature")
plt.ylabel("Number of Bicycle Rentals")

plt.savefig("visualizations/temperature_demand.png")
plt.show()

print("\nCORRELATION BETWEEN TEMPERATURE AND RENTALS")
print(data["temp"].corr(data["count"]))
# Relationship between humidity and bicycle rentals
plt.figure(figsize=(10, 5))

sns.scatterplot(
    data=data,
    x="humidity",
    y="count",
    alpha=0.4
)

plt.title("Humidity vs Bicycle Rental Demand")
plt.xlabel("Humidity")
plt.ylabel("Number of Bicycle Rentals")

plt.savefig("visualizations/humidity_demand.png")
plt.show()

print("\nCORRELATION BETWEEN HUMIDITY AND RENTALS")
print(data["humidity"].corr(data["count"]))
# Relationship between wind speed and bicycle rentals
plt.figure(figsize=(10, 5))

sns.scatterplot(
    data=data,
    x="windspeed",
    y="count",
    alpha=0.4
)

plt.title("Wind Speed vs Bicycle Rental Demand")
plt.xlabel("Wind Speed")
plt.ylabel("Number of Bicycle Rentals")

plt.savefig("visualizations/windspeed_demand.png")
plt.show()

print("\nCORRELATION BETWEEN WIND SPEED AND RENTALS")
print(data["windspeed"].corr(data["count"]))
# Correlation heatmap
numeric_data = data.select_dtypes(include="number")

correlation_matrix = numeric_data.corr()

plt.figure(figsize=(12, 9))

sns.heatmap(
    correlation_matrix,
    annot=True,
    cmap="coolwarm",
    fmt=".2f",
    linewidths=0.5
)

plt.title("Correlation Heatmap of Bicycle Rental Dataset")

plt.savefig("visualizations/correlation_heatmap.png")
plt.show()

print("\nCORRELATION WITH RENTAL COUNT")
print(correlation_matrix["count"].sort_values(ascending=False))