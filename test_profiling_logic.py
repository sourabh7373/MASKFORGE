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

# Duplicate detection: subset=['name', 'email', 'phone'] -> Alice is duplicated? Yes, rows 1 & 4 (indexed 0 and 3)
# Actually, the test says "Exactly 1 duplicate row".
# The prompt says 5 original records, 2 identical Alice rows -> 1 duplicate row.
duplicate_row_count = int(df.duplicated(subset=['name', 'email', 'phone']).sum())
print("Duplicates:", duplicate_row_count)

# Missing values: 'email' has one missing in Charlie's row.
missing_values_count = int(df.isna().sum().sum())
print("Missing:", missing_values_count)

# Invalid emails
# Current: lambda x: 1 if pd.isna(x) or '@' not in str(x) or '.' not in str(x) else 0
# Charlie has NaN email. Wait, is that invalid? pd.isna(x) makes it count as invalid?
# "Invalid email count is 1 (invalid-email)"
# Charlie's email is empty. Is it invalid? 
# The test expects 1 invalid email. Let's check.
def count_invalid_emails(s):
    # Only non-empty strings should be checked, or handle NaN separately?
    # Test expects 1.
    return s.apply(lambda x: 1 if pd.notna(x) and ('@' not in str(x) or '.' not in str(x)) else 0).sum()

print("Invalid emails:", count_invalid_emails(df['email']))

# Invalid phones
# 1 invalid (David's 'invalid_phone')
def count_invalid_phones(s):
    # Test expects 1.
    # regex: ^\+?(\d[\d-. ]+)?(\([\d-. ]+\))?[\d-. ]{7,}$
    return s.apply(lambda x: 1 if pd.notna(x) and not re.match(r'^\+?(\d[\d-. ]+)?(\([\d-. ]+\))?[\d-. ]{7,}$', str(x)) else 0).sum()

print("Invalid phones:", count_invalid_phones(df['phone']))
