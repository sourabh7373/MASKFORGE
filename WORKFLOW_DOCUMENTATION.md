# WORKFLOW_DOCUMENTATION.md — MASKFORGE End-to-End Data Processing Workflow

## Overview
The MASKFORGE Data Processing Workflow enables users to select a project, upload or connect a dataset, validate PII column detection, and execute an automated masking and sanitization operation.

## Workflow Steps
1. **Project Selection**: Choose an existing project workspace or create a new one.
2. **Dataset Connection**: Upload a CSV/JSON file or link a database source.
3. **Column Validation**: Automatically scan and categorize PII columns (Names, Emails, Phones, Credit Cards).
4. **Processing Execution**: Trigger asynchronous data masking (`POST /api/v1/processing/start`).
5. **Progress & Completion**: Track real-time progress percentage, rows processed, and success state updates.
