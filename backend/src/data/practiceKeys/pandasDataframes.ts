import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Pandas & DataFrames (pd-q1..pd-q5 + pd-p01..pd-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const PANDAS_ALL_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= DIAGNOSTIC (pd-q1 .. pd-q5) =================
  'pd-q1': {
    questionId: 'pd-q1',
    questionType: 'code_output',
    correctOption: '3',
    explanation:
      'Rows O-101 (paid, 120), O-104 (paid, 100), and O-106 (paid, 240) satisfy both conditions; O-103 fails amount >= 100 and O-102/O-105 are not paid.',
    reasoningSteps: [
      'Filter status == "paid": leaves O-101, O-103, O-104, and O-106.',
      'Apply amount >= 100 (inclusive): drops O-103 (85).',
      'Count surviving rows: 3.',
    ],
  },
  'pd-q2': {
    questionId: 'pd-q2',
    questionType: 'multiple_choice',
    correctOption: '2',
    explanation:
      'In the bp_sys column, patients P-02 and P-04 are null (NaN), so vitals.isna().sum() reports 2 for bp_sys.',
    reasoningSteps: [
      'isna() creates a boolean DataFrame with True for each NaN entry.',
      'sum() defaults to axis=0, counting True values per column.',
      'bp_sys has 2 missing entries: P-02 and P-04.',
    ],
  },
  'pd-q3': {
    questionId: 'pd-q3',
    questionType: 'numerical',
    correctOption: '1250',
    numericAnswer: 1250,
    numericTolerance: 0.01,
    numericUnit: 'dollars',
    explanation:
      'West region shows have revenues of 420 (S-1), 580 (S-3), and 250 (S-5), summing to 1250.',
    reasoningSteps: [
      'Filter rows where region == "West": S-1, S-3, S-5.',
      'Sum their revenue values: 420 + 580 + 250 = 1250.',
      'totals.loc["West"] selects the summed value for West.',
    ],
  },
  'pd-q4': {
    questionId: 'pd-q4',
    questionType: 'scenario_mcq',
    correctOption: "pd.merge(members, orders_q1, on='member_id', how='left', indicator=True)",
    explanation:
      'A left join keeps all members (including M-2 and M-4 with no orders) and excludes unmatched guest order M-9, while indicator=True adds a _merge column flagging left_only vs both.',
    reasoningSteps: [
      'Keep the full left table (members) intact by specifying how="left".',
      'Exclude guest M-9 who does not exist in members.',
      'Pass indicator=True to audit unmatched members cleanly.',
    ],
    partialOptions: {
      "pd.merge(members, orders_q1, on='member_id', how='inner', indicator=True)":
        'indicator=True is helpful, but inner join drops members M-2 and M-4 who placed zero orders.',
    },
  },
  'pd-q5': {
    questionId: 'pd-q5',
    questionType: 'ordering',
    correctOption:
      'Deduplicate invoice_id → Strip & parse numeric with errors="coerce" → Audit & drop nulls → Compute regional median',
    correctOrder: [
      "Remove duplicate invoice records with df.drop_duplicates(subset=['invoice_id'], keep='first')",
      "Convert cleaned strings with pd.to_numeric(..., errors='coerce') after stripping '$' and ','",
      "Drop rows missing critical 'region' or 'amount' values after auditing null counts",
      "Compute regional summary using df.groupby('region')['amount'].median()",
    ],
    explanation:
      'Deduplicating first prevents double-counting, parsing numeric strings with errors="coerce" reveals malformed values as NaN, null handling cleans both original and coerced nulls, and median aggregation runs last.',
    reasoningSteps: [
      'Remove duplicate invoice_id rows before computing anything.',
      'Strip currency formatting and coerce text into numeric dtype.',
      'Drop missing region or amount entries after coercion exposes bad strings.',
      'Aggregate with median() to reduce sensitivity to extreme outliers.',
    ],
  },

  // ================= FILTERING (pd-p01 .. pd-p08) =================
  'pd-p01': {
    questionId: 'pd-p01',
    questionType: 'multiple_choice',
    correctOption: "shipments[shipments['city'].isin(['Austin', 'Denver'])]",
    explanation:
      'Series.isin() performs vectorized membership testing against a list of allowed values.',
    reasoningSteps: [
      'Reject == against a list (incompatible element-wise comparison).',
      'Reject Python `in` (checks index/truth value, not cell membership).',
      'Use .isin([...]) to build a boolean mask.',
    ],
  },
  'pd-p02': {
    questionId: 'pd-p02',
    questionType: 'code_output',
    correctOption: '3',
    explanation:
      '.iloc[0:3, 0:2] uses exclusive stop bounds like standard Python slicing, selecting row positions 0, 1, and 2 (3 rows) and column positions 0 and 1.',
    reasoningSteps: [
      '.iloc is position-based with an exclusive upper bound.',
      'Positions 0, 1, 2 give exactly 3 rows.',
    ],
  },
  'pd-p03': {
    questionId: 'pd-p03',
    questionType: 'scenario_mcq',
    correctOption: "items[items['stock'] < 10]",
    explanation:
      '"Fewer than 10" requires strict inequality (< 10), returning Milk (6) and Eggs (3) while excluding Bread (10).',
    reasoningSteps: [
      'Translate "fewer than 10" to < 10.',
      'Pass the resulting boolean Series inside items[...].',
    ],
  },
  'pd-p04': {
    questionId: 'pd-p04',
    questionType: 'multi_select',
    correctOption: 'Wrap comparisons in parentheses because & binds tighter than == and >=',
    correctOptions: [
      "Bitwise '&' binds tighter than '==' and '>=', so each comparison must be wrapped in parentheses",
      "The corrected mask is employees[(employees['dept'] == 'Eng') & (employees['salary'] >= 95000)]",
    ],
    explanation:
      'Because bitwise & has higher precedence than == and >=, pandas tries to evaluate "Eng" & employees["salary"] first. Wrapping each condition in parentheses resolves the error.',
    reasoningSteps: [
      'Identify Python operator precedence: & binds tighter than comparison operators.',
      'Keep bitwise & (not Python `and`) and wrap both comparisons in parentheses.',
    ],
  },
  'pd-p05': {
    questionId: 'pd-p05',
    questionType: 'code_output',
    correctOption: '3',
    explanation:
      'Label-based .loc slicing is inclusive of both start and stop labels, returning Tue, Wed, and Thu (3 rows).',
    reasoningSteps: [
      'Recognize .loc["Tue":"Thu"] includes both endpoints.',
      'Count Tue, Wed, Thu = 3 rows.',
    ],
  },
  'pd-p06': {
    questionId: 'pd-p06',
    questionType: 'multiple_choice',
    correctOption: "df.query('`unit price` > 50')",
    explanation:
      'Inside df.query(), column names containing spaces or special characters must be wrapped in backticks (`...`).',
    reasoningSteps: [
      'Unquoted spaces cause a SyntaxError in .query().',
      'Double quotes represent string literals, not column identifiers.',
      'Use backticks around `unit price`.',
    ],
  },
  'pd-p07': {
    questionId: 'pd-p07',
    questionType: 'scenario_mcq',
    correctOption: '5 rows — NaN == "low" evaluates to False, so negating it turns NaN rows into True',
    explanation:
      'Only row T2 ("low") evaluates to True for priority == "low". Both NaN rows evaluate to False, so ~ flips them to True along with T1, T4, and T6 (5 rows total).',
    reasoningSteps: [
      'Evaluate equality for all 6 rows: only T2 is True; the other 5 (including 2 NaNs) are False.',
      'Invert with ~: 5 rows become True and are retained.',
    ],
  },
  'pd-p08': {
    questionId: 'pd-p08',
    questionType: 'numerical',
    correctOption: '1020',
    numericAnswer: 1020,
    numericTolerance: 0.01,
    numericUnit: 'dollars',
    explanation:
      'Unverified rows are X1 (US, 600), X2 (UK, 120), X4 (US, 200), and X5 (CA, 300). Only X1 (amount >= 500), X2 (country != US), and X5 (country != US) satisfy the OR clause: 600 + 120 + 300 = 1020.',
    reasoningSteps: [
      'Drop verified rows X3 and X6 via ~txns["is_verified"].',
      'From X1, X2, X4, X5, keep rows where country != "US" OR amount >= 500: X1, X2, X5.',
      'Sum amounts: 600 + 120 + 300 = 1020.',
    ],
  },

  // ================= MISSING VALUES (pd-p09 .. pd-p15) =================
  'pd-p09': {
    questionId: 'pd-p09',
    questionType: 'code_output',
    correctOption: '2',
    explanation:
      'Default dropna() uses how="any", dropping U2, U4, and U5 because each contains a NaN. Only U1 and U3 remain.',
    reasoningSteps: [
      'Scan each row for any null value.',
      'U2 (age), U4 (city), and U5 (rating) are dropped.',
      'U1 and U3 remain: 2 rows.',
    ],
  },
  'pd-p10': {
    questionId: 'pd-p10',
    questionType: 'multiple_choice',
    correctOption: "users[users['email'].notna()]",
    explanation:
      'Series.notna() safely detects all non-missing values across object, numeric, and nullable dtypes.',
    reasoningSteps: [
      'Avoid direct comparisons with float("nan") because NaN != NaN is always True.',
      'Use .notna() to build an accurate non-null filter mask.',
    ],
  },
  'pd-p11': {
    questionId: 'pd-p11',
    questionType: 'code_output',
    correctOption: '4',
    explanation:
      'With how="all", only row 08:10 (where BOTH sensor_a and sensor_b are NaN) is dropped, leaving 4 rows.',
    reasoningSteps: [
      'Check each row for whether both subset columns are null.',
      'Only 08:10 has both null; 08:05 and 08:15 still have one valid sensor.',
      '5 - 1 = 4 rows remain.',
    ],
  },
  'pd-p12': {
    questionId: 'pd-p12',
    questionType: 'numerical',
    correctOption: '34',
    numericAnswer: 34,
    numericTolerance: 0.01,
    numericUnit: 'points',
    explanation:
      'The observed sorted scores are [10, 20, 20, 100], whose median is (20 + 20) / 2 = 20. Filling the NaN yields [10, 20, 20, 20, 100], summing to 170; 170 / 5 = 34.',
    reasoningSteps: [
      'Compute median of non-null values [10, 20, 20, 100]: 20.',
      'Replace NaN with 20 -> [10, 20, 20, 20, 100].',
      'Mean = (10 + 20 + 20 + 20 + 100) / 5 = 34.',
    ],
  },
  'pd-p13': {
    questionId: 'pd-p13',
    questionType: 'scenario_mcq',
    correctOption:
      'Zero is a valid temperature (freezing), so outages artificially pull the mean toward 0°C and hide sensor downtime',
    explanation:
      'Imputing a missing physical measurement with 0 conflates "no reading" with freezing weather, severely biasing summary statistics downward.',
    reasoningSteps: [
      'Distinguish true zero measurements from missing sensor data.',
      'Adding 6 fake 0°C readings to 24 readings averaging 22°C drags the mean down to 17.6°C.',
    ],
  },
  'pd-p14': {
    questionId: 'pd-p14',
    questionType: 'scenario_mcq',
    correctOption:
      "catalog['price'] = catalog['price'].fillna(catalog.groupby('category')['price'].transform('median'))",
    explanation:
      'transform("median") returns a Series aligned to catalog\'s original row index containing each row\'s category median ($15 for Accessories), so fillna() replaces the Adapter\'s null price cleanly.',
    reasoningSteps: [
      'Reject global mean (distorted by Electronics prices).',
      'Reject plain groupby().median() (index is category name, misaligned with rows).',
      'Use transform("median") to align group medians row-for-row.',
    ],
  },
  'pd-p15': {
    questionId: 'pd-p15',
    questionType: 'multi_select',
    correctOption: 'Index 0 stays NaN; indices 2 & 3 become 102; index 5 becomes 108',
    correctOptions: [
      'Index 0 stays NaN because there is no prior valid value to carry forward',
      'Index 2 and Index 3 both receive 102 from Index 1',
      'Index 5 receives 108 carried forward from Index 4',
    ],
    explanation:
      'ffill() propagates only forward in row order. Leading NaNs at index 0 stay NaN, while later NaNs inherit the most recent observed value.',
    reasoningSteps: [
      'Index 0 has no prior value -> remains NaN.',
      'Indices 2 and 3 inherit 102 from index 1.',
      'Index 5 inherits 108 from index 4.',
    ],
  },

  // ================= SORTING (pd-p16 .. pd-p22) =================
  'pd-p16': {
    questionId: 'pd-p16',
    questionType: 'multiple_choice',
    correctOption: "deals.sort_values(by='value', ascending=False)",
    explanation:
      'sort_values() orders rows by column values, and ascending=False places the highest value at the top.',
    reasoningSteps: [
      'Use sort_values(), not sort_index() or non-existent order_by().',
      'Pass ascending=False for highest-to-lowest order.',
    ],
  },
  'pd-p17': {
    questionId: 'pd-p17',
    questionType: 'multiple_choice',
    correctOption: 'At the bottom (last row), because na_position defaults to "last"',
    explanation:
      'sort_values() places NaN rows at the end by default regardless of ascending=True or ascending=False.',
    reasoningSteps: [
      'Pandas retains NaN rows during sorting.',
      'Default na_position is "last".',
    ],
  },
  'pd-p18': {
    questionId: 'pd-p18',
    questionType: 'multiple_choice',
    correctOption: "staff.nlargest(2, 'salary')",
    explanation:
      'nlargest(n, column) returns the top n rows ordered by column descending in a single readable call.',
    reasoningSteps: [
      'Reject nsmallest() (returns bottom rows).',
      'Reject head(2, by=...) and max(2, ...) (invalid pandas signatures).',
    ],
  },
  'pd-p19': {
    questionId: 'pd-p19',
    questionType: 'code_output',
    correctOption: 'Hawks',
    explanation:
      'East sorts alphabetically before West (ascending=True). Within East, Hawks (44) beats Bears (39) because points uses ascending=False.',
    reasoningSteps: [
      'Primary sort division ascending -> East group comes first.',
      'Secondary sort points descending -> Hawks (44) precedes Bears (39).',
    ],
  },
  'pd-p20': {
    questionId: 'pd-p20',
    questionType: 'scenario_mcq',
    correctOption:
      'sort_values() preserves original index labels; call .reset_index(drop=True) or use .iloc[0]',
    explanation:
      'Sorting reorders rows while keeping their original index labels attached, so .loc[0] retrieves the row labeled 0 (Ava) rather than the first row (Cara).',
    reasoningSteps: [
      'Distinguish label lookup (.loc[0]) from positional lookup (.iloc[0]).',
      'Call .reset_index(drop=True) after sorting if you want sequential 0..n-1 index labels.',
    ],
  },
  'pd-p21': {
    questionId: 'pd-p21',
    questionType: 'code_output',
    correctOption: '4',
    explanation:
      'The top 2 threshold values are 4.0 and 3.9. Setting keep="all" retains every row tied at 3.9 (B, D, and E) plus C (4.0), totaling 4 rows.',
    reasoningSteps: [
      'Order GPAs descending: 4.0, 3.9, 3.9, 3.9, 3.7.',
      'The 2nd-largest position lands on 3.9.',
      'keep="all" includes all three 3.9 ties plus 4.0 = 4 rows.',
    ],
  },
  'pd-p22': {
    questionId: 'pd-p22',
    questionType: 'multiple_choice',
    correctOption:
      "books.sort_values(by='title', key=lambda s: s.str.lower(), na_position='first')",
    explanation:
      'sort_values() applies key to the entire Series, so s.str.lower() performs vectorized case-insensitive sorting while na_position="first" places nulls at the top.',
    reasoningSteps: [
      'Pass a Series-level key function using .str.lower().',
      'Use na_position="first" (valid values are "first" and "last").',
    ],
  },

  // ================= GROUPING (pd-p23 .. pd-p29) =================
  'pd-p23': {
    questionId: 'pd-p23',
    questionType: 'multiple_choice',
    correctOption: 'size() returns 4; count() returns 3',
    explanation:
      'groupby().size() counts all rows in the group including NaNs (4 rows), whereas count() counts only non-null entries in delay_min (5, 12, 0 -> 3).',
    reasoningSteps: [
      'size() includes row 2 (delay_min is NaN) -> 4.',
      'count() skips NaN but counts 0 -> 3.',
    ],
  },
  'pd-p24': {
    questionId: 'pd-p24',
    questionType: 'numerical',
    correctOption: '3',
    numericAnswer: 3,
    numericTolerance: 0.01,
    numericUnit: 'tickets',
    explanation:
      'Tickets T1, T3, and T5 belong to channel "chat" and all have non-null ticket_id values, giving 3.',
    reasoningSteps: [
      'Identify rows with channel == "chat": T1, T3, T5.',
      'Count non-null ticket_id entries: 3.',
    ],
  },
  'pd-p25': {
    questionId: 'pd-p25',
    questionType: 'code_output',
    correctOption: '4',
    explanation:
      'There are 4 distinct observed (region, channel) pairs: (East, Online), (East, Store), (West, Online), and (West, Store).',
    reasoningSteps: [
      'List unique pairs from the 6 rows.',
      'Repeated pairs (East, Online) and (West, Store) collapse into one group each.',
      'Total entries = 4.',
    ],
  },
  'pd-p26': {
    questionId: 'pd-p26',
    questionType: 'multiple_choice',
    correctOption: "budgets['dept_total'] = budgets.groupby('dept')['cost'].transform('sum')",
    explanation:
      'transform("sum") computes each department total while broadcasting the result back to the exact original 4-row index.',
    reasoningSteps: [
      'Plain sum()/agg() shrinks the Series to 2 rows indexed by dept.',
      'transform("sum") preserves length and row alignment for direct column assignment.',
    ],
  },
  'pd-p27': {
    questionId: 'pd-p27',
    questionType: 'scenario_mcq',
    correctOption:
      'groupby() defaults to dropna=True, omitting NaN keys; pass dropna=False to include them',
    explanation:
      'Pandas drops rows with NaN grouping keys by default, hiding 80 kg of unassigned shipments. Setting dropna=False surfaces them as their own NaN group.',
    reasoningSteps: [
      'Recognize the 80 kg gap matches the NaN carrier rows.',
      'Override the default dropna=True parameter on groupby().',
    ],
  },
  'pd-p28': {
    questionId: 'pd-p28',
    questionType: 'numerical',
    correctOption: '5',
    numericAnswer: 5,
    numericTolerance: 0.01,
    numericUnit: 'rows',
    explanation:
      'Alpha has 3 orders and Beta has 2 orders (both >= 2), while Gamma has only 1 order (dropped). groupby().filter() returns original matching rows: 3 + 2 = 5.',
    reasoningSteps: [
      'Count rows per seller: Alpha (3), Beta (2), Gamma (1).',
      'Keep groups with count >= 2: Alpha and Beta.',
      'Sum their original row counts: 3 + 2 = 5.',
    ],
  },
  'pd-p29': {
    questionId: 'pd-p29',
    questionType: 'numerical',
    correctOption: '10',
    numericAnswer: 10,
    numericTolerance: 0.01,
    numericUnit: 'deg',
    explanation:
      'Machine M1 has temperatures 50 and 70, giving a group mean of 60. For R2 (temp=70), centered = 70 - 60 = 10.',
    reasoningSteps: [
      'Calculate mean for M1: (50 + 70) / 2 = 60.',
      'Subtract from R2 temp: 70 - 60 = 10.',
    ],
  },

  // ================= AGGREGATION (pd-p30 .. pd-p36) =================
  'pd-p30': {
    questionId: 'pd-p30',
    questionType: 'code_output',
    correctOption: '3',
    explanation:
      'nunique() defaults to dropna=True, so the distinct non-null IDs are C1, C2, and C3 (3 total).',
    reasoningSteps: [
      'Deduplicate customer IDs: C1, C2, C3, NaN.',
      'Default dropna=True excludes NaN -> 3.',
    ],
  },
  'pd-p31': {
    questionId: 'pd-p31',
    questionType: 'numerical',
    correctOption: '30',
    numericAnswer: 30,
    numericTolerance: 0.01,
    numericUnit: 'k',
    explanation:
      'Mean is (60 + 65 + 70 + 75 + 230) / 5 = 500 / 5 = 100. Median is the middle sorted value, 70. The difference is 100 - 70 = 30.',
    reasoningSteps: [
      'Compute mean: 500 / 5 = 100.',
      'Find median of sorted 5-element list: 70.',
      'Subtract: 100 - 70 = 30.',
    ],
  },
  'pd-p32': {
    questionId: 'pd-p32',
    questionType: 'multiple_choice',
    correctOption:
      "df.groupby('store').agg(total_sales=('revenue', 'sum'), unique_buyers=('customer_id', 'nunique'))",
    explanation:
      'Named aggregation maps each desired output column name to a (source_column, agg_function) tuple, returning flat, readable columns.',
    reasoningSteps: [
      'Use keyword arguments in .agg(new_name=(col, func)).',
      'Eliminate invalid dict/list syntax and reversed mappings.',
    ],
  },
  'pd-p33': {
    questionId: 'pd-p33',
    questionType: 'numerical',
    correctOption: '300',
    numericAnswer: 300,
    numericTolerance: 0.01,
    numericUnit: 'dollars',
    explanation:
      'pd.pivot_table() defaults to aggfunc="mean". Averaging the two Search Q1 entries (200 and 400) yields 300.',
    reasoningSteps: [
      'Note default aggfunc="mean" when omitted.',
      'Find Search Q1 values: 200 and 400.',
      'Average: (200 + 400) / 2 = 300.',
    ],
  },
  'pd-p34': {
    questionId: 'pd-p34',
    questionType: 'numerical',
    correctOption: '8',
    numericAnswer: 8,
    numericTolerance: 0.01,
    numericUnit: 'k',
    explanation:
      'A trailing rolling(3) window ending at index 3 includes indices 1 (6), 2 (8), and 3 (10). Their mean is (6 + 8 + 10) / 3 = 8.',
    reasoningSteps: [
      'Window at index 3 spans indices [1, 2, 3].',
      'Average 6, 8, 10: 24 / 3 = 8.',
    ],
  },
  'pd-p35': {
    questionId: 'pd-p35',
    questionType: 'multi_select',
    correctOption: 'fill_value replaces missing pivot cells with 0; margins=True adds All totals',
    correctOptions: [
      'Store-item combinations with no recorded sales show 0 instead of NaN',
      'An extra "All" row and "All" column are appended with grand totals',
      'The "All" corner cell equals the sum of all qty values in the table',
    ],
    explanation:
      'fill_value=0 fills unobserved cells like (South, Book) with 0 without deleting raw rows, while margins=True appends "All" row/column summaries ending in the grand total (22).',
    reasoningSteps: [
      'fill_value only replaces missing cells in the pivoted output.',
      'margins=True adds row, column, and corner grand totals.',
    ],
  },
  'pd-p36': {
    questionId: 'pd-p36',
    questionType: 'numerical',
    correctOption: '74',
    numericAnswer: 74,
    numericTolerance: 0.01,
    numericUnit: 'points',
    explanation:
      'Weighted average equals total points divided by total students: (10 × 90 + 40 × 70) / (10 + 40) = (900 + 2800) / 50 = 3700 / 50 = 74.',
    reasoningSteps: [
      'Total points in Class A: 10 × 90 = 900.',
      'Total points in Class B: 40 × 70 = 2800.',
      'Divide combined sum 3700 by 50 total students = 74.',
    ],
  },

  // ================= JOINING (pd-p37 .. pd-p43) =================
  'pd-p37': {
    questionId: 'pd-p37',
    questionType: 'code_output',
    correctOption: '2',
    explanation:
      'Only user_id values 2 and 3 appear in both tables, so an inner merge returns 2 rows.',
    reasoningSteps: [
      'Intersect left keys {1, 2, 3} with right keys {2, 3, 4}.',
      'Matching keys: {2, 3} -> 2 rows.',
    ],
  },
  'pd-p38': {
    questionId: 'pd-p38',
    questionType: 'multiple_choice',
    correctOption: 'pd.concat([jan_df, feb_df], ignore_index=True)',
    explanation:
      'Default axis=0 stacks tables vertically, and ignore_index=True rebuilds a clean RangeIndex from 0 to 5.',
    reasoningSteps: [
      'Keep axis=0 (vertical row stacking).',
      'Pass ignore_index=True to reset duplicated 0..2 indices.',
    ],
  },
  'pd-p39': {
    questionId: 'pd-p39',
    questionType: 'code_output',
    correctOption: '2',
    explanation:
      'SKUs A4 and A5 appear in erp (right table) but not in warehouse (left table), giving 2 rows marked right_only.',
    reasoningSteps: [
      'A1 and A3 are left_only; A2 is both.',
      'A4 and A5 are right_only -> 2 rows.',
    ],
  },
  'pd-p40': {
    questionId: 'pd-p40',
    questionType: 'multiple_choice',
    correctOption: "pd.merge(orders, customers, left_on='cust_id', right_on='id', how='left')",
    explanation:
      'When join key column names differ between the left and right DataFrames, pass left_on and right_on to pd.merge().',
    reasoningSteps: [
      'on= requires identical key column names in both tables.',
      'Use left_on="cust_id" and right_on="id".',
    ],
  },
  'pd-p41': {
    questionId: 'pd-p41',
    questionType: 'multiple_choice',
    correctOption: "['product', 'price_2025', 'price_2026']",
    explanation:
      'The merge key `product` appears once without suffixes, while overlapping non-key column `price` receives the custom suffixes `_2025` and `_2026`.',
    reasoningSteps: [
      'Merge key columns are coalesced and never suffixed.',
      'Overlapping value columns get custom suffixes overriding ("_x", "_y").',
    ],
  },
  'pd-p42': {
    questionId: 'pd-p42',
    questionType: 'numerical',
    correctOption: '7',
    numericAnswer: 7,
    numericTolerance: 0.01,
    numericUnit: 'rows',
    explanation:
      'For user_id=1, 2 order rows × 3 coupon rows = 6 rows. For user_id=2, 1 × 1 = 1 row. Total = 6 + 1 = 7 rows.',
    reasoningSteps: [
      'user_id=1 creates 2 × 3 = 6 Cartesian combinations.',
      'user_id=2 creates 1 × 1 = 1 match.',
      'Sum: 6 + 1 = 7 rows.',
    ],
  },
  'pd-p43': {
    questionId: 'pd-p43',
    questionType: 'scenario_mcq',
    correctOption: "validate='many_to_one'",
    explanation:
      'validate="many_to_one" asserts that join keys are unique in the right table (customers_dim), raising MergeError immediately when duplicates appear.',
    reasoningSteps: [
      'Multiple transactions per customer (many) -> one unique customer_dim row (one).',
      'Pass validate="many_to_one" to fail loudly on duplicate right keys.',
    ],
  },

  // ================= DATA ANALYSIS (pd-p44 .. pd-p50) =================
  'pd-p44': {
    questionId: 'pd-p44',
    questionType: 'multiple_choice',
    correctOption: 'df.info()',
    explanation:
      'df.info() concisely reports column names, non-null counts, dtypes, and memory usage in one output.',
    reasoningSteps: [
      'describe() summarizes numeric stats, not dtypes/memory.',
      'info() highlights object-typed numeric columns and missing counts immediately.',
    ],
  },
  'pd-p45': {
    questionId: 'pd-p45',
    questionType: 'multiple_choice',
    correctOption: "order_events.drop_duplicates(subset=['order_id'], keep='last')",
    explanation:
      'Because rows are ordered chronologically, subset=["order_id"] with keep="last" retains only the latest status per order.',
    reasoningSteps: [
      'Limit uniqueness check to order_id via subset.',
      'Use keep="last" to select the most recent timestamped event.',
    ],
  },
  'pd-p46': {
    questionId: 'pd-p46',
    questionType: 'multiple_choice',
    correctOption: "pd.to_numeric(df['weight'], errors='coerce')",
    explanation:
      'pd.to_numeric(..., errors="coerce") parses valid numeric strings to floats and converts invalid text like "N/A" into NaN.',
    reasoningSteps: [
      'errors="ignore" keeps object dtype; errors="raise" throws ValueError.',
      'errors="coerce" converts unparseable entries to NaN safely.',
    ],
  },
  'pd-p47': {
    questionId: 'pd-p47',
    questionType: 'numerical',
    correctOption: '3',
    numericAnswer: 3,
    numericTolerance: 0.01,
    numericUnit: 'rows',
    explanation:
      'keep="first" marks the first occurrence of each address as False (rows 0, 1, 3) and flags repeat occurrences as True (rows 2, 4, 5), summing to 3.',
    reasoningSteps: [
      'a@x.com has 2 extra duplicates (rows 2 and 5).',
      'b@x.com has 0 extra duplicates.',
      'c@x.com has 1 extra duplicate (row 4). Total = 3.',
    ],
  },
  'pd-p48': {
    questionId: 'pd-p48',
    questionType: 'scenario_mcq',
    correctOption: "df.loc[df['status'] == 'late', 'fee'] = 25",
    explanation:
      'Single-step .loc[row_mask, column] = value directly mutates the original DataFrame cleanly and avoids chained indexing / Copy-on-Write bugs.',
    reasoningSteps: [
      'Avoid two chained bracket lookups when assigning.',
      'Combine row boolean mask and column name inside one .loc[...] assignment.',
    ],
  },
  'pd-p49': {
    questionId: 'pd-p49',
    questionType: 'multi_select',
    correctOption: '31 kg and 45 kg exceed the upper fence of 30 kg',
    correctOptions: ['31 kg', '45 kg'],
    explanation:
      'IQR = 18 - 10 = 8. The upper fence is Q3 + 1.5 × IQR = 18 + 12 = 30 kg. Values strictly above 30 kg (31 kg and 45 kg) are flagged as upper outliers.',
    reasoningSteps: [
      'IQR = 18 - 10 = 8 kg.',
      'Upper fence = 18 + 1.5 × 8 = 30 kg.',
      '30 kg sits right on the boundary (not strictly above); select 31 kg and 45 kg.',
    ],
  },
  'pd-p50': {
    questionId: 'pd-p50',
    questionType: 'ordering',
    correctOption:
      'Compare pre/post totals → Collapse user_tags to user_id → Re-run and verify total → Add validate="many_to_one"',
    correctOrder: [
      'Compare orders.order_amount.sum() before and after the merge to isolate the exact duplication gap',
      'Collapse user_tags to one row per user_id (e.g., aggregating tags into a list or flag) before merging',
      'Re-run the weekly revenue total and verify it matches the pre-merge source total',
      "Add validate='many_to_one' to pd.merge() in the ETL job so duplicate tag keys fail fast",
    ],
    explanation:
      'Quantify the gap first, fix the many-to-many join key cardinality, confirm source-to-output reconciliation, and finally enforce validate="many_to_one" to prevent silent regressions.',
    reasoningSteps: [
      'Measure the exact pre- vs post-merge difference.',
      'Deduplicate/collapse user_tags to one row per user_id.',
      'Verify the recalculated revenue equals the pre-merge baseline.',
      'Guard the merge with validate="many_to_one".',
    ],
  },
};
