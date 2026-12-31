import pandas as pd
import io
import re

csv_content = """id,name,join_date,email,phone
1,Alice,2023-01-01,alice@example.com,1234567890
2,Bob,2023-02-01,bob@example.com,0987654321
3,Charlie,2023-03-01,,0000000000
4,Alice,2023-01-01,alice@example.com,1234567890
5,David,2023-05-01,david@corp.com,invalid_phone"""

# Current logic simulation
df = pd.read_csv(io.StringIO(csv_content), on_bad_lines="skip", header=0)
print("Rows:", len(df))
print("Columns:", list(df.columns))
print("Duplicates (subset=['name', 'email', 'phone']):", df.duplicated(subset=['name', 'email', 'phone']).sum())

# Check email/phone invalid
invalid_emails = df['email'].apply(lambda x: 1 if pd.isna(x) or '@' not in str(x) or '.' not in str(x) else 0).sum()
print("Invalid emails:", invalid_emails)

