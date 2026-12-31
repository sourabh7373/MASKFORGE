import pandas as pd
import io

csv_content = """id,name,join_date,email,phone
1,Alice,2023-01-01,alice@example.com,1234567890
2,Bob,2023-02-01,bob@example.com,0987654321
3,Charlie,2023-03-01,,0000000000
4,Alice,2023-01-01,alice@example.com,1234567890
5,David,2023-05-01,invalid-email,invalid"""

# Simulate the exact parsing logic in main.py
df = pd.read_csv(io.BytesIO(csv_content.encode('utf-8')), header=0, skipinitialspace=True, engine='python')
df.columns = df.columns.str.strip()

print("Columns:", df.columns.tolist())
print("Row count:", len(df))
print("Duplicate count:", df.duplicated().sum())
print("Missing values (series):\n", df.isna().sum())
print("Total missing:", df.isna().sum().sum())
