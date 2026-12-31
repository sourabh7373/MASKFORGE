import pandas as pd
import io

# If the first row was treated as header BUT the header row actually contains spaces like ' id'
# Let's try reading with strip of column names
csv_content = """ id, name, email, age, salary, phone, join_date, active
1, Alice, alice@gmail.com, 25, 45000, 9876543210, 2025-01-10, true
2, Bob, bob@gmail.com, 30, 50000, 9876543211, 2025-01-11, true
3, Charlie, charlie@gmail.com, 35, 55000, 9876543212, 2025-01-12, true
4, Alice, alice@gmail.com, 25, 45000, 9876543210, 2025-01-10, true
5, Eve, eve@gmail.com, 40, 60000, 9876543213, 2025-01-13, true
"""

# If Pandas sees " id" as a column name
df = pd.read_csv(io.StringIO(csv_content))
print("Columns before:", list(df.columns))

# Fixing it
df.columns = df.columns.str.strip()
print("Columns after:", list(df.columns))
print("Rows:", len(df))
