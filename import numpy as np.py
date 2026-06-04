import numpy as np
import pandas as pd

# 1. Create a messy dataset using Pandas
# We use NumPy's 'np.nan' to simulate a missing value in the data
data = {
    "Product": ["Laptop", "Mouse", "Monitor", "Keyboard"],
    "Price": [1200, 25, np.nan, 80],  # Monitor price is missing
    "Quantity": [3, 10, 2, 5],
}

# Turn the raw data into a structured Pandas DataFrame (spreadsheet)
df = pd.DataFrame(data)
print("--- Original Data ---")
print(df)

# 2. Clean the data using Pandas and NumPy
# Calculate the average price of the available products using Pandas
average_price = df["Price"].mean()

# Replace the missing (NaN) value with that average price
df["Price"] = df["Price"].fillna(average_price)

# 3. Perform a mathematical calculation
# Multiply the columns together to get total revenue per product
df["Total_Revenue"] = df["Price"] * df["Quantity"]

print("\n--- Cleaned & Calculated Data ---")
print(df)

