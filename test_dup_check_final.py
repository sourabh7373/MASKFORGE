import pandas as pd
import io

# Dataset from prompt 11 test
csv_content = 'id,name,join_date,email,phone\n1,Alice,2023-01-01,alice@example.com,1234567890\n2,Bob,2023-02-01,bob@example.com,0987654321\n3,Charlie,2023-03-01,,0000000000\n4,Alice,2023-01-01,alice@example.com,1234567890\n5,David,2023-05-01,david@corp.com,invalid_phone'

df = pd.read_csv(io.StringIO(csv_content), skipinitialspace=True)
df.columns = df.columns.str.strip()

# What if 'id' is causing it not to be a duplicate row?
# 'id' values are 1 and 4, which are different.
# "duplicate row" often implies the whole row, but here row 1 and 4 only differ by id.
# Maybe I should drop 'id' before checking duplicates?

# Check duplicate count excluding 'id' column
df_subset = df.drop(columns=['id'])
print("Duplicates excluding id:", df_subset.duplicated().sum())

# My code was:
# duplicate_row_count = int(df.duplicated().sum()) 
# Yes, if 'id' is different, they are not complete duplicates!
