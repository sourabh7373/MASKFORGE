import pandas as pd
import io
import re

# Dataset from prompt 11 test
csv_content = """id,name,join_date,email,phone
1,Alice,2023-01-01,alice@example.com,1234567890
2,Bob,2023-02-01,bob@example.com,0987654321
3,Charlie,2023-03-01,,0000000000
4,Alice,2023-01-01,alice@example.com,1234567890
5,David,2023-05-01,david@corp.com,invalid_phone"""

# Load it
df = pd.read_csv(io.StringIO(csv_content), skipinitialspace=True)
df.columns = df.columns.str.strip()

# Current logic: 
# duplicate_row_count = int(df.duplicated(subset=['name', 'email', 'phone']).sum())
# The test expects 0 duplicates for the CSV above?
# Let's check:
# 1, Alice, alice@example.com, 1234567890
# 4, Alice, alice@example.com, 1234567890
# That is definitely a duplicate row.
# Why does the test expect 0?
# Maybe the test content changed?
# 58 | const csvContent = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,david@corp.com,invalid_phone';

print("Duplicates:", df.duplicated(subset=['name', 'email', 'phone']).sum())
