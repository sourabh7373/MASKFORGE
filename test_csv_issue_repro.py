import pandas as pd
import io

# Simulate the exact scenario from prompt (5 rows in source, 4 rows reported)
# The CSV might have subtle issues with spaces or extra lines.
csv_content = """id, name, email, age, salary, phone, join_date, active
1, Alice, alice@gmail.com, 25, 45000, 9876543210, 2025-01-10, true
2, Bob, bob@gmail.com, 30, 50000, 9876543211, 2025-01-11, true
3, Charlie, charlie@gmail.com, 35, 55000, 9876543212, 2025-01-12, true
4, Alice, alice@gmail.com, 25, 45000, 9876543210, 2025-01-10, true
5, Eve, eve@gmail.com, 40, 60000, 9876543213, 2025-01-13, true
"""

# Try reading as is
df = pd.read_csv(io.StringIO(csv_content), on_bad_lines="skip")
print("Columns:", list(df.columns))
print("Rows:", len(df))
