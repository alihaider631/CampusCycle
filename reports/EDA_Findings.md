# CampusCycle – Exploratory Data Analysis (EDA) Findings

## 1. Project Overview

This report presents the Exploratory Data Analysis (EDA) performed on the Bike Sharing Demand dataset. The purpose is to understand the factors that influence bicycle rental demand through statistical analysis and visualizations.

The analysis uses Python, Pandas, NumPy, Matplotlib and Seaborn.

The dataset contains historical bicycle rental information, including date and time, weather conditions, temperature, humidity, wind speed and total rental counts.

---

## 2. Finding 1: Hourly Bicycle Rental Demand

**Research Question:** How does bicycle rental demand change throughout the day?

**Visualization:** `hourly_demand.png`

**Observation:** Rental demand varies considerably throughout the day. The highest average demand occurs at 5 PM, with approximately 468.77 rentals. The next highest demand occurs at 6 PM, with 430.86 rentals, followed by 8 AM with approximately 362.77 rentals. The lowest demand occurs at 4 AM, with approximately 6.41 rentals.

**Interpretation:** Morning and evening demand peaks may be associated with commuting and daily activities. The low demand during early morning hours suggests that bicycle usage is strongly influenced by time of day.

---

## 3. Finding 2: Seasonal Bicycle Rental Demand

**Research Question:** Which season has the highest average bicycle rental demand?

**Visualization:** `seasonal_demand.png`

**Average Rentals:**

| Season | Average Rentals |
|---|---:|
| Spring | 116.34 |
| Summer | 215.25 |
| Fall | 234.42 |
| Winter | 198.99 |

**Observation:** Fall has the highest average rental demand, while Spring has the lowest.

**Interpretation:** Bicycle rental demand varies across seasons. Seasonal conditions, temperature and weather may help explain these differences.

---

## 4. Finding 3: Working Days vs Non-working Days

**Research Question:** Does bicycle rental demand differ between working days and non-working days?

**Visualization:** `workingday_demand.png`

**Average Rentals:**

| Day Type | Average Rentals |
|---|---:|
| Non-working Day | 188.51 |
| Working Day | 193.01 |

**Observation:** Average demand is slightly higher on working days than on non-working days.

**Interpretation:** This small difference suggests that working days may contribute slightly more to bicycle rental demand, possibly due to commuting and other daily activities. However, working-day status alone does not fully explain rental demand.

---

## 5. Finding 4: Impact of Weather on Bicycle Rental Demand

**Research Question:** How do different weather conditions affect bicycle rental demand?

**Visualization:** `weather_demand.png`

**Average Rentals:**

| Weather Condition | Average Rentals |
|---|---:|
| Clear | 205.24 |
| Mist / Cloudy | 178.96 |
| Light Rain / Snow | 118.85 |
| Heavy Rain / Snow | 164.00 |

**Observation:** Clear weather has the highest average rental demand. Light rain or snow has the lowest average demand. Interestingly, the heavy rain/snow category has a higher average than the light rain/snow category.

**Interpretation:** Clear weather may encourage more people to use bicycles. However, demand does not decrease steadily across every weather category. The number of observations in each category may differ, so the heavy weather category's average should be interpreted cautiously.

---

## 6. Finding 5: Bicycle Rental Demand by Day of the Week

**Research Question:** Which days of the week have the highest average bicycle rental demand?

**Visualization:** `weekday_demand.png`

**Average Rentals:**

| Day | Average Rentals |
|---|---:|
| Sunday | 190.39 |
| Monday | 189.72 |
| Tuesday | 188.41 |
| Wednesday | 197.30 |
| Thursday | 197.84 |
| Friday | 196.67 |
| Saturday | 180.84 |

**Observation:** Thursday has the highest average rental demand, closely followed by Wednesday and Friday. Saturday has the lowest demand.

**Interpretation:** Demand remains relatively high from Wednesday through Friday. This suggests that bicycle usage may be influenced by both daily routines and leisure activities.

---

## 7. Finding 6: Monthly Bicycle Rental Demand

**Research Question:** How does average bicycle rental demand change across different months?

**Visualization:** `monthly_demand.png`

**Average Rentals:**

| Month | Average Rentals |
|---|---:|
| January | 90.37 |
| February | 110.00 |
| March | 148.17 |
| April | 184.16 |
| May | 219.46 |
| June | 242.03 |
| July | 235.33 |
| August | 234.12 |
| September | 233.81 |
| October | 227.70 |
| November | 193.68 |
| December | 175.61 |

**Observation:** June has the highest average bicycle rental demand, approximately 242.03 rentals. January has the lowest average demand, approximately 90.37 rentals.

**Interpretation:** Bicycle rental demand changes throughout the year. Demand increases from January toward June and remains relatively high during the summer and early fall months. Seasonal conditions and weather may help explain this pattern.

---

## 8. Finding 7: Relationship Between Temperature and Bicycle Rental Demand

**Research Question:** Is temperature associated with bicycle rental demand?

**Visualization:** `temperature_demand.png`

**Correlation:** +0.3945

**Observation:** The correlation value indicates a moderate positive relationship between temperature and bicycle rental demand.

**Interpretation:** As temperature increases, bicycle rental demand generally tends to increase. However, temperature alone does not determine rental demand because other factors also influence bicycle usage.

---

## 9. Finding 8: Relationship Between Humidity and Bicycle Rental Demand

**Research Question:** Is humidity associated with bicycle rental demand?

**Visualization:** `humidity_demand.png`

**Correlation:** -0.3174

**Observation:** The correlation value indicates a moderate negative relationship between humidity and bicycle rental demand.

**Interpretation:** As humidity increases, bicycle rental demand generally tends to decrease. This suggests that more humid conditions may be associated with lower bicycle usage.

---

## 10. Finding 9: Relationship Between Wind Speed and Bicycle Rental Demand

**Research Question:** Is wind speed associated with bicycle rental demand?

**Visualization:** `windspeed_demand.png`

**Correlation:** +0.1014

**Observation:** The correlation value indicates a very weak positive relationship between wind speed and bicycle rental demand.

**Interpretation:** Wind speed has a very weak linear association with rental demand. Therefore, it may not be a particularly useful indicator of demand on its own.

---

## 11. Finding 10: Correlation Analysis of Bicycle Rental Variables

**Research Question:** Which numerical variables have the strongest relationships with bicycle rental demand?

**Visualization:** `correlation_heatmap.png`

**Correlation with Total Rentals:**

| Variable | Correlation |
|---|---:|
| Registered | +0.9709 |
| Casual | +0.6904 |
| Hour | +0.4006 |
| Temperature | +0.3945 |
| Feels-like Temperature | +0.3898 |
| Humidity | -0.3174 |
| Year | +0.2604 |
| Month | +0.1669 |
| Season | +0.1634 |
| Wind Speed | +0.1014 |
| Weather | -0.1287 |

**Observation:** Registered rentals and casual rentals have the strongest positive correlations with total rentals. Among the other variables, hour and temperature have moderate positive relationships, while humidity has a moderate negative relationship.

**Interpretation:** Time of day, temperature and humidity are useful variables to investigate when understanding rental demand.

Registered and casual rentals are components of total rentals. Therefore, they must not be used as input features when predicting total demand because doing so would cause data leakage and produce misleading model results.

---

## 12. Overall EDA Conclusion

The Exploratory Data Analysis reveals that bicycle rental demand varies across different time periods and environmental conditions.

The major findings are:

1. Evening hours, particularly 5 PM, have the highest average rental demand.
2. Fall has the highest average seasonal demand.
3. Working days have slightly higher demand than non-working days.
4. Clear weather is associated with the highest average rental demand.
5. Thursday has the highest average demand among the days of the week.
6. June has the highest average monthly rental demand.
7. Temperature has a moderate positive relationship with rental demand.
8. Humidity has a moderate negative relationship with rental demand.
9. Wind speed has a very weak relationship with rental demand.

These findings demonstrate that bicycle rental demand is influenced by multiple factors rather than a single variable.

The EDA results also help identify useful features for the machine-learning model and provide a foundation for understanding demand patterns in the CampusCycle dashboard.

---

## 13. Machine Learning Model Evaluation

Following the EDA, a Linear Regression model was developed to predict bicycle rental demand.

A Dummy Regressor was used as a baseline model to compare the performance of Linear Regression against a simple reference prediction.

An 80/20 chronological train-test split was used to evaluate model performance.

### Model Performance

| Metric | Baseline Model | Linear Regression |
|---|---:|---:|
| MAE | 176.58 | 98.38 |
| RMSE | 233.93 | 131.27 |
| R² Score | -0.1558 | 0.6361 |

### Interpretation

- **MAE (Mean Absolute Error):** Linear Regression has an average absolute prediction error of approximately 98.38 rentals.
- **RMSE (Root Mean Squared Error):** The RMSE of 131.27 indicates the model's prediction error while giving greater weight to larger errors.
- **R² Score:** The model explains approximately 63.61% of the variation in rental demand on the test dataset.
- **Baseline Comparison:** Linear Regression reduces MAE by approximately 44.3% compared with the baseline model.

**Conclusion:** Linear Regression performs considerably better than the baseline model and provides a useful starting point for predicting bicycle rental demand. However, prediction errors remain, so the model should be treated as an estimation tool rather than a source of exact rental counts.

---

## 14. Connection to the CampusCycle Dashboard

The EDA and machine-learning findings are integrated into the CampusCycle interactive dashboard.

The dashboard provides:

- Key performance indicators showing overall rental statistics.
- Hourly, seasonal, weather, weekday and monthly demand charts.
- Temperature, humidity and wind speed analysis.
- Global filters for year, season and date range.
- A searchable, sortable and paginated rental records table.
- A machine-learning prediction workspace.
- An AI assistant that answers bicycle-sharing questions using retrieved information from reference documents.

These features allow users to explore historical bicycle rental patterns, examine the factors associated with demand and generate demand estimates.

---

## 15. Final Conclusion

The CampusCycle project demonstrates how data analysis, machine learning and interactive visualization can be combined to understand bicycle rental demand.

The EDA identified important demand patterns across time, seasons and environmental conditions. The Linear Regression model demonstrated better predictive performance than the baseline model. The React dashboard makes the findings accessible through interactive charts, filters, records and prediction tools.

The project provides a foundation for data-driven bicycle demand analysis and can help support better understanding of bicycle-sharing usage patterns and operational planning.