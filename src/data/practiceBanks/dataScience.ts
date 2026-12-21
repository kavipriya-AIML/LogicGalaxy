import type { PublicQuestion } from '../../types';

/**
 * Public data-science practice questions (ds-p01 through ds-p50).
 * Separate from the diagnostic questions (ds-q1..ds-q8).
 * NO answer keys, numeric targets, or scoring rubrics are stored here.
 * Authoritative answer keys live ONLY on the server in
 * backend/src/data/practiceKeys/dataScience.ts.
 */
export const DATA_SCIENCE_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= EASY (ds-p01 – ds-p15) =================
  {
    id: 'ds-p01',
    skillSlug: 'data-science',
    conceptSlug: 'data-interpretation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'City Bike-Share Festival Spike',
    scenario:
      'A municipal bike-share program logs weekly trip counts across six consecutive summer weeks. Week 4 coincided with a four-day riverfront music festival, after which weekly trips returned to the earlier range.',
    prompt: 'What is the most defensible interpretation of the Week 4 jump?',
    options: [
      'Commuter demand has permanently doubled for the rest of the year',
      'Week 4 reflects a temporary event-driven spike rather than a permanent baseline shift',
      'Weeks 5 and 6 must contain corrupted sensor records because trips dropped',
      'The bike-share app caused attendance at the riverfront festival to rise',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Weekly Bike-Share Trips (Thousands)',
      xLabel: 'Week',
      yLabel: 'Trips (k)',
      points: [
        { label: 'Wk 1', value: 18 },
        { label: 'Wk 2', value: 19 },
        { label: 'Wk 3', value: 20 },
        { label: 'Wk 4', value: 44, highlight: true },
        { label: 'Wk 5', value: 21 },
        { label: 'Wk 6', value: 19 },
      ],
    },
    accessibleDescription:
      'Bar chart of weekly bike-share trips in thousands: Week 1 is 18, Week 2 is 19, Week 3 is 20, Week 4 spikes to 44 (highlighted), Week 5 is 21, and Week 6 is 19.',
    hints: [
      'Compare Week 4 against both the three weeks before it and the two weeks after it.',
      'A permanent shift stays elevated in subsequent weeks rather than snapping back to 19–21k.',
      'Tie the timing of the spike to known external events before projecting future growth.',
    ],
  },
  {
    id: 'ds-p02',
    skillSlug: 'data-science',
    conceptSlug: 'statistics',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Courier Route Mean Load',
    scenario:
      'A regional courier dispatcher tracks how many packages a single electric van delivered from Monday through Friday to estimate typical daily workload.',
    prompt: 'What is the mean (average) number of packages delivered per day across the five days?',
    numericUnit: 'packages',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Daily Packages Delivered (Mon–Fri)',
      xLabel: 'Day',
      yLabel: 'Packages',
      points: [
        { label: 'Mon', value: 34 },
        { label: 'Tue', value: 42 },
        { label: 'Wed', value: 38 },
        { label: 'Thu', value: 46 },
        { label: 'Fri', value: 40 },
      ],
    },
    accessibleDescription:
      'Bar chart showing daily packages delivered: Monday 34, Tuesday 42, Wednesday 38, Thursday 46, and Friday 40.',
    hints: [
      'Sum the package counts across all five weekdays.',
      'Check pairs that sum cleanly: 34 + 46 and 42 + 38.',
      'Divide the five-day total by 5 to compute the daily mean.',
    ],
  },
  {
    id: 'ds-p03',
    skillSlug: 'data-science',
    conceptSlug: 'data-cleaning',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Clinic Intake Spreadsheet Audit',
    scenario:
      'Before summarizing patient wait times for a community clinic, you review a sample export of the intake table and notice several quality issues.',
    prompt: 'Select ALL valid data-cleaning actions to take before reporting summary metrics.',
    options: [
      'Investigate and remove exact duplicate intake entries for the same visit',
      'Flag or correct the impossible heart rate value of -12 bpm',
      'Standardize mixed date formats into a single consistent ISO format (YYYY-MM-DD)',
      'Replace every missing allergy entry with "Peanuts" so the column has no nulls',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'clinic_intake_sample',
          columns: ['visit_id', 'patient_id', 'visit_date', 'heart_rate', 'allergy'],
          rows: [
            ['V101', 'P08', '2026-04-02', 74, 'None'],
            ['V101', 'P08', '2026-04-02', 74, 'None'],
            ['V102', 'P14', '04/03/2026', -12, null],
            ['V103', 'P19', '2026-04-03', 82, 'Penicillin'],
          ],
        },
      ],
      note: 'Sample export pulled directly from front-desk intake forms.',
    },
    accessibleDescription:
      'Database table clinic_intake_sample with four rows showing a duplicated visit V101, mixed date format 04/03/2026, impossible heart_rate -12, and a NULL allergy field.',
    hints: [
      'Look closely at row 1 vs row 2, the heart_rate sign on V102, and the date style differences.',
      'Never fabricate medical facts when a field is blank or unrecorded.',
      'Three options improve integrity while leaving genuine unknowns transparent.',
    ],
  },
  {
    id: 'ds-p04',
    skillSlug: 'data-science',
    conceptSlug: 'metrics',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Podcast Episode Finish Rate',
    scenario:
      'A science podcast measures listener engagement for its latest episode: 600 people saw the episode card in their feed, 250 pressed play to start listening, and 175 listened all the way to the end.',
    prompt: 'What is the completion rate (%) among listeners who started the episode?',
    numericUnit: '%',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Episode Listening Funnel Counts',
      groups: [
        { label: 'Saw episode card', count: 600, color: '#64748b' },
        { label: 'Started episode', count: 250, color: '#38bdf8' },
        { label: 'Finished episode', count: 175, color: '#34d399' },
      ],
      note: 'Match the denominator strictly to the audience named in the question.',
    },
    accessibleDescription:
      'Ratio bar diagram showing 600 people saw the episode card, 250 started the episode, and 175 finished it.',
    hints: [
      'Read the denominator phrase carefully: "among listeners who started the episode".',
      'Divide finished (175) by started (250), not by card impressions (600).',
      'Multiply the resulting decimal by 100 to express it as a percentage.',
    ],
  },
  {
    id: 'ds-p05',
    skillSlug: 'data-science',
    conceptSlug: 'ab-testing',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Flawed Newsletter Send Schedule',
    scenario:
      'A marketing analyst tests two newsletter designs. Design A goes to 2,000 subscribers on Tuesday at 9:00 AM, while Design B goes to 2,000 different subscribers on Friday at 10:00 PM. Design A gets more clicks.',
    prompt: 'What is the main design flaw preventing a fair conclusion about the two designs?',
    options: [
      'Design B needed at least 2,000,000 subscribers to be testable',
      'Send day and time are confounded with design choice, so we cannot isolate which caused more clicks',
      'Email open behavior never varies by day of week or time of day',
      'Using two different groups of subscribers makes every A/B test invalid',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Experiment Assignment Factors',
      nodes: [
        { id: 'groupA', label: 'Group A: Design A + Tue 9 AM', role: 'option' },
        { id: 'groupB', label: 'Group B: Design B + Fri 10 PM', role: 'option' },
        { id: 'clicks', label: 'Click-Through Rate', role: 'outcome' },
      ],
      edges: [
        { from: 'groupA', to: 'clicks', label: 'differs in design & timing', kind: 'questions' },
        { from: 'groupB', to: 'clicks', label: 'differs in design & timing', kind: 'questions' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking Group A (Design A plus Tuesday 9 AM) and Group B (Design B plus Friday 10 PM) to Click-Through Rate, both differing in design and timing.',
    hints: [
      'Count how many things changed between Group A and Group B.',
      'A clean A/B test changes only the factor under study while holding timing constant.',
      'Sending both variants simultaneously to randomized halves isolates design impact.',
    ],
  },
  {
    id: 'ds-p06',
    skillSlug: 'data-science',
    conceptSlug: 'bias-confounding',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Ice Cream Sales and Beach Rescues',
    scenario:
      'A coastal city dashboard shows a strong positive correlation across 12 months: months with higher ice cream sales also record far more lifeguard rescues at local beaches.',
    prompt: 'What best explains this correlation?',
    options: [
      'Eating ice cream directly impairs swimming ability for all beachgoers',
      'Lifeguards buy more ice cream after performing each rescue',
      'Warm weather is a confounding variable that raises both beach attendance/rescues and ice cream sales',
      'Positive correlations over 12 months are always calculation errors',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Observed Correlation vs External Factor',
      nodes: [
        { id: 'ice', label: 'Monthly Ice Cream Sales', role: 'entity' },
        { id: 'rescues', label: 'Beach Lifeguard Rescues', role: 'outcome' },
        { id: 'temp', label: 'Summer Air Temperature', role: 'factor' },
      ],
      edges: [
        { from: 'temp', to: 'ice', label: 'increases', kind: 'supports' },
        { from: 'temp', to: 'rescues', label: 'more swimmers → increases', kind: 'supports' },
        { from: 'ice', to: 'rescues', label: 'correlates with', kind: 'questions' },
      ],
    },
    accessibleDescription:
      'Relationship graph showing Summer Air Temperature driving both Monthly Ice Cream Sales and Beach Lifeguard Rescues, with a questioned correlation link between sales and rescues.',
    hints: [
      'Ask whether a third variable fluctuates with the seasons and influences both outcomes.',
      'Correlation shows two numbers moving together, not that one causes the other.',
      'Compare winter months against peak summer months on a beach.',
    ],
  },
  {
    id: 'ds-p07',
    skillSlug: 'data-science',
    conceptSlug: 'visualization-choice',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Regional Warehouse Shipment Totals',
    scenario:
      'An operations manager wants one slide comparing total monthly shipments across six fulfillment warehouses (North, South, East, West, Central, Coastal) so executives instantly spot the highest and lowest performers.',
    prompt: 'Which visualization communicates this ranking most clearly?',
    options: [
      'A sorted horizontal bar chart ordered from highest to lowest shipment count',
      'A line chart connecting the six warehouse names in alphabetical order',
      'A 3D exploded pie chart with similar shades of blue',
      'A scatter plot of warehouse ID numbers against latitude only',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Monthly Warehouse Shipments (Raw Unsorted View)',
      xLabel: 'Warehouse',
      yLabel: 'Shipments',
      points: [
        { label: 'Central', value: 420 },
        { label: 'Coastal', value: 690 },
        { label: 'East', value: 510 },
        { label: 'North', value: 380 },
        { label: 'South', value: 640 },
        { label: 'West', value: 465 },
      ],
    },
    accessibleDescription:
      'Bar chart of six warehouses in alphabetical order: Central 420, Coastal 690, East 510, North 380, South 640, West 465.',
    hints: [
      'Line charts imply continuous ordered change over time, not unordered categories.',
      'Human eyes judge aligned bar lengths more accurately than 3D pie slice angles.',
      'Sorting categories by value immediately highlights the leaders and laggards.',
    ],
  },
  {
    id: 'ds-p08',
    skillSlug: 'data-science',
    conceptSlug: 'ml-evaluation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Locking Away the Test Split',
    scenario:
      'A machine learning team splits 10,000 labeled product reviews into 70% training, 15% validation, and 15% test data before building a sentiment classifier.',
    prompt: 'Why should the 15% test set remain untouched until the very end of the project?',
    options: [
      'Because models cannot mathematically process more than 85% of a dataset',
      'To preserve an unbiased estimate of how well the final chosen model generalizes to unseen data',
      'So the validation set can replace the training set during production deployment',
      'Because test rows are automatically deleted after training completes',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Labeled Product Reviews',
      totalValue: 10000,
      unit: 'reviews',
      segments: [
        { label: 'Training Set', amountLabel: '70% (7,000)', percent: 70, color: '#22d3ee' },
        { label: 'Validation Set', amountLabel: '15% (1,500)', percent: 15, color: '#a855f7' },
        { label: 'Holdout Test Set', amountLabel: '15% (1,500)', percent: 15, color: '#34d399' },
      ],
      note: 'Each split plays a distinct role in model fitting, tuning, and final reporting.',
    },
    accessibleDescription:
      'Allocation bar of 10,000 reviews divided into 70% Training Set (7,000), 15% Validation Set (1,500), and 15% Holdout Test Set (1,500).',
    hints: [
      'Think about what happens if you keep tweaking settings based on test-set scores.',
      'Repeatedly inspecting the test set turns it into part of model selection.',
      'A locked holdout mimics genuinely new reviews arriving after launch.',
    ],
  },
  {
    id: 'ds-p09',
    skillSlug: 'data-science',
    conceptSlug: 'feature-engineering',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Turning Order Timestamps Into Signals',
    scenario:
      'A food delivery platform wants to predict courier demand using historical order timestamps stored as raw ISO strings like "2026-06-14T19:42:08Z".',
    prompt: 'Which engineered features extracted from `order_timestamp` are most useful for predicting mealtime demand?',
    options: [
      'Alphabetical sort position of the timestamp string',
      'Hour of day and day of week (or weekend indicator)',
      'Exact character length of the timestamp string',
      'A randomly assigned row UUID',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'orders_raw',
          columns: ['order_id', 'order_timestamp', 'zone'],
          rows: [
            ['O-401', '2026-06-14T19:42:08Z', 'Midtown'],
            ['O-402', '2026-06-15T08:15:30Z', 'Harbor'],
            ['O-403', '2026-06-15T12:28:11Z', 'Midtown'],
          ],
        },
      ],
      note: 'Raw UTC strings are high-cardinality unique values unless decomposed into recurring time units.',
    },
    accessibleDescription:
      'Database table orders_raw listing order_id, ISO order_timestamp strings, and delivery zone for three sample orders.',
    hints: [
      'Raw unique timestamps rarely repeat exactly in future data.',
      'Think about when people actually order breakfast, lunch, and dinner.',
      'Recurring calendar cycles capture demand spikes across weeks.',
    ],
  },
  {
    id: 'ds-p10',
    skillSlug: 'data-science',
    conceptSlug: 'probability-distributions',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Smart Bulb Batch Defect Rate',
    scenario:
      'A factory quality team inspects 500 smart bulbs from one production lot. 425 pass every check, 50 have minor cosmetic scratches but work normally, and 25 fail to power on.',
    prompt: 'If one bulb is selected at random from this lot, what is the probability (%) that it fails to power on?',
    numericUnit: '%',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Inspected Production Lot',
      totalValue: 500,
      unit: 'bulbs',
      segments: [
        { label: 'Pass all checks', amountLabel: '425 bulbs', value: 425, color: '#34d399' },
        { label: 'Minor scratch', amountLabel: '50 bulbs', value: 50, color: '#f59e0b' },
        { label: 'Dead on arrival', amountLabel: '25 bulbs', value: 25, color: '#f43f5e' },
      ],
    },
    accessibleDescription:
      'Allocation bar of 500 smart bulbs: 425 pass all checks, 50 have minor scratches, and 25 are dead on arrival.',
    hints: [
      'Probability equals favorable outcome count divided by total lot size.',
      'Divide 25 dead bulbs by 500 total bulbs.',
      'Multiply the decimal by 100 to report a percentage.',
    ],
  },
  {
    id: 'ds-p11',
    skillSlug: 'data-science',
    conceptSlug: 'data-interpretation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Misleading Truncated Chart Axis',
    scenario:
      'A slide shows quarterly recurring revenue moving from 980 units in Q1 to 1,000 units in Q4. The bar chart Y-axis starts at 975 instead of 0, making the Q4 bar appear five times taller than the Q1 bar.',
    prompt: 'What is the most accurate takeaway to share with leadership?',
    options: [
      'Revenue increased by roughly 400% between Q1 and Q4',
      'Revenue grew modestly by about 2% (+20 units); the visual height exaggerates the change because the bar axis is truncated',
      'Bar charts should always start just below the smallest data point',
      'Q1 revenue must be negative relative to Q4',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Quarterly Revenue Units (Data Values)',
      xLabel: 'Quarter',
      yLabel: 'Units',
      points: [
        { label: 'Q1', value: 980 },
        { label: 'Q2', value: 985 },
        { label: 'Q3', value: 992 },
        { label: 'Q4', value: 1000 },
      ],
    },
    accessibleDescription:
      'Bar chart showing quarterly revenue units: Q1 is 980, Q2 is 985, Q3 is 992, and Q4 is 1000.',
    hints: [
      'Compute the actual difference between Q4 (1,000) and Q1 (980).',
      'Divide the change (+20) by Q1 (980) to find the true percentage growth.',
      'Bar length represents magnitude from zero, so truncating the baseline distorts proportions.',
    ],
  },
  {
    id: 'ds-p12',
    skillSlug: 'data-science',
    conceptSlug: 'statistics',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Typical Studio Apartment Rent',
    scenario:
      'A housing analyst records monthly rent (in units) for seven studio apartments near a train station, including one luxury penthouse unit listed in the same search filter.',
    prompt: 'What is the median monthly rent (in units) across these seven listings?',
    numericUnit: 'units',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Seven Studio Listing Rents (Unsorted)',
      xLabel: 'Listing',
      yLabel: 'Monthly Rent',
      points: [
        { label: 'L1', value: 1100 },
        { label: 'L2', value: 1250 },
        { label: 'L3', value: 1200 },
        { label: 'L4', value: 3800, highlight: true },
        { label: 'L5', value: 1300 },
        { label: 'L6', value: 1150 },
        { label: 'L7', value: 1400 },
      ],
    },
    accessibleDescription:
      'Bar chart of seven unsorted monthly rents: L1 1100, L2 1250, L3 1200, L4 3800 (highlighted outlier), L5 1300, L6 1150, L7 1400.',
    hints: [
      'Always sort the values from lowest to highest before picking the median.',
      'With 7 values, the median is the 4th value in the sorted list.',
      'Notice the outlier (3,800) sits at the top and does not move the middle position.',
    ],
  },
  {
    id: 'ds-p13',
    skillSlug: 'data-science',
    conceptSlug: 'data-cleaning',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Fragmented Country Name Entries',
    scenario:
      'A sign-up dashboard lets users type their country in a free-text box. When an analyst groups users by country, the same nation appears split across four separate rows.',
    prompt: 'What happens to your country report if you skip standardizing these labels?',
    options: [
      'It undercounts that country across multiple fragmented bars and misranks top markets',
      'SQL automatically merges fuzzy text spellings during GROUP BY queries',
      'It only affects rows where the user age is missing',
      'Standardizing text labels always biases user counts upward',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'raw_country_counts',
          columns: ['country_text', 'signup_count'],
          rows: [
            ['US', 140],
            ['USA', 95],
            ['U.S.', 45],
            ['United States', 120],
            ['Canada', 210],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table raw_country_counts showing US (140), USA (95), U.S. (45), United States (120), and Canada (210).',
    hints: [
      'Add the four US variants together and compare the sum against Canada.',
      'Exact string matching treats "US" and "USA" as unrelated categories.',
      'Mapping free text to a standard ISO code fixes rankings and totals.',
    ],
  },
  {
    id: 'ds-p14',
    skillSlug: 'data-science',
    conceptSlug: 'visualization-choice',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Home Size vs Winter Heating Cost',
    scenario:
      'An energy utility collects two continuous numeric measurements for 250 households: heated floor area (square meters) and winter gas bill (dollars). The team wants to inspect the strength and shape of their relationship.',
    prompt: 'Which chart is best suited for this task?',
    options: [
      'A scatter plot with floor area on the X-axis and winter gas bill on the Y-axis',
      'A single stacked bar summing all households together',
      'A pie chart showing one slice per household',
      'A Gantt timeline sorted by street address',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Variables to Visualize',
      nodes: [
        { id: 'area', label: 'Floor Area (m² — Continuous)', role: 'factor' },
        { id: 'bill', label: 'Winter Gas Bill ($ — Continuous)', role: 'outcome' },
      ],
      edges: [
        { from: 'area', to: 'bill', label: 'inspect joint pattern across 250 homes', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking Floor Area in square meters (continuous) to Winter Gas Bill in dollars (continuous) to inspect the joint pattern across 250 homes.',
    hints: [
      'Look at the data type of both variables: both are continuous numeric measurements.',
      'You want to see every household point to judge linearity, spread, and outliers.',
      'One chart type plots pairs of numeric values directly on X and Y axes.',
    ],
  },
  {
    id: 'ds-p15',
    skillSlug: 'data-science',
    conceptSlug: 'feature-engineering',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Text Review Feature Pipeline Order',
    scenario:
      'You are preparing raw customer product reviews so a linear classifier can predict whether each review is positive or negative.',
    prompt: 'Arrange the four text-preparation steps in their proper logical order from raw input to numeric model input.',
    orderingItems: [
      'Convert cleaned tokens into numeric count or TF-IDF features',
      'Normalize casing and strip stray HTML/punctuation noise',
      'Load raw review text records from the database',
      'Split cleaned text into tokens (words or n-grams)',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'product_reviews_raw',
          columns: ['review_id', 'raw_text'],
          rows: [
            ['R1', '<p>Great BATTERY life!!!</p>'],
            ['R2', 'Screen cracked after 2 days...'],
          ],
        },
      ],
      stages: ['Stage 1: ?', 'Stage 2: ?', 'Stage 3: ?', 'Stage 4: ?'],
    },
    accessibleDescription:
      'Table product_reviews_raw containing two messy HTML/punctuation review strings followed by four unlabeled pipeline stages.',
    hints: [
      'Start with ingesting the raw source strings before modifying them.',
      'Clean formatting noise before splitting sentences into individual word tokens.',
      'Numeric vectorization (counts / TF-IDF) happens last so the model can read numbers.',
    ],
  },

  // ================= MEDIUM (ds-p16 – ds-p35) =================
  {
    id: 'ds-p16',
    skillSlug: 'data-science',
    conceptSlug: 'data-interpretation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Microgrid Solar Output Growth',
    scenario:
      'A community solar microgrid tracks its Q1 electricity generation over four consecutive years to evaluate whether recent panel upgrades lifted output.',
    prompt: 'What is the percentage increase (%) in Q1 output from 2023 to 2026?',
    numericUnit: '%',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Q1 Microgrid Output (MWh)',
      xLabel: 'Year',
      yLabel: 'MWh',
      points: [
        { label: '2023', value: 400 },
        { label: '2024', value: 416 },
        { label: '2025', value: 432 },
        { label: '2026', value: 460 },
      ],
    },
    accessibleDescription:
      'Bar chart of Q1 microgrid output in MWh: 2023 is 400, 2024 is 416, 2025 is 432, and 2026 is 460.',
    hints: [
      'Subtract the 2023 baseline (400) from the 2026 output (460).',
      'Divide the absolute increase by the ORIGINAL 2023 baseline, not 2026.',
      'Multiply by 100 to convert the ratio to a percentage.',
    ],
  },
  {
    id: 'ds-p17',
    skillSlug: 'data-science',
    conceptSlug: 'statistics',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Helpdesk Ticket Interquartile Range',
    scenario:
      'An IT team logs resolution times (in minutes) for seven support tickets. Using the rule that excludes the overall median when splitting into lower and upper halves, compute the interquartile range (IQR = Q3 − Q1).',
    prompt: 'What is the interquartile range (IQR) in minutes for these seven tickets?',
    numericUnit: 'minutes',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Ticket Resolution Times (Sorted Minutes)',
      xLabel: 'Ticket',
      yLabel: 'Minutes',
      points: [
        { label: 'T1', value: 12 },
        { label: 'T2', value: 16 },
        { label: 'T3', value: 20 },
        { label: 'T4', value: 24 },
        { label: 'T5', value: 28 },
        { label: 'T6', value: 36 },
        { label: 'T7', value: 52 },
      ],
    },
    accessibleDescription:
      'Sorted bar chart of seven ticket resolution times in minutes: T1 12, T2 16, T3 20, T4 24, T5 28, T6 36, T7 52.',
    hints: [
      'Identify the overall median (4th value = 24) and exclude it to form two 3-value halves.',
      'Find Q1 as the median of [12, 16, 20] and Q3 as the median of [28, 36, 52].',
      'Compute IQR = Q3 − Q1.',
    ],
  },
  {
    id: 'ds-p18',
    skillSlug: 'data-science',
    conceptSlug: 'data-cleaning',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Reproducible Survey Cleaning Sequence',
    scenario:
      'You received a one-time CSV export of 12,000 customer satisfaction responses with duplicate IDs, out-of-range ratings, and missing fields.',
    prompt: 'Order the four cleaning steps to follow a safe, reproducible workflow.',
    orderingItems: [
      'Document every rule applied and publish the clean table version',
      'Validate numeric ranges and explicitly handle missing responses',
      'Archive an untouched copy of the raw CSV export',
      'Check for and remove exact duplicate submission rows',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'csat_raw_export',
          columns: ['response_id', 'rating_1_to_5', 'comment'],
          rows: [
            ['S-88', 5, 'Fast shipping'],
            ['S-88', 5, 'Fast shipping'],
            ['S-89', 9, 'Good value'],
            ['S-90', null, 'Arrived late'],
          ],
        },
      ],
      note: 'Raw exports should never be overwritten directly in place.',
    },
    accessibleDescription:
      'Table csat_raw_export showing a duplicated S-88 row, an out-of-range rating of 9 on S-89, and a NULL rating on S-90.',
    hints: [
      'Protect your original data first so any mistake can be rolled back.',
      'Remove exact duplicates before validating ranges so counts are not distorted.',
      'Documentation closes the workflow so collaborators can audit what changed.',
    ],
  },
  {
    id: 'ds-p19',
    skillSlug: 'data-science',
    conceptSlug: 'metrics',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Card Fraud Alert Precision',
    scenario:
      'A bank fraud model flagged 80 transactions yesterday for manual review. Investigators confirmed that 60 flagged transactions were genuine fraud and 20 were legitimate purchases (false alarms).',
    prompt: 'What is the precision (%) of the fraud model on yesterday’s alerts?',
    numericUnit: '%',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Breakdown of Flagged Transactions',
      groups: [
        { label: 'True Positives (Actual Fraud)', count: 60, color: '#34d399' },
        { label: 'False Positives (Legitimate)', count: 20, color: '#f59e0b' },
      ],
      note: 'Precision focuses strictly on predictions the model labeled positive.',
    },
    accessibleDescription:
      'Ratio chart of flagged transactions showing 60 True Positives (Actual Fraud) and 20 False Positives (Legitimate).',
    hints: [
      'Recall the definition: Precision = TP / (TP + FP).',
      'Total flagged alerts = 60 + 20 = 80.',
      'Divide 60 by 80 and convert to a percentage.',
    ],
  },
  {
    id: 'ds-p20',
    skillSlug: 'data-science',
    conceptSlug: 'metrics',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Diagnostic Screening Recall',
    scenario:
      'In a clinical evaluation, 120 patients truly had a respiratory infection confirmed by lab PCR. A rapid screening test correctly detected 96 of those cases and missed 24.',
    prompt: 'What is the recall (sensitivity, in %) of the rapid screening test?',
    numericUnit: '%',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Lab-Confirmed Positive Patients (n = 120)',
      groups: [
        { label: 'Detected (True Positives)', count: 96, color: '#22d3ee' },
        { label: 'Missed (False Negatives)', count: 24, color: '#f43f5e' },
      ],
      note: 'Recall measures coverage among all truly positive cases.',
    },
    accessibleDescription:
      'Ratio chart of 120 lab-confirmed positive patients: 96 detected (True Positives) and 24 missed (False Negatives).',
    hints: [
      'Recall (Sensitivity) = TP / (TP + FN).',
      'Check the total actual positive patients: 96 + 24 = 120.',
      'Compute 96 ÷ 120 and multiply by 100.',
    ],
  },
  {
    id: 'ds-p21',
    skillSlug: 'data-science',
    conceptSlug: 'ab-testing',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Stopping an Experiment Too Early',
    scenario:
      'A checkout A/B test is scheduled to run for 14 days to reach the required sample size. The product manager checks the dashboard every morning and stops the test on Day 3 the moment the p-value dips to 0.04.',
    prompt: 'Why is this "peeking and stopping early" practice statistically risky?',
    options: [
      'It guarantees zero false negatives in production',
      'Repeatedly stopping as soon as p < 0.05 inflates the false-positive rate well above 5%',
      'P-values always decrease monotonically as more users enter a test',
      'Running for fewer days makes the confidence interval artificially wider than reality',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Observed Variant Lift by Day (Planned 14-Day Window)',
      xLabel: 'Day',
      yLabel: 'Lift (pts)',
      points: [
        { label: 'Day 1', value: 4.1 },
        { label: 'Day 2', value: 1.4 },
        { label: 'Day 3', value: 3.6, highlight: true },
        { label: 'Day 4', value: 0.8 },
        { label: 'Day 5', value: -0.4 },
        { label: 'Day 6', value: 0.3 },
      ],
    },
    accessibleDescription:
      'Bar chart of daily observed variant lift fluctuating sharply: Day 1 is 4.1, Day 2 is 1.4, Day 3 is 3.6 (highlighted stop point), Day 4 is 0.8, Day 5 is -0.4, and Day 6 is 0.3.',
    hints: [
      'Early noisy fluctuations swing above and below the true effect.',
      'Checking every day gives random chance multiple opportunities to trigger p < 0.05.',
      'Fixed-horizon tests require waiting for the pre-committed sample size (or using sequential testing methods).',
    ],
  },
  {
    id: 'ds-p22',
    skillSlug: 'data-science',
    conceptSlug: 'ab-testing',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Relative Conversion Lift Calculation',
    scenario:
      'In a properly randomized pricing-page experiment with 2,000 visitors per arm, Control achieved 80 signups (4.0% conversion) and Treatment achieved 100 signups (5.0% conversion).',
    prompt: 'What is the RELATIVE percentage lift (%) of Treatment over Control?',
    numericUnit: '%',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Experiment Conversions (2,000 Visitors Each)',
      groups: [
        { label: 'Control Signups (of 2,000)', count: 80, color: '#64748b' },
        { label: 'Treatment Signups (of 2,000)', count: 100, color: '#a855f7' },
      ],
      note: 'Distinguish carefully between percentage-point difference and relative percentage lift.',
    },
    accessibleDescription:
      'Ratio bars showing Control with 80 signups out of 2,000 visitors and Treatment with 100 signups out of 2,000 visitors.',
    hints: [
      'The absolute difference is +1.0 percentage point (5.0% − 4.0%).',
      'Relative lift divides the gain by the Control baseline: (5.0 − 4.0) ÷ 4.0.',
      'Equivalently, (100 − 80) ÷ 80, then multiply by 100.',
    ],
  },
  {
    id: 'ds-p23',
    skillSlug: 'data-science',
    conceptSlug: 'bias-confounding',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Fitness App Survivorship Bias',
    scenario:
      'A wellness startup sends a satisfaction survey exclusively to subscribers who remained active for 90+ consecutive days and reports: "92% of users love our daily workout reminders!"',
    prompt: 'Select ALL valid critiques or corrective steps for this finding.',
    options: [
      'The sample suffers from survivorship bias because churned users were excluded',
      'Those who disliked the reminders likely canceled before Day 90',
      'Include a sample of canceled/inactive users or exit surveys to get an unbiased view',
      'Survey only users who renewed for a full year to make the score even cleaner',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Who Entered the Survey?',
      nodes: [
        { id: 'all', label: 'All New Signups (Day 0)', role: 'entity' },
        { id: 'churn', label: 'Canceled Before Day 90 (Excluded)', role: 'factor' },
        { id: 'active', label: 'Active 90+ Days (Surveyed)', role: 'outcome' },
      ],
      edges: [
        { from: 'all', to: 'churn', label: 'dropped out', kind: 'blocks' },
        { from: 'all', to: 'active', label: 'survived filter', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing all new signups splitting into churned users before Day 90 (excluded) and active 90+ day users (the only group surveyed).',
    hints: [
      'Notice which segment disappeared before the survey was sent.',
      'Narrowing to even longer-term subscribers worsens the filter bias.',
      'Three options properly diagnose or mitigate survivorship bias.',
    ],
  },
  {
    id: 'ds-p24',
    skillSlug: 'data-science',
    conceptSlug: 'bias-confounding',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'short_written',
    scenarioTitle: 'Optional Tutoring Program Claim',
    scenario:
      'A university posts: "Students who attended our optional peer-tutoring lab scored 14 points higher on the final exam than those who did not, proving the lab raises scores by 14 points."',
    prompt:
      'In 2–3 sentences, explain why this observational claim may be biased by confounding/self-selection and propose one fairer way to estimate the true effect.',
    rubricCriteria: [
      'Identifies self-selection bias or confounding (e.g., motivation, prior grades, study hours)',
      'Explains why correlation does not prove a 14-point causal gain',
      'Proposes a stronger evaluation design (randomization, control group, or baseline matching)',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Observational Study Structure',
      nodes: [
        { id: 'choice', label: 'Optional Attendance', role: 'option' },
        { id: 'latent', label: 'Prior Preparation / Motivation?', role: 'factor' },
        { id: 'score', label: 'Final Exam Score (+14 pts)', role: 'outcome' },
      ],
      edges: [
        { from: 'latent', to: 'choice', label: 'may influence', kind: 'questions' },
        { from: 'latent', to: 'score', label: 'may influence', kind: 'questions' },
        { from: 'choice', to: 'score', label: 'claimed cause', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Diagram showing Prior Preparation / Motivation potentially influencing both Optional Attendance and Final Exam Score (+14 pts).',
    hints: [
      'Who chooses to sign up for optional tutoring — is it a random cross-section?',
      'Name a trait like prior grades, motivation, or study time that drives both attendance and scores.',
      'Mention randomized assignment, comparing gain from a pretest, or matching similar prior-GPA students.',
    ],
  },
  {
    id: 'ds-p25',
    skillSlug: 'data-science',
    conceptSlug: 'visualization-choice',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Two-Year Monthly Churn Trajectory',
    scenario:
      'A SaaS analytics team needs to visualize monthly customer churn rate across 24 consecutive months so stakeholders can see seasonality, gradual drift, and the exact month a retention update shipped.',
    prompt: 'Which visual choice communicates this 24-month sequence most effectively?',
    options: [
      'A line chart with time on the X-axis and a vertical marker noting the retention update month',
      'A 24-slice pie chart labeled with monthly percentages',
      'A table of 24 unordered rows sorted by churn value',
      'A radar chart wrapping January through December twice',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Selected Quarterly Snapshots of Monthly Churn (%)',
      xLabel: 'Period',
      yLabel: 'Churn (%)',
      points: [
        { label: 'M1', value: 5.8 },
        { label: 'M6', value: 5.5 },
        { label: 'M12', value: 6.1 },
        { label: 'M18', value: 4.9 },
        { label: 'M24', value: 4.2 },
      ],
    },
    accessibleDescription:
      'Chart of five churn snapshots across 24 months: M1 5.8%, M6 5.5%, M12 6.1%, M18 4.9%, and M24 4.2%.',
    hints: [
      'Think about how viewers visually trace direction and inflection points over continuous time.',
      'Annotating the release date connects business actions directly to slope changes.',
      'Circular charts like pies and radars obscure sequential time trends.',
    ],
  },
  {
    id: 'ds-p26',
    skillSlug: 'data-science',
    conceptSlug: 'visualization-choice',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Fixing a Cluttered 14-Category Pie Chart',
    scenario:
      'A product report shows a pie chart of 14 bug categories where 10 slices are each between 1% and 3% with overlapping labels and similar colors.',
    prompt: 'Select ALL redesign improvements that make the category breakdown easy to read.',
    options: [
      'Switch to a horizontal bar chart sorted from largest to smallest count',
      'Group the smallest tail categories into a clear "Other" bucket with a footnote',
      'Label bars directly with exact counts or percentages to remove eye-jumping',
      'Rotate the pie chart into 3D perspective to give small slices more depth',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Top 5 Categories vs Long Tail (Share %)',
      xLabel: 'Category',
      yLabel: 'Share %',
      points: [
        { label: 'Auth', value: 28 },
        { label: 'Sync', value: 22 },
        { label: 'UI', value: 16 },
        { label: 'Export', value: 12 },
        { label: 'Other (10)', value: 22 },
      ],
    },
    accessibleDescription:
      'Bar chart summarizing bug share: Auth 28%, Sync 22%, UI 16%, Export 12%, and Other (10 categories) 22%.',
    hints: [
      'Three choices simplify comparison and eliminate overlapping labels.',
      '3D perspective distorts perceived slice sizes and hurts readability.',
      'Direct labels and grouping tiny tails help readers spot top priorities instantly.',
    ],
  },
  {
    id: 'ds-p27',
    skillSlug: 'data-science',
    conceptSlug: 'ml-evaluation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Customer Churn F1 Score Calculation',
    scenario:
      'An evaluation run of a subscription churn model produces the confusion matrix shown in the table for 500 accounts.',
    prompt: 'What is the F1 score of this model expressed as a percentage (%)?',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'churn_confusion_matrix',
          columns: ['actual_status', 'predicted_churn', 'predicted_stay'],
          rows: [
            ['Actual Churn', 60, 20],
            ['Actual Stay', 20, 400],
          ],
        },
      ],
      note: 'Recall that F1 is the harmonic mean of Precision and Recall.',
    },
    accessibleDescription:
      'Confusion matrix table churn_confusion_matrix: Actual Churn has 60 predicted churn (TP) and 20 predicted stay (FN); Actual Stay has 20 predicted churn (FP) and 400 predicted stay (TN).',
    hints: [
      'First compute Precision = TP / (TP + FP) = 60 / (60 + 20).',
      'Next compute Recall = TP / (TP + FN) = 60 / (60 + 20).',
      'Apply F1 = 2 × (Precision × Recall) / (Precision + Recall) and express as a percentage.',
    ],
  },
  {
    id: 'ds-p28',
    skillSlug: 'data-science',
    conceptSlug: 'ml-evaluation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Diagnosing High Train vs Low Validation Score',
    scenario:
      'A deep decision tree trained to predict apartment lease renewals achieves 97% accuracy on the training set but drops to 68% accuracy on the validation set.',
    prompt: 'What issue is happening and what is the most sensible next step?',
    options: [
      'Underfitting — remove features and stop training even earlier',
      'Overfitting — constrain tree depth/regularize, simplify the model, or gather more training data',
      'Perfect generalization — deploy immediately without changes',
      'Label leakage in the validation set causing artificially high validation scores',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Observed Model Performance Gap',
      nodes: [
        { id: 'train', label: 'Training Accuracy: 97%', role: 'entity' },
        { id: 'val', label: 'Validation Accuracy: 68%', role: 'outcome' },
        { id: 'gap', label: '29-Point Generalization Gap', role: 'factor' },
      ],
      edges: [
        { from: 'train', to: 'gap', label: 'far above unseen data', kind: 'questions' },
        { from: 'val', to: 'gap', label: 'fails to generalize', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Relationship graph contrasting Training Accuracy of 97% against Validation Accuracy of 68%, highlighting a 29-point generalization gap.',
    hints: [
      'Memorizing training noise yields impressive training accuracy but poor unseen performance.',
      'Compare underfitting (both low) vs overfitting (train high, validation low).',
      'Limiting complexity or adding diverse examples shrinks the generalization gap.',
    ],
  },
  {
    id: 'ds-p29',
    skillSlug: 'data-science',
    conceptSlug: 'feature-engineering',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Encoding Categorical Columns Safely',
    scenario:
      'A linear regression model needs to use a customer table containing `city` (nominal: Austin, Boston, Denver), `plan_tier` (ordered: Basic < Pro < Enterprise), and `signup_month`.',
    prompt: 'Select ALL appropriate encoding decisions for a linear model.',
    options: [
      'One-hot encode `city` so the model does not assume Denver > Boston > Austin',
      'Use ordinal encoding (e.g., 0, 1, 2) for `plan_tier` only if monotonic order makes sense (or one-hot to be flexible)',
      'Assign arbitrary integers like Austin=1, Boston=2, Denver=3 so distance implies geographic rank',
      'Drop one dummy column (or add regularization) when one-hot encoding for unregularized linear regression',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'customer_features',
          columns: ['customer_id', 'city', 'plan_tier', 'monthly_spend'],
          rows: [
            ['C1', 'Austin', 'Basic', 19],
            ['C2', 'Boston', 'Pro', 49],
            ['C3', 'Denver', 'Enterprise', 129],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table customer_features showing customer_id, nominal city names, ordered plan_tier values, and numeric monthly_spend.',
    hints: [
      'Linear models multiply numeric encodings by a single slope weight.',
      'Ask which column has a real mathematical ranking vs pure category labels.',
      'One option invents a false ordering among unrelated cities.',
    ],
  },
  {
    id: 'ds-p30',
    skillSlug: 'data-science',
    conceptSlug: 'feature-engineering',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Scaling Before Splitting Data',
    scenario:
      'A data scientist standardizes all numeric features (subtracting the global mean and dividing by the global standard deviation) on the ENTIRE dataset before splitting into 80% train and 20% test.',
    prompt: 'What problem does this workflow introduce?',
    options: [
      'It causes subtle data leakage because test-set distribution statistics influence training normalization',
      'Standardization always deletes negative values from the test set',
      'It makes the training set completely unusable for gradient descent',
      'It eliminates all variance from the target variable',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Dataset Partition Order',
      totalValue: 100,
      unit: '%',
      segments: [
        { label: 'Train Split (fit scaler here)', amountLabel: '80%', percent: 80, color: '#22d3ee' },
        { label: 'Test Split (transform only)', amountLabel: '20%', percent: 20, color: '#a855f7' },
      ],
      note: 'Ask which partition statistics are legitimately known at training time.',
    },
    accessibleDescription:
      'Bar split showing 80% Train Split (fit scaler here) and 20% Test Split (transform only).',
    hints: [
      'In production, you do not know the mean and standard deviation of tomorrow’s unseen records.',
      'Using global stats leaks information from the holdout set into preprocessing.',
      'Always fit preprocessing transformers on training data only, then apply them to validation/test.',
    ],
  },
  {
    id: 'ds-p31',
    skillSlug: 'data-science',
    conceptSlug: 'probability-distributions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Right-Skewed Grocery Order Values',
    scenario:
      'An online grocer plots order value distribution: most households spend $35–$75, while a small tail of office catering orders reaches $600–$1,200.',
    prompt: 'Which statement accurately describes the distribution and typical order value?',
    options: [
      'The distribution is symmetric, so mean and median are identical',
      'The distribution is right-skewed; the mean is pulled higher than the median, so median/IQR better describe a typical order',
      'The distribution is left-skewed because most values sit on the left',
      'The catering tail guarantees the median exceeds $600',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Order Count by Basket Value Range',
      xLabel: 'Basket ($)',
      yLabel: 'Orders',
      points: [
        { label: '0–50', value: 420 },
        { label: '50–100', value: 380 },
        { label: '100–200', value: 110 },
        { label: '200–400', value: 45 },
        { label: '400–800', value: 25 },
        { label: '800+', value: 12 },
      ],
    },
    accessibleDescription:
      'Histogram-style bar chart showing steep right skew: 420 orders in 0–50, 380 in 50–100, dropping to 110, 45, 25, and 12 in the 800+ range.',
    hints: [
      'Skew direction is named after the side where the long tail stretches.',
      'High outliers tug the arithmetic mean toward the tail much more than the median.',
      'Robust summaries like median and IQR stay anchored to typical households.',
    ],
  },
  {
    id: 'ds-p32',
    skillSlug: 'data-science',
    conceptSlug: 'probability-distributions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Independent Backup Sensor Miss Rate',
    scenario:
      'A cold-storage warehouse uses two completely independent temperature monitors. Each monitor has a 20% chance (0.20) of failing to trigger an alert during a sudden cooling outage.',
    prompt: 'What is the probability (%) that BOTH independent monitors fail to trigger an alert during the same outage?',
    numericUnit: '%',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'probability',
      title: 'Individual Monitor Miss Probability',
      groups: [
        { label: 'Monitor A misses outage', count: 20, color: '#f59e0b' },
        { label: 'Monitor B misses outage', count: 20, color: '#f43f5e' },
      ],
      note: 'Independence allows multiplying individual event probabilities.',
    },
    accessibleDescription:
      'Probability bars showing Monitor A has a 20% miss chance and Monitor B has a 20% miss chance, independently.',
    hints: [
      'Convert 20% into a decimal: 0.20.',
      'For independent events, P(A and B) = P(A) × P(B).',
      'Multiply 0.20 × 0.20 and convert the result back to a percentage.',
    ],
  },
  {
    id: 'ds-p33',
    skillSlug: 'data-science',
    conceptSlug: 'data-cleaning',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'short_written',
    scenarioTitle: 'Non-Random Missing Income Field',
    scenario:
      'In a loan-risk dataset, 18% of applicants left `annual_income` blank. Quick exploration shows applicants with blank income default at twice the rate of applicants who reported income.',
    prompt:
      'In 2–3 sentences, explain why simply dropping those rows or filling them with the average income is risky, and describe one safer strategy.',
    rubricCriteria: [
      'Notes that missingness is informative / not random (linked to higher default risk)',
      'Explains how dropping rows or plain mean imputation hides risk or biases the model',
      'Recommends adding a missingness indicator flag or analyzing/modeling missing separately',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'loan_missingness_summary',
          columns: ['income_status', 'applicants', 'default_rate_pct'],
          rows: [
            ['Reported', 8200, 4.1],
            ['Blank / NULL', 1800, 8.4],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table loan_missingness_summary showing 8,200 applicants with reported income have a 4.1% default rate, while 1,800 with blank income have an 8.4% default rate.',
    hints: [
      'Compare default rates between reported (4.1%) and blank (8.4%) income groups.',
      'Ask what signal gets destroyed if you blend blank rows into the average or drop them.',
      'A binary `income_missing` flag lets a model preserve that predictive signal explicitly.',
    ],
  },
  {
    id: 'ds-p34',
    skillSlug: 'data-science',
    conceptSlug: 'metrics',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Cumulative Downloads Vanity Metric',
    scenario:
      'A mobile learning app celebrates hitting 100,000 all-time downloads. Meanwhile, internal logs show 75,000 users uninstalled or stopped opening the app within two weeks, and only 12,000 remain active monthly.',
    prompt: 'Why is "all-time downloads" a poor north-star metric for product health?',
    options: [
      'Cumulative totals can only go up, masking severe retention drops and churn',
      'Downloads are harder to count accurately than emotional satisfaction',
      'Monthly active users never correlate with sustainable product value',
      'Product teams should always ignore numbers above 10,000',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'All-Time Cumulative Downloads',
      totalValue: 100000,
      unit: 'users',
      segments: [
        { label: 'Churned / Inactive', amountLabel: '75,000', value: 75000, color: '#f43f5e' },
        { label: 'Occasional', amountLabel: '13,000', value: 13000, color: '#f59e0b' },
        { label: 'Monthly Active', amountLabel: '12,000', value: 12000, color: '#34d399' },
      ],
    },
    accessibleDescription:
      'Breakdown bar of 100,000 all-time downloads: 75,000 churned/inactive, 13,000 occasional, and 12,000 monthly active.',
    hints: [
      'Can a cumulative total ever decrease when product quality breaks?',
      'Contrast vanity growth totals against ongoing engagement or retention rates.',
      'Actionable metrics reveal whether users actually stick around and benefit.',
    ],
  },
  {
    id: 'ds-p35',
    skillSlug: 'data-science',
    conceptSlug: 'statistics',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Comparing Precision Across Two Machines',
    scenario:
      'Two CNC machines cut aluminum bolts targeting 50.0 mm length. Both machines achieve an exact average length of 50.0 mm across 1,000 bolts, but Machine A has standard deviation 0.2 mm while Machine B has standard deviation 1.8 mm.',
    prompt: 'What does comparing standard deviation tell the quality engineer?',
    options: [
      'Machine B produces more consistent bolts because higher spread is better',
      'Machine A produces far more consistent bolts clustered tightly around 50.0 mm, with fewer out-of-spec defects',
      'Both machines have identical scrap rates because their means match',
      'Standard deviation only matters when the mean equals zero',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Bolt Length Standard Deviation (×10 tenths of mm)',
      groups: [
        { label: 'Machine A SD (0.2 mm)', count: 2, color: '#34d399' },
        { label: 'Machine B SD (1.8 mm)', count: 18, color: '#f43f5e' },
      ],
      note: 'Both machines share an identical mean bolt length of 50.0 mm.',
    },
    accessibleDescription:
      'Comparison bars showing Machine A standard deviation of 0.2 mm versus Machine B standard deviation of 1.8 mm, with both machines averaging 50.0 mm.',
    hints: [
      'Two datasets with the exact same average can behave very differently in spread.',
      'Standard deviation quantifies typical distance from the mean.',
      'Tighter clustering around the target reduces rejected parts.',
    ],
  },

  // ================= HARD (ds-p36 – ds-p50) =================
  {
    id: 'ds-p36',
    skillSlug: 'data-science',
    conceptSlug: 'data-interpretation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Weighted Regional Customer Score',
    scenario:
      'A telecom company runs customer satisfaction surveys (1–5 scale) in two regions. An intern averages the two regional means (4.5 and 3.5) and reports 4.0 overall, ignoring sample sizes.',
    prompt: 'What is the TRUE weighted average satisfaction score across all 1,000 respondents?',
    numericUnit: 'points',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'regional_csat',
          columns: ['region', 'respondents', 'mean_score'],
          rows: [
            ['North', 200, 4.5],
            ['South', 800, 3.5],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table regional_csat showing North with 200 respondents (mean 4.5) and South with 800 respondents (mean 3.5).',
    hints: [
      'Unweighted averaging treats 200 people and 800 people as equally sized.',
      'Compute total score points for each region: respondents × mean_score.',
      'Sum total points across both regions and divide by 1,000 total respondents.',
    ],
  },
  {
    id: 'ds-p37',
    skillSlug: 'data-science',
    conceptSlug: 'data-interpretation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'short_written',
    scenarioTitle: 'Device Mix Simpson’s Paradox',
    scenario:
      'Overall checkout conversion climbed from 34.0% in Q1 (340/1,000) to 41.0% in Q2 (410/1,000). Yet when segmented by device, Mobile dropped from 50% to 45% and Desktop dropped from 30% to 25%.',
    prompt:
      'In 2–3 sentences, explain how overall conversion increased while BOTH device segments declined, and state what the team should do next.',
    rubricCriteria: [
      'Identifies mix shift / Simpson\'s paradox (traffic shifted from Desktop to higher-converting Mobile)',
      'Points out that within-segment performance actually worsened in both channels',
      'Recommends investigating root causes separately by device rather than celebrating aggregate gain',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Device Traffic Share vs Conversion Inputs',
      xLabel: 'Segment',
      yLabel: 'Visitors',
      points: [
        { label: 'Q1 Mob', value: 200 },
        { label: 'Q1 Desk', value: 800 },
        { label: 'Q2 Mob', value: 800, highlight: true },
        { label: 'Q2 Desk', value: 200 },
      ],
      table: {
        headers: ['Period', 'Mobile (conv/total)', 'Desktop (conv/total)'],
        rows: [
          ['Q1', '100 / 200', '240 / 800'],
          ['Q2', '360 / 800', '50 / 200'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table showing Q1 had 200 Mobile (100 converted) and 800 Desktop (240 converted), while Q2 shifted to 800 Mobile (360 converted) and 200 Desktop (50 converted).',
    hints: [
      'Look at the shift in visitor mix: Mobile jumped from 20% of traffic to 80%.',
      'Even after dropping 5 points, Mobile still converts higher (45%) than Desktop (25%).',
      'Never declare checkout UX "better" when every individual segment declined.',
    ],
  },
  {
    id: 'ds-p38',
    skillSlug: 'data-science',
    conceptSlug: 'statistics',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Extended Warranty Expected Profit',
    scenario:
      'An electronics retailer prices an extended warranty and models three mutually exclusive claim outcomes per policy sold: no claim (+$60 profit, 85% probability), minor repair (−$100 net, 12% probability), or full replacement (−$400 net, 3% probability).',
    prompt: 'What is the expected net profit (in dollars) per warranty policy sold?',
    numericUnit: 'dollars',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Policy Outcome Probabilities (%)',
      xLabel: 'Outcome',
      yLabel: 'Probability %',
      points: [
        { label: 'No Claim', value: 85 },
        { label: 'Minor', value: 12 },
        { label: 'Replace', value: 3 },
      ],
      table: {
        headers: ['Outcome', 'Probability', 'Net Value ($)'],
        rows: [
          ['No Claim', '0.85', '+60'],
          ['Minor Repair', '0.12', '-100'],
          ['Full Replace', '0.03', '-400'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and payoff table: No Claim 85% (+$60), Minor Repair 12% (-$100), Full Replace 3% (-$400).',
    hints: [
      'Expected value is the sum of (probability × outcome value) across all three states.',
      'Carefully keep the negative signs on the repair (−100) and replacement (−400) terms.',
      'Compute each weighted term separately before summing them.',
    ],
  },
  {
    id: 'ds-p39',
    skillSlug: 'data-science',
    conceptSlug: 'data-cleaning',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Auditing a Churn Dataset for Target Leakage',
    scenario:
      'Before training a model to predict whether an active customer will cancel next month, you audit four candidate feature columns in the warehouse table.',
    prompt: 'Select ALL columns that represent dangerous target leakage and MUST be excluded from training.',
    options: [
      '`cancellation_email_sent_at` (timestamp logged when a cancellation confirmation is emailed)',
      '`refund_issued_flag` (set to 1 only after an account terminates and receives a prorated refund)',
      '`last_30d_active_days` (count of days the customer logged in prior to prediction date)',
      '`acquisition_channel` (marketing channel used when the customer originally signed up)',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'churn_training_candidates',
          columns: ['acct_id', 'acquisition_channel', 'last_30d_active_days', 'cancellation_email_sent_at', 'refund_issued_flag'],
          rows: [
            ['A1', 'Organic', 24, null, 0],
            ['A2', 'Paid', 3, '2026-05-12', 1],
          ],
        },
      ],
      note: 'Prediction time: the 1st of the month while accounts are still active.',
    },
    accessibleDescription:
      'Table churn_training_candidates with columns acct_id, acquisition_channel, last_30d_active_days, cancellation_email_sent_at, and refund_issued_flag for two sample accounts.',
    hints: [
      'Ask which columns could ONLY be known after the customer already canceled.',
      'Features logged before the prediction date are safe to use.',
      'Two columns occur strictly as consequences of churning and must be removed.',
    ],
  },
  {
    id: 'ds-p40',
    skillSlug: 'data-science',
    conceptSlug: 'metrics',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Threshold Shift Impact on Recall',
    scenario:
      'A wildfire smoke detector classifier has 100 true smoke events and 900 clear intervals. The team lowers the alert probability threshold from 0.70 to 0.35 to catch more real smoke events, producing the counts below.',
    prompt: 'What is the NEW recall (%) at threshold 0.35?',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'threshold_comparison',
          columns: ['threshold', 'tp', 'fp', 'fn', 'tn'],
          rows: [
            [0.70, 40, 10, 60, 890],
            [0.35, 70, 30, 30, 870],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table threshold_comparison showing threshold 0.70 (TP 40, FP 10, FN 60, TN 890) and threshold 0.35 (TP 70, FP 30, FN 30, TN 870).',
    hints: [
      'Focus strictly on row 2 (threshold 0.35).',
      'Recall = TP / (TP + FN) — ignore FP and TN for recall.',
      'Divide 70 by (70 + 30) and multiply by 100.',
    ],
  },
  {
    id: 'ds-p41',
    skillSlug: 'data-science',
    conceptSlug: 'ab-testing',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Marketplace Interference in Driver Pricing',
    scenario:
      'A rideshare team tests a new surge-pay bonus by randomly assigning 50% of drivers inside the SAME city to Treatment and 50% to Control. Treated drivers grab rides faster, leaving fewer rides available for Control drivers.',
    prompt: 'Which randomization unit fixes this spillover (interference) bias?',
    options: [
      'Randomize even more finely at the individual trip level inside the same city',
      'Cluster-randomize by separate metro areas or use time-based switchback windows across the city',
      'Remove the Control group entirely and track historical averages only',
      'Compare treated drivers during rush hour against control drivers at 3 AM',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Shared Marketplace Pool Conflict',
      nodes: [
        { id: 'treat', label: 'Treated Drivers (Bonus)', role: 'option' },
        { id: 'pool', label: 'Finite Rider Demand Pool', role: 'factor' },
        { id: 'ctrl', label: 'Control Drivers (No Bonus)', role: 'option' },
      ],
      edges: [
        { from: 'treat', to: 'pool', label: 'captures more rides', kind: 'supports' },
        { from: 'pool', to: 'ctrl', label: 'fewer rides left (spillover)', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing Treated Drivers and Control Drivers competing for the same Finite Rider Demand Pool, creating spillover.',
    hints: [
      'Standard A/B tests assume one user’s treatment does not alter another user’s outcome (SUTVA).',
      'When two groups compete for the same finite demand, Control performance drops artificially.',
      'Separating groups by geography or alternating time blocks isolates market effects.',
    ],
  },
  {
    id: 'ds-p42',
    skillSlug: 'data-science',
    conceptSlug: 'ab-testing',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'short_written',
    scenarioTitle: 'Multiple Testing Color Hunt',
    scenario:
      'A growth team tests 20 different checkout button colors simultaneously against Control using α = 0.05 with no correction. Nineteen colors show no effect, while "Forest Green" hits p = 0.03, and the team celebrates a breakthrough.',
    prompt:
      'In 2–3 sentences, explain why finding one p < 0.05 result across 20 tests is expected by pure chance and name one safeguard before shipping Forest Green.',
    rubricCriteria: [
      'Explains multiple testing / false positive rate (20 × 0.05 = 1 expected false discovery by chance)',
      'States that p = 0.03 alone is weak evidence without adjustment',
      'Recommends correction (Bonferroni/FDR) or running a fresh confirmatory holdout test',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Lowest p-Values Across 20 Tested Colors',
      xLabel: 'Variant',
      yLabel: 'p-value',
      points: [
        { label: 'Green', value: 0.03, highlight: true },
        { label: 'Teal', value: 0.14 },
        { label: 'Coral', value: 0.22 },
        { label: 'Slate', value: 0.41 },
        { label: 'Amber', value: 0.68 },
      ],
    },
    accessibleDescription:
      'Bar chart of the five lowest p-values among 20 button-color tests: Green 0.03 (highlighted), Teal 0.14, Coral 0.22, Slate 0.41, and Amber 0.68.',
    hints: [
      'Even if zero colors have any real effect, 5% of tests pass p < 0.05 by luck.',
      'Calculate roughly how many false positives you expect out of 20 independent tests.',
      'Mention Bonferroni/FDR correction OR replicating Forest Green in a single new A/B test.',
    ],
  },
  {
    id: 'ds-p43',
    skillSlug: 'data-science',
    conceptSlug: 'bias-confounding',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Hospitalized Patient Collider Paradox',
    scenario:
      'In the general population, broken limbs and rare heart arrhythmias are unrelated. Yet when a researcher restricts analysis ONLY to hospitalized patients, the two appear negatively correlated — patients admitted with fractures rarely have arrhythmias.',
    prompt: 'What statistical bias produces this misleading negative association?',
    options: [
      'Collider bias — conditioning on hospitalization (a common effect of both causes) creates a spurious link',
      'Survivor growth — fractures medically prevent heart arrhythmias',
      'Measurement rounding from hospital billing software',
      'Confirmation bias caused by using too large a population sample',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Causal Structure of Hospital Sample',
      nodes: [
        { id: 'frac', label: 'Severe Fracture', role: 'factor' },
        { id: 'hosp', label: 'Hospitalized (Conditioned On)', role: 'outcome' },
        { id: 'heart', label: 'Heart Arrhythmia', role: 'factor' },
      ],
      edges: [
        { from: 'frac', to: 'hosp', label: 'causes admission', kind: 'supports' },
        { from: 'heart', to: 'hosp', label: 'causes admission', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Causal DAG showing Severe Fracture and Heart Arrhythmia both pointing into Hospitalized (which the sample is restricted to).',
    hints: [
      'Notice the arrow directions: two independent causes point INTO hospitalization.',
      'If someone is already in the hospital and does NOT have a fracture, they are much more likely to have another serious cause.',
      'This specific selection artifact is named after the node where two arrows collide.',
    ],
  },
  {
    id: 'ds-p44',
    skillSlug: 'data-science',
    conceptSlug: 'bias-confounding',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Structured Causal Audit Workflow',
    scenario:
      'Before recommending a company-wide policy change from observational data, your analytics lead asks you to run a disciplined causal review.',
    prompt: 'Order the four causal investigation steps from initial hypothesis framing to final robustness testing.',
    orderingItems: [
      'Run sensitivity checks to see how strong an unmeasured confounder would need to be to flip the conclusion',
      'Map hypothesized causal links, confounders, and colliders before running regressions',
      'Stratify, match, or design a randomized trial to balance observed confounders',
      'Check baseline covariate balance between the exposed and unexposed groups',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Causal Inquiry Milestones',
      nodes: [
        { id: 'dag', label: 'Causal Diagram', role: 'premise' },
        { id: 'bal', label: 'Balance Check', role: 'entity' },
        { id: 'adj', label: 'Adjustment / Trial', role: 'option' },
        { id: 'sens', label: 'Sensitivity Test', role: 'outcome' },
      ],
      edges: [
        { from: 'dag', to: 'bal', label: 'guides', kind: 'implies' },
        { from: 'adj', to: 'sens', label: 'followed by', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Relationship diagram displaying four causal audit milestones: Causal Diagram, Balance Check, Adjustment/Trial, and Sensitivity Test.',
    hints: [
      'Start by sketching assumptions (DAG) so you know which variables to check and avoid conditioning on colliders.',
      'Next inspect whether comparison groups differ at baseline.',
      'End with robustness/sensitivity testing after adjusting or running an experiment.',
    ],
  },
  {
    id: 'ds-p45',
    skillSlug: 'data-science',
    conceptSlug: 'visualization-choice',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'short_written',
    scenarioTitle: 'Communicating Forecast Uncertainty',
    scenario:
      'An inventory planner shows executives a single razor-thin line forecasting 12,500 unit sales next quarter. Historical forecast errors fluctuate by ±2,500 units, yet no uncertainty range appears on the chart.',
    prompt:
      'In 2–3 sentences, explain the decision risk of showing only a point forecast and describe two visual or wording improvements you would make.',
    rubricCriteria: [
      'Explains risk of false precision (stockouts or overstocking if reality deviates)',
      'Recommends adding a confidence/prediction interval band or range (e.g., 10k–15k)',
      'Includes plain-language assumption/error context or scenario planning guidance',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Historical Actual Sales vs Forecast Error Context',
      xLabel: 'Quarter',
      yLabel: 'Units (k)',
      points: [
        { label: 'Q1', value: 9.8 },
        { label: 'Q2', value: 13.4 },
        { label: 'Q3', value: 10.6 },
        { label: 'Q4', value: 12.1 },
      ],
    },
    accessibleDescription:
      'Bar chart of past four quarters sales in thousands: Q1 9.8, Q2 13.4, Q3 10.6, and Q4 12.1.',
    hints: [
      'What happens if operations orders exact parts for 12,500 assuming zero error?',
      'Adding a shaded band or min/mid/max scenarios makes uncertainty visible at a glance.',
      'Plainly note historical error magnitude and key assumptions behind the estimate.',
    ],
  },
  {
    id: 'ds-p46',
    skillSlug: 'data-science',
    conceptSlug: 'ml-evaluation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Random K-Fold on Grid Load Time Series',
    scenario:
      'An energy analyst predicts next-day electricity demand across 3 years of hourly logs using random 5-fold cross-validation. Offline error looks remarkably low, but real-world production forecasts miss badly.',
    prompt: 'Why did random K-fold overstate model accuracy?',
    options: [
      'Random shuffling places future hours inside the training fold, letting the model peek across adjacent timestamps',
      'K-fold cross-validation only works on binary classification targets',
      'Hourly electricity demand has zero autocorrelation across consecutive days',
      'Five folds always overfits more severely than training on 100% of data without validation',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'shuffled_fold_sample',
          columns: ['timestamp', 'load_mw', 'random_fold_role'],
          rows: [
            ['2025-07-01 12:00', 812, 'Train'],
            ['2025-07-01 13:00', 824, 'Validation'],
            ['2025-07-01 14:00', 831, 'Train'],
          ],
        },
      ],
      note: 'Notice how both neighboring hours sit inside Train while predicting 13:00.',
    },
    accessibleDescription:
      'Table shuffled_fold_sample showing 12:00 and 14:00 assigned to Train while predicting the sandwiched 13:00 Validation row.',
    hints: [
      'Look at the timestamps surrounding the Validation row (13:00).',
      'In production, you never observe 14:00 before forecasting 13:00.',
      'Chronological expanding/rolling windows train strictly on the past and evaluate on the future.',
    ],
  },
  {
    id: 'ds-p47',
    skillSlug: 'data-science',
    conceptSlug: 'ml-evaluation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Leak-Free ML Evaluation Sequence',
    scenario:
      'You are building an end-to-end credit-scoring workflow for an external regulatory audit that checks carefully for data leakage.',
    prompt: 'Put the four modeling steps in strict leak-free chronological order.',
    orderingItems: [
      'Report final unbiased performance once on the locked test split',
      'Tune model hyperparameters using validation performance',
      'Split raw labeled data into train, validation, and locked test sets',
      'Fit missing-value imputers and feature scalers using training rows only',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Audited Dataset Split',
      totalValue: 100,
      unit: '%',
      segments: [
        { label: 'Train', amountLabel: '60%', percent: 60, color: '#22d3ee' },
        { label: 'Validation', amountLabel: '20%', percent: 20, color: '#a855f7' },
        { label: 'Locked Test', amountLabel: '20%', percent: 20, color: '#34d399' },
      ],
    },
    accessibleDescription:
      'Allocation bar showing 60% Train, 20% Validation, and 20% Locked Test splits.',
    hints: [
      'Partitioning comes before fitting any statistic or transformer.',
      'Imputers and scalers must never see validation or test rows when fitted.',
      'Evaluation on the locked test set happens strictly once at the very end.',
    ],
  },
  {
    id: 'ds-p48',
    skillSlug: 'data-science',
    conceptSlug: 'feature-engineering',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Sparse Zip Code Target Encoding Trap',
    scenario:
      'To predict insurance claim probability, an engineer replaces each `zip_code` with the average claim rate of that ZIP code across the ENTIRE training set. Dozens of rural ZIP codes appear only once or twice in the data.',
    prompt: 'Why does naive in-sample target encoding hurt generalization on rare ZIP codes?',
    options: [
      'One-row ZIP codes receive exact 0.0 or 1.0 encodings that directly memorize their own label, causing severe overfitting',
      'Target encoding converts numeric labels into unparseable text strings',
      'Rare categories always have the exact same claim rate as the global average',
      'Averaging probabilities produces negative numbers outside [0, 1]',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'zip_encoding_preview',
          columns: ['zip_code', 'train_rows', 'naive_encoded_claim_rate'],
          rows: [
            ['10001', 1450, 0.082],
            ['59011', 1, 1.0],
            ['83462', 1, 0.0],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table zip_encoding_preview showing urban ZIP 10001 with 1,450 rows (rate 0.082) alongside single-row rural ZIPs 59011 (1.0) and 83462 (0.0).',
    hints: [
      'Inspect what happens when `train_rows = 1`: the target mean equals the row’s exact answer.',
      'The model learns to trust the leaked label instead of real risk features.',
      'Out-of-fold encoding plus smoothing (shrinking rare ZIPs toward the global mean) prevents memorization.',
    ],
  },
  {
    id: 'ds-p49',
    skillSlug: 'data-science',
    conceptSlug: 'probability-distributions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    scenarioTitle: 'Bayes Rule Positive Predictive Value',
    scenario:
      'A screening test targets a condition present in 10% of a 1,000-person cohort (100 truly affected, 900 unaffected). The test correctly flags 90% of affected people (true positives) and falsely flags 10% of unaffected people (false positives).',
    prompt: 'If a person receives a POSITIVE test result, what is the probability (%) that they truly have the condition?',
    numericUnit: '%',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Cohort Outcomes (Total = 1,000 People)',
      groups: [
        { label: 'Truly Affected (10% of 1,000)', count: 100, color: '#a855f7' },
        { label: 'Unaffected (90% of 1,000)', count: 900, color: '#64748b' },
      ],
      note: 'Sensitivity = 90% among affected; False Positive Rate = 10% among unaffected.',
    },
    accessibleDescription:
      'Cohort ratio bars: 100 truly affected people (10%) and 900 unaffected people (90%), with 90% sensitivity and 10% false positive rate stated.',
    hints: [
      'Compute True Positives: 90% of 100 truly affected people.',
      'Compute False Positives: 10% of 900 unaffected people.',
      'Divide True Positives by ALL positive flags (TP + FP), then multiply by 100.',
    ],
  },
  {
    id: 'ds-p50',
    skillSlug: 'data-science',
    conceptSlug: 'probability-distributions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'short_written',
    scenarioTitle: 'Central Limit Theorem vs SLA Promises',
    scenario:
      'Individual package delivery times are heavily right-skewed (most arrive in 18–35 minutes, occasional storms cause 90+ minute delays). Yet averages of 50 randomly sampled deliveries look roughly bell-shaped (normal).',
    prompt:
      'In 2–3 sentences, explain why sample means look bell-shaped (Central Limit Theorem) and why a manager still should NOT treat individual customer deliveries as normally distributed when promising a 95th-percentile SLA.',
    rubricCriteria: [
      'Names or explains Central Limit Theorem (sample means converge toward normal with large n)',
      'Distinguishes the distribution of sample averages from skewed individual deliveries',
      'Connects tail delays to SLA / percentile risk (using quantiles or empirical tail rather than normal formula)',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Individual Orders vs Sample Averages (n = 50)',
      nodes: [
        { id: 'ind', label: 'Individual Delivery Time (Right-Skewed)', role: 'entity' },
        { id: 'mean', label: 'Mean of 50 Deliveries (~Bell-Shaped)', role: 'outcome' },
        { id: 'sla', label: 'Customer 95th-Percentile SLA Promise', role: 'claim' },
      ],
      edges: [
        { from: 'ind', to: 'mean', label: 'CLT applies to averages', kind: 'supports' },
        { from: 'mean', to: 'sla', label: 'wrong basis for individual tail?', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Diagram linking Right-Skewed Individual Delivery Time to Bell-Shaped Mean of 50 Deliveries (CLT) and questioning using sample means to promise a Customer 95th-Percentile SLA.',
    hints: [
      'The Central Limit Theorem describes averages of samples, not the underlying raw measurements.',
      'Individual customers experience one raw delivery — including rare storm delays — not the weekly average.',
      'Base SLA guarantees on empirical quantiles/percentiles of individual orders rather than a normal mean ± 2 SD shortcut.',
    ],
  },
];
