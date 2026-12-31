import pandas as pd
import io

# Simulate possible bad input
csv_content = """id, name, email, age, salary, phone, join_date, active
1, Alice, alice@gmail.com, 25, 45000, 9876543210, 2025-01-10, true
2, Bob, bob@gmail.com, 30, 50000, 9876543211, 2025-01-11, true
3, Charlie, charlie@gmail.com, 35, 55000, 9876543212, 2025-01-12, true
4, Alice, alice@gmail.com, 25, 45000, 9876543210, 2025-01-10, true
5, Eve, eve@gmail.com, 40, 60000, 9876543213, 2025-01-13, true
"""

# The columns seem to have leading spaces in my repro, but the prompt said column names were '1', 'Alice', ...
# This suggests header parsing failed and treated the first row of data as the header.
# Let's see if that explains the "4 rows" count.
df = pd.read_csv(io.StringIO(csv_content), header=None) # If header detection fails
print("Columns:", list(df.columns))
print("Rows:", len(df))
