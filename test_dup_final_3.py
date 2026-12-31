import pandas as pd
import io

csv_content = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,david@corp.com,invalid_phone'

df = pd.read_csv(io.StringIO(csv_content), skipinitialspace=True)
df.columns = df.columns.str.strip()

# What if it's counting duplicates on the whole row?
# Maybe the 'id' column was not parsed correctly and is not what I think it is?
print(df)
print(df.duplicated().sum())

# Check duplicates on all columns, but maybe strings have whitespace?
df = df.apply(lambda x: x.str.strip() if x.dtype == "object" else x)
print(df.duplicated().sum())

