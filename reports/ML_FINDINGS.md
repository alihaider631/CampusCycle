# Machine Learning Model Evaluation

## Model: Linear Regression

A Linear Regression model was developed to predict hourly bicycle rental demand using weather conditions, time-related features, and calendar information.

A chronological 80/20 train-test split was used to evaluate the model on later observations.

### Results

| Evaluation Metric | Baseline Model | Linear Regression |
|---|---:|---:|
| MAE | 176.58 | 98.38 |
| RMSE | 233.93 | 131.27 |
| R² Score | -0.156 | 0.636 |

### Interpretation

The Linear Regression model performed considerably better than the baseline model.

The MAE decreased by approximately 44.3%, while the RMSE also showed a substantial reduction.

The R² score of 0.636 indicates that the model explains approximately 63.6% of the variation in bicycle rental demand in the test dataset.

### Conclusion

Linear Regression provides a useful first predictive model for CampusCycle. Although its predictions can still be improved, it establishes a meaningful benchmark for future model development.