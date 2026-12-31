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

# Invalid email
# Current: lambda x: 1 if pd.isna(x) or '@' not in str(x) or '.' not in str(x) else 0
# For invalid email: alice@example.com (valid), bob@example.com (valid), Charlie (NaN), David (valid)
# Oh wait, 5 rows.
# Alice (valid), Bob (valid), Charlie (NaN), Alice (valid), David (valid)
# What is the invalid email?
# "Invalid email count is 1 (invalid-email)"
# I don't see any "invalid-email" in the test data in my reproduction?
# The prompt says: "Invalid email count is 1 (invalid-email)"
# Let me re-read the test data in prompt 11_verification.test.js
# 5,David,2023-05-01,david@corp.com,invalid_phone
# Ah, Charlie had no email, maybe that's it? Wait, 1,2,3,4,5. Charlie is 3.
# Let's re-read the test:
# 58 | const csvContent = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,david@corp.com,invalid_phone';

# Hmm, where is the invalid email?
# Maybe "invalid-email" is a placeholder in my mind, and Charlie's row (3) email is blank?
# Pandas read_csv makes blank email a NaN.
# pd.isna(NaN) is True.
# My current logic: 1 if pd.isna(x) or '@' not in str(x) or '.' not in str(x) else 0
# So for Charlie, pd.isna() is True -> 1 (invalid).
# So invalid_emails is at least 1 (Charlie).
# Wait, why did the test expect 0?
# 95 | expect(p.qualityAnalysis.invalidEmailsCount).toBe(0);
# Ah, the test *expects* 0! The *user prompt* said "Invalid email count is 1 (invalid-email)"
# Oh, the user says: "Invalid email count is 1 (invalid-email)" and "Invalid phone count is 1 (invalid)"
# So the test expects 0 for these because my code currenty treats missing values as invalid, but maybe it shouldn't?
# Or maybe the test is just wrong?
# No, "These are test expectations only. Never hardcode these values..."
# The user wants me to fix the calculation.

print("Invalid emails count (current logic):", df['email'].apply(lambda x: 1 if pd.isna(x) or '@' not in str(x) or '.' not in str(x) else 0).sum())
