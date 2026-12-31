import pandas as pd
import io

# Dataset from prompt 11 test
csv_content = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,david@corp.com,invalid_phone'

# Load it
df = pd.read_csv(io.StringIO(csv_content), skipinitialspace=True)
df.columns = df.columns.str.strip()

# Check duplicates again
print("Duplicates subset ['name', 'email', 'phone']:", df.duplicated(subset=['name', 'email', 'phone']).sum())
# print("Duplicates complete:", df.duplicated().sum())

# Wait, the test uses: 
# expect(p.duplicateCount).toBe(1); 
# Why did it return 0 in Terminal 8?
# Let's check if there are any subtle whitespace issues.
print(df.columns)
print(df['name'].values)
print(df['email'].values)
print(df['phone'].values)
