import type { PublicQuestion } from '../../types';

/**
 * 5 diagnostic questions for Pandas & DataFrames (pd-q1 .. pd-q5).
 * Progresses from easy (q1, q2) -> medium (q3, q4) -> hard (q5).
 * Contains ZERO answer keys, rubric keywords, or explanations.
 */
export const PANDAS_DIAGNOSTIC_QUESTIONS: PublicQuestion[] = [
  {
    id: 'pd-q1',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 1,
    stageLabel: 'Basic Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'High-Value Paid Orders Mask',
    scenario:
      'An e-commerce analyst wants to isolate completed transactions that qualify for free express shipping. The `orders` DataFrame holds 6 recent checkout records with status and order amount in dollars.',
    prompt: 'How many rows does the filtered DataFrame `high_paid` contain after running the code snippet?',
    codeSnippet:
      "high_paid = orders[(orders['status'] == 'paid') & (orders['amount'] >= 100)]\nlen(high_paid)",
    questionType: 'code_output',
    options: ['1', '2', '3', '4'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'orders',
          columns: ['order_id', 'status', 'amount'],
          rows: [
            ['O-101', 'paid', 120],
            ['O-102', 'pending', 180],
            ['O-103', 'paid', 85],
            ['O-104', 'paid', 100],
            ['O-105', 'refunded', 210],
            ['O-106', 'paid', 240],
          ],
        },
      ],
      note: 'Filter condition uses strict equality on status and >= on amount.',
    },
    accessibleDescription:
      'Orders table with 6 rows containing order_id, status, and amount columns ranging from 85 to 240.',
    hints: [
      'Check both conditions independently for each row before combining them with &.',
      'The comparison amount >= 100 includes rows whose amount is exactly 100.',
      'Only rows where status is paid AND amount is 100 or more survive the mask.',
    ],
  },
  {
    id: 'pd-q2',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 2,
    stageLabel: 'Missing Data Audit',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Clinic Vitals Null Summary',
    scenario:
      'Before plotting blood-pressure trends for a neighborhood clinic, a data intern inspects missing entries in the `vitals` DataFrame. Blank cells represent `NaN` values recorded when a nurse skipped a measurement.',
    prompt: 'What does `vitals.isna().sum()` return for the `bp_sys` column?',
    codeSnippet: "vitals.isna().sum()",
    questionType: 'multiple_choice',
    options: ['1', '2', '3', '4'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'vitals',
          columns: ['patient_id', 'temp_c', 'bp_sys', 'pulse'],
          rows: [
            ['P-01', 36.8, 118, 72],
            ['P-02', 37.2, null, 80],
            ['P-03', null, 130, 76],
            ['P-04', 36.6, null, null],
            ['P-05', 37.0, 122, 68],
          ],
        },
      ],
      note: 'Null entries are stored as NaN in pandas.',
    },
    accessibleDescription:
      'Clinic vitals DataFrame with 5 patient rows and missing null entries in temp_c, bp_sys, and pulse columns.',
    hints: [
      'isna() converts every cell into True if it is NaN and False otherwise.',
      'By default, sum() operates down each column (axis=0), counting True as 1.',
      'Scan only the bp_sys column and count the blank/null entries.',
    ],
  },
  {
    id: 'pd-q3',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 3,
    stageLabel: 'Group Aggregation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'West Region Ticket Revenue',
    scenario:
      'A concert promoter tracks ticket sales across three regions in the `tickets` DataFrame. She wants to compute total revenue specifically for the West region after grouping by `region`.',
    prompt: 'What numeric value does `totals.loc["West"]` return?',
    codeSnippet:
      "totals = tickets.groupby('region')['revenue'].sum()\ntotals.loc['West']",
    questionType: 'numerical',
    numericUnit: 'dollars',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'tickets',
          columns: ['show_id', 'region', 'revenue'],
          rows: [
            ['S-1', 'West', 420],
            ['S-2', 'East', 350],
            ['S-3', 'West', 580],
            ['S-4', 'North', 290],
            ['S-5', 'West', 250],
            ['S-6', 'East', 410],
          ],
        },
      ],
    },
    accessibleDescription:
      'Tickets table with 6 shows across West, East, and North regions and their corresponding revenue values.',
    hints: [
      'Group rows that share the exact same region label.',
      'Select only rows where region equals West and list their revenue values.',
      'Add the three West revenue entries together to get the grouped sum.',
    ],
  },
  {
    id: 'pd-q4',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 4,
    stageLabel: 'Merge Strategy',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Loyalty Roster vs. Recent Orders',
    scenario:
      'A retention manager has a `members` table listing every loyalty member and a `orders_q1` table listing Q1 purchases. She wants a single report that keeps EVERY member—even those who placed zero orders—and flags which members have no matching order row.',
    prompt: 'Which `pd.merge()` call best fulfills her reporting requirement?',
    questionType: 'scenario_mcq',
    options: [
      "pd.merge(members, orders_q1, on='member_id', how='left', indicator=True)",
      "pd.merge(members, orders_q1, on='member_id', how='inner', indicator=True)",
      "pd.merge(members, orders_q1, on='member_id', how='right', indicator=True)",
      "pd.concat([members, orders_q1], axis=0, ignore_index=True)",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'members',
          columns: ['member_id', 'tier'],
          rows: [
            ['M-1', 'Gold'],
            ['M-2', 'Silver'],
            ['M-3', 'Gold'],
            ['M-4', 'Bronze'],
          ],
        },
        {
          name: 'orders_q1',
          columns: ['order_id', 'member_id', 'total'],
          rows: [
            ['Q-10', 'M-1', 90],
            ['Q-11', 'M-3', 45],
            ['Q-12', 'M-9', 60],
          ],
        },
      ],
      note: 'M-2 and M-4 have no Q1 order; M-9 is a guest order not in members.',
    },
    accessibleDescription:
      'Two tables: members with M-1 through M-4, and orders_q1 with orders for M-1, M-3, and non-member M-9.',
    hints: [
      'Decide which table must stay completely intact in the output.',
      'An inner join drops unmatched members; a right join drops M-2 and M-4 while keeping guest M-9.',
      'Adding indicator=True appends a _merge column marking left_only vs both rows.',
    ],
  },
  {
    id: 'pd-q5',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'hard',
    isInitial: true,
    initialOrder: 5,
    stageLabel: 'End-to-End Pipeline',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Preparing Dirty Invoice Data for Median Reporting',
    scenario:
      'A finance team exported `raw_invoices` from a legacy billing app. It contains duplicate `invoice_id` rows, currency strings like `"$1,250.00"` stored as `object` dtype, missing amounts, and one extreme corporate outlier. Before reporting regional median invoice values, you must order the pandas pipeline steps safely.',
    prompt: 'Arrange these four pandas steps into the safest execution order.',
    questionType: 'ordering',
    orderingItems: [
      "Compute regional summary using df.groupby('region')['amount'].median()",
      "Convert cleaned strings with pd.to_numeric(..., errors='coerce') after stripping '$' and ','",
      "Drop rows missing critical 'region' or 'amount' values after auditing null counts",
      "Remove duplicate invoice records with df.drop_duplicates(subset=['invoice_id'], keep='first')",
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Invoice Cleaning Pipeline',
      items: [
        'Parse currency strings to numeric',
        'Deduplicate invoice_id rows',
        'Audit and drop null amounts/regions',
        'Aggregate regional median',
      ],
      constraints: [
        'Duplicates must be removed before parsing/aggregating so repeated invoices never distort counts or medians.',
        'Currency strings must be converted to numeric dtype before numeric missingness checks or median math.',
        'Null checks must run after errors="coerce" because malformed strings become NaN during conversion.',
        'Final summary aggregation runs only after the table is clean and typed.',
      ],
    },
    accessibleDescription:
      'Four pipeline stages for cleaning legacy invoice records before calculating regional median values.',
    hints: [
      'Deduplication prevents counting the same invoice twice right from the start.',
      'Converting strings with errors="coerce" can introduce new NaN values from malformed text.',
      'Aggregation belongs at the very end, once missing and invalid values are handled.',
    ],
  },
];

/**
 * 50 practice questions for Pandas & DataFrames (pd-p01 .. pd-p50).
 * EXACT difficulty distribution: 15 easy, 20 medium, 15 hard.
 * Concepts: filtering (8), missing-values (7), sorting (7), grouping (7),
 *           aggregation (7), joining (7), data-analysis (7).
 */
export const PANDAS_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= FILTERING (pd-p01 .. pd-p08: 3 easy, 3 medium, 2 hard) =================
  {
    id: 'pd-p01',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Selecting Rows with .isin()',
    scenario:
      'A logistics coordinator wants all shipments destined for either `"Austin"` or `"Denver"` from the `shipments` DataFrame.',
    prompt: 'Which expression cleanly filters for rows where `city` is Austin or Denver?',
    questionType: 'multiple_choice',
    options: [
      "shipments[shipments['city'].isin(['Austin', 'Denver'])]",
      "shipments[shipments['city'] == ['Austin', 'Denver']]",
      "shipments[shipments['city'] in ('Austin', 'Denver')]",
      "shipments.loc[['Austin', 'Denver']]",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'shipments',
          columns: ['ship_id', 'city', 'weight_kg'],
          rows: [
            ['SH-1', 'Austin', 12],
            ['SH-2', 'Seattle', 8],
            ['SH-3', 'Denver', 15],
            ['SH-4', 'Boston', 5],
            ['SH-5', 'Austin', 9],
          ],
        },
      ],
    },
    accessibleDescription:
      'Shipments table showing 5 rows with ship_id, city, and weight_kg across Austin, Seattle, Denver, and Boston.',
    hints: [
      'Python\'s `in` keyword cannot broadcast element-wise over a pandas Series.',
      'Comparing a Series directly to a Python list raises a length or truth-value error.',
      'Look for the vectorized Series membership method built for checking multiple labels.',
    ],
  },
  {
    id: 'pd-p02',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Positional Slicing with .iloc',
    scenario:
      'A teacher inspects the `scores` DataFrame (indexed 0 to 4) and wants the first three rows and only the `name` and `math` columns using integer positions.',
    prompt: 'How many rows does `scores.iloc[0:3, 0:2]` return?',
    codeSnippet: "subset = scores.iloc[0:3, 0:2]\nlen(subset)",
    questionType: 'code_output',
    options: ['2', '3', '4', 'Raises IndexError'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'scores',
          columns: ['name', 'math', 'science'],
          rows: [
            ['Ava', 88, 91],
            ['Ben', 74, 82],
            ['Cara', 95, 89],
            ['Devon', 67, 78],
            ['Eli', 81, 85],
          ],
        },
      ],
    },
    accessibleDescription:
      'Scores DataFrame with 5 student rows and columns name, math, and science.',
    hints: [
      '.iloc uses Python positional slicing rules rather than label slicing.',
      'In positional slicing [start:stop], the stop index is excluded.',
      'Count positions 0, 1, and 2.',
    ],
  },
  {
    id: 'pd-p03',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Single-Condition Threshold Filter',
    scenario:
      'A store manager tracks perishable inventory in `items` and flags every item with fewer than 10 units left in stock for reordering.',
    prompt: 'Which expression returns all rows needing a reorder?',
    questionType: 'scenario_mcq',
    options: [
      "items[items['stock'] < 10]",
      "items[items['stock'] <= 10]",
      "items.filter(items['stock'] < 10)",
      "items['stock' < 10]",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'items',
          columns: ['sku', 'name', 'stock'],
          rows: [
            ['A1', 'Milk', 6],
            ['A2', 'Bread', 10],
            ['A3', 'Eggs', 3],
            ['A4', 'Apples', 18],
          ],
        },
      ],
    },
    accessibleDescription:
      'Inventory table showing Milk (6), Bread (10), Eggs (3), and Apples (18).',
    hints: [
      '"Fewer than 10" means strictly less than 10, excluding Bread at 10.',
      'df.filter() filters column/row labels, not cell values.',
      'Boolean indexing wraps the Series comparison inside brackets on the DataFrame.',
    ],
  },
  {
    id: 'pd-p04',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Boolean Precedence',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Debugging Compound Boolean Masks',
    scenario:
      'A junior analyst tries to filter `employees` for engineers earning at least 95k, but Python throws a `TypeError` or `ValueError` on their line of code.',
    prompt: 'Select ALL reasons the snippet fails and how to fix it properly.',
    codeSnippet: "df = employees[employees['dept'] == 'Eng' & employees['salary'] >= 95000]",
    questionType: 'multi_select',
    options: [
      "Bitwise '&' binds tighter than '==' and '>=', so each comparison must be wrapped in parentheses",
      "The corrected mask is employees[(employees['dept'] == 'Eng') & (employees['salary'] >= 95000)]",
      "Pandas requires the Python keyword 'and' instead of '&' for Series comparisons",
      "String comparisons inside DataFrame brackets must always use .query()",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'employees',
          columns: ['emp_id', 'dept', 'salary'],
          rows: [
            ['E1', 'Eng', 105000],
            ['E2', 'Sales', 98000],
            ['E3', 'Eng', 88000],
            ['E4', 'Eng', 95000],
          ],
        },
      ],
    },
    accessibleDescription:
      'Employees table with 4 rows showing emp_id, dept, and salary for Engineering and Sales staff.',
    hints: [
      'In Python operator precedence, bitwise & executes before == or >=.',
      'Python\'s `and` keyword fails on Series with "The truth value of a Series is ambiguous".',
      'Check which two statements accurately diagnose and fix the expression.',
    ],
  },
  {
    id: 'pd-p05',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Label vs Position',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Inclusive Label Slicing with .loc',
    scenario:
      'The `daily_log` DataFrame uses custom string labels (`"Mon"`, `"Tue"`, `"Wed"`, `"Thu"`, `"Fri"`) as its index. You slice with `.loc["Tue":"Thu"]`.',
    prompt: 'How many rows are returned by `daily_log.loc["Tue":"Thu"]`?',
    codeSnippet: "window = daily_log.loc['Tue':'Thu']\nlen(window)",
    questionType: 'code_output',
    options: ['1', '2', '3', '4'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'daily_log',
          columns: ['index', 'visits', 'signups'],
          rows: [
            ['Mon', 120, 8],
            ['Tue', 145, 11],
            ['Wed', 132, 9],
            ['Thu', 160, 14],
            ['Fri', 190, 18],
          ],
        },
      ],
    },
    accessibleDescription:
      'Daily log DataFrame indexed Mon through Fri with visits and signups counts.',
    hints: [
      'Unlike .iloc, .loc slices by label rather than integer position.',
      'Label-based slicing in pandas includes BOTH the start label and the stop label.',
      'Count Tue, Wed, and Thu.',
    ],
  },
  {
    id: 'pd-p06',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'String & Query Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Using .query() with Column Spaces',
    scenario:
      'A product analyst loads an Excel export whose column is literally named `unit price` (with a space). She wants to filter rows where `unit price > 50` using `.query()`.',
    prompt: 'Which `.query()` call runs without raising a `SyntaxError`?',
    questionType: 'multiple_choice',
    options: [
      "df.query('`unit price` > 50')",
      "df.query('unit price > 50')",
      "df.query('[unit price] > 50')",
      "df.query('\"unit price\" > 50')",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'products',
          columns: ['sku', 'unit price', 'category'],
          rows: [
            ['P1', 35, 'Office'],
            ['P2', 75, 'Tech'],
            ['P3', 50, 'Home'],
            ['P4', 120, 'Tech'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Products table whose second column header contains a space: unit price.',
    hints: [
      'Inside .query(), double quotes denote string literals, not column names.',
      'Square brackets are not used for quoting column names in pandas query expressions.',
      'Pandas query syntax uses backticks (`...`) to reference columns with spaces.',
    ],
  },
  {
    id: 'pd-p07',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Negation & Missing Values',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Negating a Condition When NaNs Exist',
    scenario:
      'In a support queue DataFrame `tickets`, the `priority` column contains `"high"`, `"low"`, `"medium"`, and two `NaN` values. An engineer writes `tickets[~(tickets["priority"] == "low")]` to exclude low-priority tickets.',
    prompt: 'How many rows are returned, and why?',
    codeSnippet: "out = tickets[~(tickets['priority'] == 'low')]\nlen(out)",
    questionType: 'scenario_mcq',
    options: [
      '5 rows — NaN == "low" evaluates to False, so negating it turns NaN rows into True',
      '3 rows — pandas automatically drops NaN rows whenever a negation operator (~) is used',
      '4 rows — only the first NaN row is kept in the negated mask',
      'Raises ValueError because ~ cannot be applied to a Series created from NaN values',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'tickets',
          columns: ['id', 'priority'],
          rows: [
            ['T1', 'high'],
            ['T2', 'low'],
            ['T3', null],
            ['T4', 'medium'],
            ['T5', null],
            ['T6', 'high'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Tickets table with 6 rows: high, low, null, medium, null, high.',
    hints: [
      'Evaluate `tickets["priority"] == "low"` first for every row, including the NaN rows.',
      'In NumPy/pandas object comparisons, NaN == "low" produces False (not NaN).',
      'Applying `~` flips False to True, keeping both non-low strings and NaN rows.',
    ],
  },
  {
    id: 'pd-p08',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'filtering',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Chained Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Filtering with OR, Negation, and Numeric Threshold',
    scenario:
      'A fraud analyst reviews `txns` and selects rows matching `((country != "US") | (amount >= 500)) & (~is_verified)`.',
    prompt: 'What is the total sum of `amount` for the rows selected by the mask?',
    codeSnippet:
      "mask = ((txns['country'] != 'US') | (txns['amount'] >= 500)) & (~txns['is_verified'])\ntxns.loc[mask, 'amount'].sum()",
    questionType: 'numerical',
    numericUnit: 'dollars',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'txns',
          columns: ['id', 'country', 'amount', 'is_verified'],
          rows: [
            ['X1', 'US', 600, 'False'],
            ['X2', 'UK', 120, 'False'],
            ['X3', 'UK', 800, 'True'],
            ['X4', 'US', 200, 'False'],
            ['X5', 'CA', 300, 'False'],
            ['X6', 'US', 700, 'True'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Transactions table with 6 rows showing id, country, amount, and boolean is_verified flag.',
    hints: [
      'First eliminate every row where is_verified is true (X3 and X6).',
      'Among the remaining rows (X1, X2, X4, X5), keep those where country != US OR amount >= 500.',
      'Sum the amounts of X1, X2, and X5.',
    ],
  },

  // ================= MISSING VALUES (pd-p09 .. pd-p15: 2 easy, 3 medium, 2 hard) =================
  {
    id: 'pd-p09',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Handling Nulls',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Counting Rows Kept After dropna()',
    scenario:
      'A survey table `responses` records age, city, and rating. Running `responses.dropna()` with default arguments removes any row containing at least one `NaN`.',
    prompt: 'How many rows remain in `responses.dropna()`?',
    codeSnippet: "len(responses.dropna())",
    questionType: 'code_output',
    options: ['1', '2', '3', '4'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'responses',
          columns: ['user', 'age', 'city', 'rating'],
          rows: [
            ['U1', 24, 'NYC', 5],
            ['U2', null, 'LA', 4],
            ['U3', 31, 'NYC', 3],
            ['U4', 29, null, 5],
            ['U5', 40, 'Chicago', null],
          ],
        },
      ],
    },
    accessibleDescription:
      'Survey responses table with 5 rows; U2, U4, and U5 each contain one null cell.',
    hints: [
      'Default dropna() uses how="any", meaning a single null drops the whole row.',
      'Check each row from U1 to U5 for any missing value.',
      'Only completely populated rows survive.',
    ],
  },
  {
    id: 'pd-p10',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Handling Nulls',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Filtering Non-Null Emails with notna()',
    scenario:
      'Before dispatching a release announcement, a developer wants only rows in `users` where `email` is present (not `NaN`).',
    prompt: 'Which snippet returns only users with a non-missing email address?',
    questionType: 'multiple_choice',
    options: [
      "users[users['email'].notna()]",
      "users[users['email'] != None]",
      "users[users['email'] != float('nan')]",
      "users.fillna(subset=['email'])",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'users',
          columns: ['user_id', 'email'],
          rows: [
            ['U1', 'ava@example.com'],
            ['U2', null],
            ['U3', 'ben@example.com'],
            ['U4', null],
          ],
        },
      ],
    },
    accessibleDescription:
      'Users table showing 4 rows with two populated email addresses and two nulls.',
    hints: [
      'In IEEE floating point and pandas, NaN != NaN is always True, so direct inequality fails.',
      'fillna() replaces nulls instead of filtering rows out.',
      'Use pandas\' dedicated boolean helper that returns True for non-missing entries.',
    ],
  },
  {
    id: 'pd-p11',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Targeted Null Dropping',
    reviewStatus: 'reviewed',
    scenarioTitle: 'dropna() with subset and how="all"',
    scenario:
      'A weather logger writes rows with `sensor_a` and `sensor_b`. You only want to discard rows where BOTH sensors failed (`NaN`), while keeping rows where at least one sensor worked.',
    prompt: 'How many rows remain after executing the snippet?',
    codeSnippet: "clean = log.dropna(subset=['sensor_a', 'sensor_b'], how='all')\nlen(clean)",
    questionType: 'code_output',
    options: ['2', '3', '4', '5'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'log',
          columns: ['ts', 'sensor_a', 'sensor_b'],
          rows: [
            ['08:00', 21.0, 20.5],
            ['08:05', null, 20.7],
            ['08:10', null, null],
            ['08:15', 21.4, null],
            ['08:20', 21.6, 21.1],
          ],
        },
      ],
    },
    accessibleDescription:
      'Weather log table with 5 timestamps; only 08:10 has both sensor_a and sensor_b null.',
    hints: [
      'how="all" only drops a row if every column listed in subset is missing.',
      'Rows with just one missing sensor are preserved.',
      'Count how many timestamps have at least one valid reading.',
    ],
  },
  {
    id: 'pd-p12',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Imputation Math',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Filling Missing Scores with Column Median',
    scenario:
      'A dataset `quiz` holds 5 student scores: `[10, 20, NaN, 20, 100]`. An instructor imputes the missing value with the median of the existing non-null scores.',
    prompt: 'What is the NEW mean of the `score` column after running `fillna(median)`?',
    codeSnippet:
      "med = quiz['score'].median()\nquiz['score'] = quiz['score'].fillna(med)\nquiz['score'].mean()",
    questionType: 'numerical',
    numericUnit: 'points',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Observed Quiz Scores (U3 Missing)',
      xLabel: 'Student',
      yLabel: 'Score',
      points: [
        { label: 'U1', value: 10 },
        { label: 'U2', value: 20 },
        { label: 'U4', value: 20 },
        { label: 'U5', value: 100, highlight: true, note: 'Outlier' },
      ],
    },
    accessibleDescription:
      'Bar chart of 4 observed quiz scores: 10, 20, 20, and 100, with U3 missing.',
    hints: [
      'Sort the 4 observed scores [10, 20, 20, 100] to find their median.',
      'Replace U3\'s NaN with that median value.',
      'Divide the sum of all 5 scores (10 + 20 + 20 + 20 + 100) by 5.',
    ],
  },
  {
    id: 'pd-p13',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Imputation Trade-Offs',
    reviewStatus: 'reviewed',
    scenarioTitle: 'When Zero-Filling Silently Corrupts Metrics',
    scenario:
      'An IoT analyst collects daily outdoor temperature readings in Celsius, where sensor outages appear as `NaN`. A teammate suggests running `df["temp_c"].fillna(0)` before calculating the monthly average temperature.',
    prompt: 'Why is `fillna(0)` a risky choice here?',
    questionType: 'scenario_mcq',
    options: [
      'Zero is a valid temperature (freezing), so outages artificially pull the mean toward 0°C and hide sensor downtime',
      'fillna(0) converts the entire float column into object strings in pandas',
      'Pandas ignores zeros when computing .mean(), so fillna(0) has no effect at all',
      'fillna(0) raises a ZeroDivisionError on temperature columns containing negative values',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Temperature Log Completeness',
      groups: [
        { label: 'Valid Readings (avg 22°C)', count: 24, color: '#22c55e' },
        { label: 'Missing (NaN Outages)', count: 6, color: '#ef4444' },
      ],
      note: '20% of days had sensor outages.',
    },
    accessibleDescription:
      'Completeness ratio showing 24 valid temperature readings averaging 22 degrees C and 6 missing sensor outage days.',
    hints: [
      'Ask whether 0 means "no reading" or an actual physical measurement.',
      'Six fake 0°C values out of 30 days drastically lower the average from 22°C.',
      'Keeping NaN or using time-based interpolation preserves accurate statistics.',
    ],
  },
  {
    id: 'pd-p14',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Group-Aware Imputation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Imputing Missing Values Within Each Group',
    scenario:
      'A retail chain stores product prices in `catalog` across two very different categories: `Electronics` (around $500) and `Accessories` (around $15). One `Accessory` item has a missing price (`NaN`).',
    prompt: 'Which approach fills the missing price without distorting category pricing?',
    questionType: 'scenario_mcq',
    options: [
      "catalog['price'] = catalog['price'].fillna(catalog.groupby('category')['price'].transform('median'))",
      "catalog['price'] = catalog['price'].fillna(catalog['price'].mean())",
      "catalog['price'] = catalog['price'].fillna(catalog.groupby('category')['price'].median())",
      "catalog['price'] = catalog['price'].fillna(0)",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'catalog',
          columns: ['item', 'category', 'price'],
          rows: [
            ['Laptop', 'Electronics', 900],
            ['Tablet', 'Electronics', 500],
            ['Cable', 'Accessories', 12],
            ['Case', 'Accessories', 18],
            ['Adapter', 'Accessories', null],
          ],
        },
      ],
    },
    accessibleDescription:
      'Catalog table showing Electronics priced at 900 and 500, Accessories priced at 12, 18, and one missing null price.',
    hints: [
      'Global mean mixes $900 laptops with $12 cables, wildly overpricing the Adapter.',
      'Plain groupby().median() returns a Series indexed by category name, not matching catalog\'s row index.',
      'transform("median") broadcasts each group\'s median back to the exact original row index.',
    ],
  },
  {
    id: 'pd-p15',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'missing-values',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Time-Series Fill',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Forward-Fill Behavior Across Missing Streaks',
    scenario:
      'A stock tracker records end-of-day closing prices sorted chronologically, with `NaN` on holidays. You run `prices["close"].ffill()`.',
    prompt: 'Select ALL accurate statements about the result of `prices["close"].ffill()`.',
    codeSnippet: "prices['filled'] = prices['close'].ffill()",
    questionType: 'multi_select',
    options: [
      'Index 0 stays NaN because there is no prior valid value to carry forward',
      'Index 2 and Index 3 both receive 102 from Index 1',
      'Index 0 gets filled backward with 102 automatically',
      'Index 5 receives 108 carried forward from Index 4',
    ],
    visualizationType: 'sequence',
    visualizationData: {
      caption: 'Daily closing prices before ffill()',
      category: 'number',
      items: [
        { label: '0: NaN', shape: 'circle', isMissing: true },
        { label: '1: 102', shape: 'circle' },
        { label: '2: NaN', shape: 'circle', isMissing: true },
        { label: '3: NaN', shape: 'circle', isMissing: true },
        { label: '4: 108', shape: 'circle' },
        { label: '5: NaN', shape: 'circle', isMissing: true },
      ],
    },
    accessibleDescription:
      'Sequence of 6 daily closing prices: NaN, 102, NaN, NaN, 108, NaN.',
    hints: [
      'ffill() propagates only forward (from earlier rows to later rows).',
      'A leading NaN at index 0 has nothing before it, so it remains NaN unless bfill() is also run.',
      'Consecutive NaNs keep inheriting the last observed value until a new number appears.',
    ],
  },

  // ================= SORTING (pd-p16 .. pd-p22: 3 easy, 2 medium, 2 hard) =================
  {
    id: 'pd-p16',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Sorting',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Ranking Highest Revenue First',
    scenario:
      'A sales director wants the `deals` DataFrame ordered from largest `value` at the top to smallest `value` at the bottom.',
    prompt: 'Which line sorts `deals` in descending order of `value`?',
    questionType: 'multiple_choice',
    options: [
      "deals.sort_values(by='value', ascending=False)",
      "deals.sort_index(by='value', ascending=False)",
      "deals.sort_values(by='value')",
      "deals.order_by('value', desc=True)",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'deals',
          columns: ['deal', 'value'],
          rows: [
            ['D1', 4200],
            ['D2', 9800],
            ['D3', 1500],
            ['D4', 6400],
          ],
        },
      ],
    },
    accessibleDescription:
      'Deals table with 4 values: 4200, 9800, 1500, and 6400.',
    hints: [
      'sort_values() sorts by column values; sort_index() sorts by index labels.',
      'The default sort order in pandas is ascending=True (smallest first).',
      'There is no order_by() method in pandas.',
    ],
  },
  {
    id: 'pd-p17',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Default NaN Position',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Where Missing Values Land When Sorting',
    scenario:
      'You run `df.sort_values("score", ascending=False)` on a leaderboard containing one student with a `NaN` score.',
    prompt: 'Where does the `NaN` row appear by default?',
    questionType: 'multiple_choice',
    options: [
      'At the bottom (last row), because na_position defaults to "last"',
      'At the top (first row), because ascending=False reverses NaN placement',
      'It is dropped automatically from the returned DataFrame',
      'In the middle, sorted right next to 0',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'leaderboard',
          columns: ['player', 'score'],
          rows: [
            ['Sam', 88],
            ['Kai', null],
            ['Lia', 95],
            ['Noa', 72],
          ],
        },
      ],
    },
    accessibleDescription:
      'Leaderboard table with Sam (88), Kai (null), Lia (95), and Noa (72).',
    hints: [
      'Pandas does not drop NaN values during sort_values().',
      'na_position defaults to "last" regardless of ascending=True or ascending=False.',
      'To force missing entries to the top, pass na_position="first".',
    ],
  },
  {
    id: 'pd-p18',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Top-N Selection',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Shortcut for Top 2 Highest Salaries',
    scenario:
      'An HR analyst wants the 2 highest-paid records in `staff` without manually sorting the entire table and slicing.',
    prompt: 'Which expression returns the top 2 rows by `salary`?',
    questionType: 'multiple_choice',
    options: [
      "staff.nlargest(2, 'salary')",
      "staff.nsmallest(2, 'salary')",
      "staff.head(2, by='salary')",
      "staff.max(2, 'salary')",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'staff',
          columns: ['name', 'salary'],
          rows: [
            ['Priya', 112000],
            ['Tom', 84000],
            ['Zoe', 129000],
            ['Omar', 96000],
          ],
        },
      ],
    },
    accessibleDescription:
      'Staff table with 4 salaries ranging from 84,000 to 129,000.',
    hints: [
      'head() only takes row count n; it does not accept a `by=` parameter.',
      'Pandas provides a dedicated method named after finding the n largest rows.',
      'Pass the count first, then the column name.',
    ],
  },
  {
    id: 'pd-p19',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Multi-Key Sorting',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Mixed Ascending and Descending Tie-Breaking',
    scenario:
      'A tournament table `standings` must list teams alphabetically by `division` (`A` before `Z`), and within each division from highest `points` to lowest `points`.',
    prompt: 'Which row appears FIRST after running the snippet?',
    codeSnippet:
      "res = standings.sort_values(by=['division', 'points'], ascending=[True, False])\nres.iloc[0]['team']",
    questionType: 'code_output',
    options: ['Hawks', 'Comets', 'Lions', 'Bears'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'standings',
          columns: ['team', 'division', 'points'],
          rows: [
            ['Lions', 'West', 48],
            ['Bears', 'East', 39],
            ['Hawks', 'East', 44],
            ['Comets', 'West', 52],
          ],
        },
      ],
    },
    accessibleDescription:
      'Standings table with 4 teams across East and West divisions and points between 39 and 52.',
    hints: [
      'division is sorted ascending=True, so East comes before West.',
      'Within East, points are sorted ascending=False (highest points first).',
      'Compare Bears (39) and Hawks (44) inside the East division.',
    ],
  },
  {
    id: 'pd-p20',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Index Integrity',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Resetting Index After Sorting',
    scenario:
      'After running `top = df.sort_values("score", ascending=False)`, a developer calls `top.loc[0]` expecting the #1 highest-scoring row, yet gets the row that happened to be first in the *original* unsorted table.',
    prompt: 'Why did `top.loc[0]` return the wrong row, and what fixes it cleanly?',
    questionType: 'scenario_mcq',
    options: [
      'sort_values() preserves original index labels; call .reset_index(drop=True) or use .iloc[0]',
      'sort_values() ignores descending order unless inplace=True is passed',
      'loc[0] always selects the alphabetically smallest string label in pandas',
      'Calling sort_index() right after sort_values() puts the #1 score at index 0',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'top (unsorted index carried over)',
          columns: ['orig_idx', 'student', 'score'],
          rows: [
            [2, 'Cara', 98],
            [0, 'Ava', 74],
            [1, 'Ben', 85],
          ],
        },
      ],
      note: 'orig_idx shows each row\'s preserved DataFrame index label after sorting.',
    },
    accessibleDescription:
      'Sorted table where Cara (98) carries orig_idx 2, Ava (74) carries orig_idx 0, and Ben (85) carries orig_idx 1.',
    hints: [
      'Notice Cara (98) still carries index label 2, while Ava (74) keeps index label 0.',
      '.loc[0] looks up the label 0, not the first physical row.',
      'Either .iloc[0] or .reset_index(drop=True) gives position-aligned access.',
    ],
  },
  {
    id: 'pd-p21',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Tie Handling',
    reviewStatus: 'reviewed',
    scenarioTitle: 'nlargest() with keep="all" on Ties',
    scenario:
      'A scholarship board selects the top 2 GPA scores from `applicants` using `keep="all"` so tied students are not arbitrarily cut.',
    prompt: 'How many rows does `applicants.nlargest(2, "gpa", keep="all")` return?',
    codeSnippet: "len(applicants.nlargest(2, 'gpa', keep='all'))",
    questionType: 'code_output',
    options: ['2', '3', '4', '5'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'applicants',
          columns: ['name', 'gpa'],
          rows: [
            ['A', 3.7],
            ['B', 3.9],
            ['C', 4.0],
            ['D', 3.9],
            ['E', 3.9],
          ],
        },
      ],
    },
    accessibleDescription:
      'Applicants table with GPAs: 3.7, 3.9, 4.0, 3.9, 3.9.',
    hints: [
      'The top 2 threshold values are 4.0 (1st) and 3.9 (2nd).',
      'With keep="all", every row tied at the cutoff value (3.9) is included.',
      'Count all rows with GPA >= 3.9.',
    ],
  },
  {
    id: 'pd-p22',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'sorting',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Keyed & Null-First Sort',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Custom Case-Insensitive Sort with Nulls First',
    scenario:
      'A librarian sorts `books` alphabetically by `title` ignoring uppercase/lowercase differences (`"apple"` next to `"Apricot"`), and wants missing titles listed at the very top for manual review.',
    prompt: 'Which `sort_values()` call produces this exact order?',
    questionType: 'multiple_choice',
    options: [
      "books.sort_values(by='title', key=lambda s: s.str.lower(), na_position='first')",
      "books.sort_values(by='title', ignore_case=True, na_position='first')",
      "books.sort_values(by='title', key=lambda s: s.lower(), na_position='top')",
      "books.sort_values(by='title', ascending=False, na_position='last')",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'books',
          columns: ['id', 'title'],
          rows: [
            [1, 'zebra'],
            [2, 'Apricot'],
            [3, null],
            [4, 'apple'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Books table containing zebra, Apricot, null, and apple.',
    hints: [
      'pandas sort_values() does not have an ignore_case parameter; it accepts a `key` function.',
      'Because `key` receives the entire Series (not single strings), you need `.str.lower()`.',
      'The valid option for putting missing values at the top is na_position="first", not "top".',
    ],
  },

  // ================= GROUPING (pd-p23 .. pd-p29: 2 easy, 3 medium, 2 hard) =================
  {
    id: 'pd-p23',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Grouping',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Size vs. Count Difference',
    scenario:
      'An operations sheet `deliveries` has 4 rows for `"Zone A"`, where 1 row has a `NaN` in the `delay_min` column.',
    prompt: 'What do `groupby("zone").size()["Zone A"]` and `groupby("zone")["delay_min"].count()["Zone A"]` return?',
    questionType: 'multiple_choice',
    options: [
      'size() returns 4; count() returns 3',
      'size() returns 3; count() returns 4',
      'Both return 4',
      'Both return 3',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'deliveries',
          columns: ['id', 'zone', 'delay_min'],
          rows: [
            [1, 'Zone A', 5],
            [2, 'Zone A', null],
            [3, 'Zone A', 12],
            [4, 'Zone A', 0],
          ],
        },
      ],
    },
    accessibleDescription:
      'Deliveries table for Zone A with delay_min values 5, null, 12, and 0.',
    hints: [
      'size() counts total rows in each group regardless of NaN values.',
      'count() skips NaN values when counting non-null entries in a column.',
      'Note that 0 is a valid non-null numeric value and IS counted by both.',
    ],
  },
  {
    id: 'pd-p24',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Grouping',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Counting Rows per Category',
    scenario:
      'A support manager wants to see how many tickets belong to each `channel` (`email`, `chat`, `phone`).',
    prompt: 'What value does `df.groupby("channel")["ticket_id"].count().loc["chat"]` return?',
    codeSnippet: "df.groupby('channel')['ticket_id'].count().loc['chat']",
    questionType: 'numerical',
    numericUnit: 'tickets',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'support',
          columns: ['ticket_id', 'channel'],
          rows: [
            ['T1', 'chat'],
            ['T2', 'email'],
            ['T3', 'chat'],
            ['T4', 'phone'],
            ['T5', 'chat'],
            ['T6', 'email'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Support table listing 6 tickets across chat, email, and phone channels.',
    hints: [
      'Filter mentally to rows where channel is "chat".',
      'None of the ticket_id values are null.',
      'Count the chat rows.',
    ],
  },
  {
    id: 'pd-p25',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Multi-Column Grouping',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Number of Groups with Multi-Column groupby()',
    scenario:
      'A retailer tracks `sales` by both `region` and `channel`. Running `sales.groupby(["region", "channel"])["amount"].sum()` creates one output entry per observed `(region, channel)` pair.',
    prompt: 'How many entries are in the resulting grouped Series?',
    codeSnippet: "len(sales.groupby(['region', 'channel'])['amount'].sum())",
    questionType: 'code_output',
    options: ['2', '3', '4', '6'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'sales',
          columns: ['region', 'channel', 'amount'],
          rows: [
            ['East', 'Online', 100],
            ['East', 'Store', 200],
            ['East', 'Online', 150],
            ['West', 'Online', 300],
            ['West', 'Store', 250],
            ['West', 'Store', 120],
          ],
        },
      ],
    },
    accessibleDescription:
      'Sales table with 6 rows spanning East-Online, East-Store, West-Online, and West-Store combinations.',
    hints: [
      'List every unique (region, channel) pair that appears in the table.',
      'Duplicate pairs collapse into a single summed group.',
      'Count the unique pairs across East and West.',
    ],
  },
  {
    id: 'pd-p26',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Transform Pattern',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Computing Each Row\'s Share of Its Department Total',
    scenario:
      'An HR analyst wants to add a new column `pct_of_dept` directly onto `budgets` (preserving all 6 rows) showing each project\'s share of its department\'s total budget.',
    prompt: 'Which line computes `dept_total` so it aligns cleanly back onto every row of `budgets`?',
    questionType: 'multiple_choice',
    options: [
      "budgets['dept_total'] = budgets.groupby('dept')['cost'].transform('sum')",
      "budgets['dept_total'] = budgets.groupby('dept')['cost'].sum()",
      "budgets['dept_total'] = budgets.groupby('dept')['cost'].agg('sum')",
      "budgets['dept_total'] = budgets['cost'].groupby('dept').count()",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'budgets',
          columns: ['project', 'dept', 'cost'],
          rows: [
            ['Web', 'Eng', 40],
            ['API', 'Eng', 60],
            ['Ads', 'Mkt', 25],
            ['SEO', 'Mkt', 25],
          ],
        },
      ],
    },
    accessibleDescription:
      'Budgets table with 4 projects across Eng and Mkt departments.',
    hints: [
      'sum() and agg("sum") shrink the result down to 2 rows (one per department).',
      'Assigning a 2-row Series indexed by dept onto a 4-row DataFrame produces all NaNs.',
      'transform("sum") keeps the original 4-row length and index intact.',
    ],
  },
  {
    id: 'pd-p27',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Null Group Keys',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Hidden Missing Keys in groupby()',
    scenario:
      'A warehouse audit table `shipments` contains 2 rows where `carrier` is `NaN` (unassigned). Running `shipments.groupby("carrier")["weight"].sum()` returns a smaller grand total than `shipments["weight"].sum()`.',
    prompt: 'Why did the totals disagree, and how do you include unassigned rows as their own group?',
    questionType: 'scenario_mcq',
    options: [
      'groupby() defaults to dropna=True, omitting NaN keys; pass dropna=False to include them',
      'sum() skips negative weights only inside groupby()',
      'Unassigned rows are automatically added to the first alphabetical carrier',
      'Pass include_null=True to sum() to fix the discrepancy',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Shipment Weight by Key Status',
      groups: [
        { label: 'Known Carrier Rows', count: 420, color: '#3b82f6' },
        { label: 'NaN Carrier Rows', count: 80, color: '#f59e0b' },
      ],
      note: 'Grand total is 500 kg, yet default groupby sum reports 420 kg.',
    },
    accessibleDescription:
      'Ratio showing 420 kg from known carriers and 80 kg from rows with null carrier keys.',
    hints: [
      'In pandas, groupby() silently drops rows whose grouping key is NaN unless told otherwise.',
      'Checking the sum of grouped totals against the raw column sum catches this bug.',
      'Look for the dropna=False parameter on groupby().',
    ],
  },
  {
    id: 'pd-p28',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Group Filtering',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Keeping Only Groups Meeting a Minimum Volume',
    scenario:
      'A marketplace analyst runs `orders.groupby("seller").filter(lambda g: len(g) >= 2)` to keep only rows belonging to sellers with at least 2 orders.',
    prompt: 'How many rows are in the resulting DataFrame?',
    codeSnippet:
      "active = orders.groupby('seller').filter(lambda g: len(g) >= 2)\nlen(active)",
    questionType: 'numerical',
    numericUnit: 'rows',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'orders',
          columns: ['order_id', 'seller', 'total'],
          rows: [
            ['O1', 'Alpha', 40],
            ['O2', 'Beta', 90],
            ['O3', 'Alpha', 60],
            ['O4', 'Gamma', 35],
            ['O5', 'Alpha', 25],
            ['O6', 'Beta', 50],
          ],
        },
      ],
    },
    accessibleDescription:
      'Orders table with Alpha (3 rows), Beta (2 rows), and Gamma (1 row).',
    hints: [
      'Count rows per seller: Alpha has 3, Beta has 2, Gamma has 1.',
      'groupby().filter() returns the original matching rows, NOT one summary row per seller.',
      'Add the row counts for every seller with len(g) >= 2.',
    ],
  },
  {
    id: 'pd-p29',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'grouping',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Transform Math',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Group Mean Deviation Calculation',
    scenario:
      'A sensor engineer normalizes readings per machine by subtracting each machine\'s average reading using `transform("mean")`.',
    prompt: 'What is `df.loc[df["id"] == "R2", "centered"].iloc[0]`?',
    codeSnippet:
      "df['centered'] = df['temp'] - df.groupby('machine')['temp'].transform('mean')",
    questionType: 'numerical',
    numericUnit: 'deg',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'readings',
          columns: ['id', 'machine', 'temp'],
          rows: [
            ['R1', 'M1', 50],
            ['R2', 'M1', 70],
            ['R3', 'M2', 80],
            ['R4', 'M2', 100],
          ],
        },
      ],
    },
    accessibleDescription:
      'Readings table with M1 temperatures (50, 70) and M2 temperatures (80, 100).',
    hints: [
      'Compute the mean temperature for machine M1 using R1 and R2.',
      'Subtract M1\'s mean from R2\'s temperature (70).',
      'M2 readings do not affect M1\'s centered values.',
    ],
  },

  // ================= AGGREGATION (pd-p30 .. pd-p36: 2 easy, 3 medium, 2 hard) =================
  {
    id: 'pd-p30',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Aggregation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Unique Customer Count with nunique()',
    scenario:
      'A coffee shop loyalty app logs purchases in `visits`. One guest checkout has `NaN` for `customer_id`.',
    prompt: 'What value does `visits["customer_id"].nunique()` return by default?',
    codeSnippet: "visits['customer_id'].nunique()",
    questionType: 'code_output',
    options: ['2', '3', '4', '5'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'visits',
          columns: ['visit_id', 'customer_id'],
          rows: [
            [1, 'C1'],
            [2, 'C2'],
            [3, 'C1'],
            [4, null],
            [5, 'C3'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Visits table showing customer_id values C1, C2, C1, null, and C3.',
    hints: [
      'nunique() counts distinct non-null values by default (dropna=True).',
      'Repeated IDs like C1 are only counted once.',
      'Exclude the NaN row and count the distinct IDs.',
    ],
  },
  {
    id: 'pd-p31',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Aggregation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Mean vs. Median on Skewed Salaries',
    scenario:
      'A small startup lists 5 annual salaries in thousands: `[60, 65, 70, 75, 230]`.',
    prompt: 'By how many thousands does the `mean()` exceed the `median()`?',
    codeSnippet: "round(df['salary_k'].mean() - df['salary_k'].median(), 1)",
    questionType: 'numerical',
    numericUnit: 'k',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Startup Annual Salaries ($k)',
      xLabel: 'Employee',
      yLabel: 'Salary ($k)',
      points: [
        { label: 'E1', value: 60 },
        { label: 'E2', value: 65 },
        { label: 'E3', value: 70 },
        { label: 'E4', value: 75 },
        { label: 'E5', value: 230, highlight: true, note: 'CEO' },
      ],
    },
    accessibleDescription:
      'Bar chart of 5 salaries in thousands: 60, 65, 70, 75, and 230.',
    hints: [
      'Sum all 5 values (60+65+70+75+230) and divide by 5 to find the mean.',
      'Because there are 5 sorted values, the median is the exact middle value (70).',
      'Subtract median from mean.',
    ],
  },
  {
    id: 'pd-p32',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Named Aggregation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Clean Multi-Metric Summary with .agg()',
    scenario:
      'You want a clean, flat-column summary table per `store` with custom names `total_sales` (sum of `revenue`) and `unique_buyers` (distinct `customer_id`).',
    prompt: 'Which `.agg()` syntax creates those exact column names directly?',
    questionType: 'multiple_choice',
    options: [
      "df.groupby('store').agg(total_sales=('revenue', 'sum'), unique_buyers=('customer_id', 'nunique'))",
      "df.groupby('store').agg(['total_sales': 'sum', 'unique_buyers': 'nunique'])",
      "df.groupby('store').agg(revenue='total_sales', customer_id='unique_buyers')",
      "df.groupby('store').sum(rename={'revenue': 'total_sales'})",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'transactions',
          columns: ['store', 'customer_id', 'revenue'],
          rows: [
            ['S1', 'C1', 50],
            ['S1', 'C2', 75],
            ['S2', 'C3', 120],
            ['S2', 'C3', 40],
          ],
        },
      ],
    },
    accessibleDescription:
      'Transactions table with store, customer_id, and revenue columns.',
    hints: [
      'Pandas named aggregation uses keyword arguments whose values are (column, aggfunc) tuples.',
      'Square brackets with colons are invalid Python syntax.',
      'Named aggregation avoids MultiIndex columns in the result.',
    ],
  },
  {
    id: 'pd-p33',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Pivot Tables',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Interpreting pivot_table() Default aggfunc',
    scenario:
      'A marketing analyst builds a pivot table with `pd.pivot_table(df, values="spend", index="channel", columns="quarter")` without specifying `aggfunc`.',
    prompt: 'What cell value appears for `channel="Search"`, `quarter="Q1"`?',
    codeSnippet: "pd.pivot_table(df, values='spend', index='channel', columns='quarter')",
    questionType: 'numerical',
    numericUnit: 'dollars',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'ad_spend',
          columns: ['channel', 'quarter', 'spend'],
          rows: [
            ['Search', 'Q1', 200],
            ['Search', 'Q1', 400],
            ['Search', 'Q2', 300],
            ['Social', 'Q1', 150],
          ],
        },
      ],
    },
    accessibleDescription:
      'Ad spend table containing two Search Q1 rows (200 and 400), one Search Q2 row (300), and one Social Q1 row (150).',
    hints: [
      'Remember the default aggfunc of pd.pivot_table() is "mean", NOT "sum".',
      'Locate the two spend rows matching Search and Q1.',
      'Average 200 and 400.',
    ],
  },
  {
    id: 'pd-p34',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Rolling Windows',
    reviewStatus: 'reviewed',
    scenarioTitle: '3-Day Rolling Average Calculation',
    scenario:
      'A fitness app tracks daily step counts (in thousands) in chronological order and computes a 3-day rolling average with `rolling(3).mean()`.',
    prompt: 'What value appears at index 3 (Day 4)?',
    codeSnippet: "df['roll3'] = df['steps_k'].rolling(3).mean()\ndf.loc[3, 'roll3']",
    questionType: 'numerical',
    numericUnit: 'k',
    visualizationType: 'sequence',
    visualizationData: {
      caption: 'Daily step counts in thousands (index 0 to 4)',
      category: 'number',
      items: [
        { label: '0: 4', shape: 'square' },
        { label: '1: 6', shape: 'square' },
        { label: '2: 8', shape: 'square' },
        { label: '3: 10', shape: 'square' },
        { label: '4: 12', shape: 'square' },
      ],
    },
    accessibleDescription:
      'Sequence of 5 daily step counts in thousands: 4, 6, 8, 10, 12.',
    hints: [
      'A trailing window of size 3 at index 3 covers indices 1, 2, and 3.',
      'Indices 0 and 1 produce NaN because fewer than 3 observations exist yet.',
      'Average the values at indices 1, 2, and 3 (6, 8, and 10).',
    ],
  },
  {
    id: 'pd-p35',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Pivot Table Edges',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pivot Table Missing Cells and Margins',
    scenario:
      'A regional sales manager calls `pd.pivot_table(df, values="qty", index="store", columns="item", aggfunc="sum", fill_value=0, margins=True)`.',
    prompt: 'Select ALL true statements about the resulting pivot table.',
    questionType: 'multi_select',
    options: [
      'Store-item combinations with no recorded sales show 0 instead of NaN',
      'An extra "All" row and "All" column are appended with grand totals',
      'fill_value=0 deletes rows that originally contained missing values before summing',
      'The "All" corner cell equals the sum of all qty values in the table',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'orders',
          columns: ['store', 'item', 'qty'],
          rows: [
            ['North', 'Pen', 10],
            ['North', 'Book', 5],
            ['South', 'Pen', 7],
          ],
        },
      ],
    },
    accessibleDescription:
      'Orders table where North sold Pen (10) and Book (5), while South only sold Pen (7).',
    hints: [
      'fill_value only replaces NaN entries produced by missing pivot cells, not pre-existing data removal.',
      'margins=True adds summary margins labeled "All" by default.',
      'Check the grand total across both axes.',
    ],
  },
  {
    id: 'pd-p36',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'aggregation',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Weighted Average',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Weighted Mean vs. Unweighted Mean of Means',
    scenario:
      'Class A has 10 students averaging 90 points. Class B has 40 students averaging 70 points. A summary report shows `region_df["class_avg"].mean()` (giving 80), which misleads the principal.',
    prompt: 'What is the TRUE overall student average across both classes combined?',
    questionType: 'numerical',
    numericUnit: 'points',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'class_summary',
          columns: ['class', 'students', 'class_avg'],
          rows: [
            ['Class A', 10, 90],
            ['Class B', 40, 70],
          ],
        },
      ],
    },
    accessibleDescription:
      'Class summary table: Class A has 10 students averaging 90; Class B has 40 students averaging 70.',
    hints: [
      'Taking the simple mean of two class averages treats 10 students equally to 40 students.',
      'Compute total points first: (10 × 90) + (40 × 70).',
      'Divide total points by the total number of students (50).',
    ],
  },

  // ================= JOINING (pd-p37 .. pd-p43: 2 easy, 3 medium, 2 hard) =================
  {
    id: 'pd-p37',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Merge',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Inner Merge Output Row Count',
    scenario:
      'You run `pd.merge(users, profiles, on="user_id", how="inner")` on two tables with unique `user_id` keys.',
    prompt: 'How many rows are in the merged DataFrame?',
    codeSnippet: "len(pd.merge(users, profiles, on='user_id', how='inner'))",
    questionType: 'code_output',
    options: ['1', '2', '3', '4'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'users',
          columns: ['user_id', 'name'],
          rows: [
            [1, 'Ava'],
            [2, 'Ben'],
            [3, 'Cara'],
          ],
        },
        {
          name: 'profiles',
          columns: ['user_id', 'city'],
          rows: [
            [2, 'NYC'],
            [3, 'LA'],
            [4, 'Austin'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Users table has IDs 1, 2, 3; profiles table has IDs 2, 3, 4.',
    hints: [
      'An inner merge keeps only keys that appear in BOTH tables.',
      'Compare [1, 2, 3] with [2, 3, 4].',
      'Count the overlapping user_id values.',
    ],
  },
  {
    id: 'pd-p38',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Vertical Concatenation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Stacking Monthly CSV Exports',
    scenario:
      'You loaded `jan_df` (index 0..2) and `feb_df` (index 0..2) with identical columns and want to stack them vertically with a clean continuous index `0..5`.',
    prompt: 'Which `pd.concat()` call produces a single stacked table indexed `0` through `5`?',
    questionType: 'multiple_choice',
    options: [
      'pd.concat([jan_df, feb_df], ignore_index=True)',
      'pd.concat([jan_df, feb_df], axis=1)',
      'pd.merge(jan_df, feb_df, how="outer")',
      'pd.concat([jan_df, feb_df], ignore_index=False)',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'jan_df',
          columns: ['date', 'sales'],
          rows: [
            ['2026-01-01', 100],
            ['2026-01-02', 120],
            ['2026-01-03', 95],
          ],
        },
        {
          name: 'feb_df',
          columns: ['date', 'sales'],
          rows: [
            ['2026-02-01', 130],
            ['2026-02-02', 110],
            ['2026-02-03', 140],
          ],
        },
      ],
    },
    accessibleDescription:
      'Two identically structured DataFrames jan_df and feb_df, each with 3 rows and columns date and sales.',
    hints: [
      'axis=1 places tables side by side instead of stacking rows.',
      'Without ignore_index=True, both tables keep duplicated index labels 0, 1, 2.',
      'Use ignore_index=True with default axis=0.',
    ],
  },
  {
    id: 'pd-p39',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Outer Join & Indicator',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Reconciling Two Inventory Feeds',
    scenario:
      'An ops engineer reconciles `warehouse` and `erp` tables using an outer merge with `indicator=True` to see SKUs missing from either system.',
    prompt: 'How many rows have `_merge == "right_only"` after running the merge?',
    codeSnippet:
      "m = pd.merge(warehouse, erp, on='sku', how='outer', indicator=True)\n(m['_merge'] == 'right_only').sum()",
    questionType: 'code_output',
    options: ['1', '2', '3', '4'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'warehouse',
          columns: ['sku', 'qty'],
          rows: [
            ['A1', 10],
            ['A2', 5],
            ['A3', 8],
          ],
        },
        {
          name: 'erp',
          columns: ['sku', 'qty'],
          rows: [
            ['A2', 5],
            ['A4', 12],
            ['A5', 3],
          ],
        },
      ],
    },
    accessibleDescription:
      'Warehouse table contains SKUs A1, A2, A3; ERP table contains SKUs A2, A4, A5.',
    hints: [
      'right_only marks keys that appear exclusively in the second (right) DataFrame (`erp`).',
      'A2 appears in both tables, so it is labeled "both".',
      'Count the SKUs in `erp` that are absent from `warehouse`.',
    ],
  },
  {
    id: 'pd-p40',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Join Key Mismatch',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Merging on Differently Named Key Columns',
    scenario:
      'The `orders` table calls its customer key `cust_id`, while the `customers` table calls the same identifier `id`.',
    prompt: 'Which `pd.merge()` call joins them cleanly without renaming columns first?',
    questionType: 'multiple_choice',
    options: [
      "pd.merge(orders, customers, left_on='cust_id', right_on='id', how='left')",
      "pd.merge(orders, customers, on=['cust_id', 'id'], how='left')",
      "pd.merge(orders, customers, on='cust_id=id', how='left')",
      "pd.merge(orders, customers, key_left='cust_id', key_right='id')",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'orders',
          columns: ['order_id', 'cust_id'],
          rows: [
            ['O1', 101],
            ['O2', 102],
          ],
        },
        {
          name: 'customers',
          columns: ['id', 'tier'],
          rows: [
            [101, 'Pro'],
            [102, 'Free'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Orders table with cust_id key and customers table with id key.',
    hints: [
      'on=["cust_id", "id"] tries to look up BOTH column names in BOTH tables and fails with KeyError.',
      'Pandas uses left_on and right_on when join key names differ.',
      'Neither on="a=b" nor key_left is valid pandas syntax.',
    ],
  },
  {
    id: 'pd-p41',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Suffix Collisions',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Disambiguating Overlapping Column Names',
    scenario:
      'Both `df_2025` and `df_2026` share `product` (the merge key) and a value column named `price`. You merge them with `pd.merge(df_2025, df_2026, on="product", suffixes=("_2025", "_2026"))`.',
    prompt: 'What are the exact column names of the merged DataFrame?',
    questionType: 'multiple_choice',
    options: [
      "['product', 'price_2025', 'price_2026']",
      "['product_2025', 'product_2026', 'price']",
      "['product', 'price_x', 'price_y']",
      "['product', 'price']",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'df_2025',
          columns: ['product', 'price'],
          rows: [['Mug', 12], ['Shirt', 25]],
        },
        {
          name: 'df_2026',
          columns: ['product', 'price'],
          rows: [['Mug', 14], ['Shirt', 28]],
        },
      ],
    },
    accessibleDescription:
      'Two tables df_2025 and df_2026 both having columns product and price.',
    hints: [
      'The join key (`product`) is merged into a single column without suffixes.',
      'Custom `suffixes` override the default ("_x", "_y") suffixes on overlapping non-key columns.',
      'Apply `_2025` and `_2026` to `price`.',
    ],
  },
  {
    id: 'pd-p42',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Row Explosion Trap',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Many-to-Many Merge Duplication',
    scenario:
      'A careless merge joins `orders` (which has 2 rows for `user_id=1`) with `coupons` (which accidentally has 3 rows for `user_id=1`). Notice there are also 1 order for `user_id=2` matching 1 coupon row.',
    prompt: 'How many total rows does `pd.merge(orders, coupons, on="user_id", how="inner")` produce?',
    codeSnippet: "len(pd.merge(orders, coupons, on='user_id', how='inner'))",
    questionType: 'numerical',
    numericUnit: 'rows',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'orders',
          columns: ['order_id', 'user_id'],
          rows: [
            ['O1', 1],
            ['O2', 1],
            ['O3', 2],
          ],
        },
        {
          name: 'coupons',
          columns: ['coupon_id', 'user_id'],
          rows: [
            ['K1', 1],
            ['K2', 1],
            ['K3', 1],
            ['K4', 2],
          ],
        },
      ],
    },
    accessibleDescription:
      'Orders has 2 rows for user 1 and 1 row for user 2; coupons has 3 rows for user 1 and 1 row for user 2.',
    hints: [
      'For each key value, a merge creates the Cartesian product of left matches × right matches.',
      'user_id=1 produces 2 × 3 rows.',
      'Add the row count for user_id=2 (1 × 1).',
    ],
  },
  {
    id: 'pd-p43',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'joining',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Merge Validation',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Guarding Pipelines with validate="many_to_one"',
    scenario:
      'In a production ETL script, every row in `transactions` should map to AT MOST one customer record in `customers_dim`. Recently, a duplicate `customer_id` slipped into `customers_dim`, silently inflating revenue totals.',
    prompt: 'Which `pd.merge()` option fails loudly with `MergeError` instead of silently duplicating rows?',
    questionType: 'scenario_mcq',
    options: [
      "validate='many_to_one'",
      "validate='one_to_many'",
      "indicator=True",
      "drop_duplicates=True",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'transactions',
          columns: ['txn_id', 'customer_id', 'amount'],
          rows: [
            ['T1', 'C1', 50],
            ['T2', 'C1', 30],
            ['T3', 'C2', 80],
          ],
        },
        {
          name: 'customers_dim',
          columns: ['customer_id', 'segment'],
          rows: [
            ['C1', 'SMB'],
            ['C1', 'Enterprise'],
            ['C2', 'SMB'],
          ],
        },
      ],
      note: 'C1 appears twice in customers_dim (unexpected duplicate key).',
    },
    accessibleDescription:
      'Transactions table (many rows per customer) merged against customers_dim containing an unexpected duplicate key C1.',
    hints: [
      'In validate="left_to_right", left is transactions (multiple rows per customer) and right is customers_dim (must be unique).',
      'indicator=True only tags unmatched keys; it does not stop duplicate explosions.',
      'pd.merge() does not accept a drop_duplicates parameter.',
    ],
  },

  // ================= DATA ANALYSIS (pd-p44 .. pd-p50: 1 easy, 3 medium, 3 hard) =================
  {
    id: 'pd-p44',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Data Inspection',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Quick Schema & Null Health Check',
    scenario:
      'You just loaded an unfamiliar CSV into `df` and want a single compact summary showing every column name, its non-null count, its dtype, and total memory usage.',
    prompt: 'Which method provides that exact overview?',
    questionType: 'multiple_choice',
    options: ['df.info()', 'df.describe()', 'df.shape', 'df.columns'],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'df (sample preview)',
          columns: ['id', 'signup_date', 'revenue', 'plan'],
          rows: [
            [1, '2026-01-04', '19.99', 'pro'],
            [2, '2026-01-05', null, 'free'],
          ],
        },
      ],
      note: 'Notice revenue is shown as a string here—dtype inspection catches it immediately.',
    },
    accessibleDescription:
      'Sample 2-row DataFrame preview with id, signup_date, string revenue, and plan columns.',
    hints: [
      'describe() summarizes numeric distributions (mean, std, quartiles) rather than column dtypes and memory.',
      'shape only returns a (rows, cols) tuple.',
      'df.info() prints index range, non-null counts, dtypes, and memory footprint.',
    ],
  },
  {
    id: 'pd-p45',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Duplicate Cleanup',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Keeping the Latest Status Update per Order',
    scenario:
      'An event log `order_events` is already sorted chronologically by `updated_at`. You want exactly one row per `order_id` reflecting its MOST RECENT status.',
    prompt: 'Which line keeps the newest record for each `order_id`?',
    questionType: 'multiple_choice',
    options: [
      "order_events.drop_duplicates(subset=['order_id'], keep='last')",
      "order_events.drop_duplicates(subset=['order_id'], keep='first')",
      "order_events.drop_duplicates(subset=['order_id'], keep=False)",
      "order_events.drop_duplicates()",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'order_events',
          columns: ['order_id', 'status', 'updated_at'],
          rows: [
            ['O-1', 'created', '09:00'],
            ['O-1', 'shipped', '12:30'],
            ['O-2', 'created', '10:00'],
            ['O-1', 'delivered', '17:15'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Order events table showing O-1 transitioning from created to shipped to delivered, plus O-2 created.',
    hints: [
      'Because rows are sorted oldest-to-newest, the latest row for O-1 sits at the bottom.',
      'keep=False deletes ALL duplicated order_id rows completely, losing O-1 altogether.',
      'drop_duplicates() with no subset checks entire rows, which are distinct because timestamps differ.',
    ],
  },
  {
    id: 'pd-p46',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Dtype Conversion',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Safely Parsing Dirty Numeric Strings',
    scenario:
      'A `weight` column imported from a spreadsheet contains `["12.5", "18.0", "N/A", "21.4"]`. Calling `.astype(float)` crashes with `ValueError: could not convert string to float: "N/A"`.',
    prompt: 'How should you convert `weight` to float while turning invalid strings into `NaN`?',
    questionType: 'multiple_choice',
    options: [
      "pd.to_numeric(df['weight'], errors='coerce')",
      "df['weight'].astype(float, errors='ignore')",
      "pd.to_numeric(df['weight'], errors='raise')",
      "df['weight'].replace(0, float('nan'))",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'packages',
          columns: ['pkg_id', 'weight'],
          rows: [
            ['P1', '12.5'],
            ['P2', '18.0'],
            ['P3', 'N/A'],
            ['P4', '21.4'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Packages table with string weights including an unparseable N/A entry.',
    hints: [
      'errors="ignore" leaves the whole column as object strings when it hits "N/A".',
      'errors="raise" still throws a ValueError.',
      'errors="coerce" converts unparseable values cleanly to NaN while producing a numeric dtype.',
    ],
  },
  {
    id: 'pd-p47',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Duplicate Audit',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Counting Extra Duplicate Rows vs. All Involved Rows',
    scenario:
      'In `emails`, `"a@x.com"` appears 3 times, `"b@x.com"` appears 1 time, and `"c@x.com"` appears 2 times. A data cleaner runs `emails["addr"].duplicated(keep="first").sum()`.',
    prompt: 'What integer does that expression return?',
    codeSnippet: "emails['addr'].duplicated(keep='first').sum()",
    questionType: 'numerical',
    numericUnit: 'rows',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'emails',
          columns: ['row', 'addr'],
          rows: [
            [0, 'a@x.com'],
            [1, 'b@x.com'],
            [2, 'a@x.com'],
            [3, 'c@x.com'],
            [4, 'c@x.com'],
            [5, 'a@x.com'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Emails table with 6 rows: a@x.com appears 3 times, b@x.com once, and c@x.com twice.',
    hints: [
      'With keep="first", the first occurrence of each email is marked False (not a duplicate).',
      'Only subsequent repeat appearances are marked True.',
      'Count rows 2, 4, and 5.',
    ],
  },
  {
    id: 'pd-p48',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Chained Indexing Trap',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Why Chained Assignment Silently Fails',
    scenario:
      'An analyst runs `df[df["status"] == "late"]["fee"] = 25` to apply a late fee, triggering a `SettingWithCopyWarning` (and failing completely under pandas Copy-on-Write).',
    prompt: 'Which line reliably updates the original `df` without chained indexing?',
    questionType: 'scenario_mcq',
    options: [
      "df.loc[df['status'] == 'late', 'fee'] = 25",
      "df['fee'][df['status'] == 'late'] = 25",
      "df.query(\"status == 'late'\")['fee'] = 25",
      "df.iloc[df['status'] == 'late']['fee'] = 25",
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'invoices',
          columns: ['id', 'status', 'fee'],
          rows: [
            ['I1', 'paid', 0],
            ['I2', 'late', 0],
            ['I3', 'late', 0],
          ],
        },
      ],
    },
    accessibleDescription:
      'Invoices table with paid and late rows where fee is currently 0.',
    hints: [
      'Chaining two bracket operations `df[...][...] = ...` may mutate a temporary copy instead of the original DataFrame.',
      'df.query(...) also returns a copy, so assigning into it does not update df.',
      'Combine row mask and target column inside a single `.loc[row_mask, col_name] = value` operation.',
    ],
  },
  {
    id: 'pd-p49',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Outlier Diagnostics',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Detecting Upper Outliers with the IQR Rule',
    scenario:
      'A shipping analyst summarizes package weights (`kg`) and sees `Q1 = 10`, `Q3 = 18`. Under the standard Tukey 1.5 × IQR rule, any weight strictly above `Q3 + 1.5 * IQR` is flagged as an upper outlier.',
    prompt: 'Which package weights are flagged as upper outliers?',
    questionType: 'multi_select',
    options: ['29 kg', '30 kg', '31 kg', '45 kg'],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Weight Distribution Summary (kg)',
      xLabel: 'Statistic',
      yLabel: 'Weight (kg)',
      points: [
        { label: 'Q1 (25%)', value: 10 },
        { label: 'Median', value: 14 },
        { label: 'Q3 (75%)', value: 18 },
        { label: 'Max Obs', value: 45, highlight: true, note: 'Suspicious spike' },
      ],
    },
    accessibleDescription:
      'Summary chart showing Q1 at 10 kg, Median at 14 kg, Q3 at 18 kg, and maximum observed package weight at 45 kg.',
    hints: [
      'Compute IQR = Q3 - Q1 = 18 - 10 = 8.',
      'Calculate the upper fence: Q3 + 1.5 × IQR = 18 + 12 = 30.',
      'Select only weights STRICTLY greater than the upper fence (30 kg).',
    ],
  },
  {
    id: 'pd-p50',
    skillSlug: 'pandas-dataframes',
    conceptSlug: 'data-analysis',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Analysis Audit',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Diagnosing an Inflated Revenue Report After Join + Agg',
    scenario:
      'A weekly executive report suddenly jumped from `$12,000` to `$18,500` after a new analyst joined `orders` with `user_tags` (where VIP users can hold multiple tags) and then summed `order_amount`.',
    prompt: 'Which corrective action workflow fixes the report safely and prevents regressions?',
    questionType: 'ordering',
    orderingItems: [
      "Add validate='many_to_one' to pd.merge() in the ETL job so duplicate tag keys fail fast",
      'Compare orders.order_amount.sum() before and after the merge to isolate the exact duplication gap',
      'Collapse user_tags to one row per user_id (e.g., aggregating tags into a list or flag) before merging',
      'Re-run the weekly revenue total and verify it matches the pre-merge source total',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Revenue Discrepancy Audit Workflow',
      items: [
        'Compare pre- vs post-merge totals',
        'Add merge validation guard',
        'Re-aggregate and verify revenue',
        'Deduplicate/collapse right table to user_id',
      ],
      constraints: [
        'Always quantify the discrepancy first by comparing source vs merged totals.',
        'Fix the cardinality root cause by collapsing user_tags to one row per user_id before merging.',
        'Recompute and verify the metric matches source truth immediately after fixing the join.',
        'Lock in a regression guard with validate="many_to_one" so the issue cannot silently return.',
      ],
    },
    accessibleDescription:
      'Four ordered diagnostic and remediation steps for fixing inflated revenue caused by a many-to-many merge.',
    hints: [
      'Start by reproducing and quantifying the exact dollar jump between pre-merge and post-merge sums.',
      'Fix the data model (collapse user_tags to one row per user_id) before re-running totals.',
      'Finish by adding validate="many_to_one" as an automated guardrail against future regressions.',
    ],
  },
];
