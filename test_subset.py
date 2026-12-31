import pandas as pd
import io

csv_content = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,david@corp.com,invalid_phone'
df = pd.read_csv(io.StringIO(csv_content))

# Look at how the Python engine does it:
# duplicate_row_count = int(df.duplicated(subset=['name', 'email', 'phone']).sum())
# The csv has "name", "email", "phone". Yes.
print(df.duplicated(subset=['name', 'email', 'phone']).sum())

# Let's see the rows:
print(df.duplicated(subset=['name', 'email', 'phone']))
