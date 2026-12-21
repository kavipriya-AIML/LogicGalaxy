import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

export const DATA_SCIENCE_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= EASY (ds-p01 – ds-p15) =================
  'ds-p01': {
    questionId: 'ds-p01',
    questionType: 'scenario_mcq',
    correctOption: 'Week 4 reflects a temporary event-driven spike rather than a permanent baseline shift',
    explanation:
      'Because trips returned immediately to 19–21k in Weeks 5 and 6, the Week 4 jump (44k) aligns with the temporary four-day music festival rather than permanent growth.',
    reasoningSteps: [
      'Check baseline before Week 4: Weeks 1–3 averaged ~19k trips.',
      'Check after Week 4: Weeks 5–6 returned to 21k and 19k.',
      'Match the single-week spike (44k) to the known external festival event rather than assuming permanent doubling.',
    ],
  },
  'ds-p02': {
    questionId: 'ds-p02',
    questionType: 'numerical',
    correctOption: '40',
    numericAnswer: 40,
    numericTolerance: 0.01,
    numericUnit: 'packages',
    explanation: 'Sum of the five days is 34 + 42 + 38 + 46 + 40 = 200 packages. Dividing by 5 days gives a mean of 40 packages/day.',
    reasoningSteps: [
      'Pair values for quick summation: (34 + 46) = 80 and (42 + 38) = 80.',
      'Add Friday (40): 80 + 80 + 40 = 200 total packages.',
      'Divide by 5 weekdays: 200 ÷ 5 = 40 packages per day.',
    ],
  },
  'ds-p03': {
    questionId: 'ds-p03',
    questionType: 'multi_select',
    correctOption: 'Deduplicate visit rows, flag impossible heart rate, standardize date formats',
    correctOptions: [
      'Investigate and remove exact duplicate intake entries for the same visit',
      'Flag or correct the impossible heart rate value of -12 bpm',
      'Standardize mixed date formats into a single consistent ISO format (YYYY-MM-DD)',
    ],
    explanation:
      'Removing exact duplicates, flagging physiologically impossible values (-12 bpm), and normalizing dates protect accuracy; fabricating "Peanuts" for missing allergies corrupts medical data.',
    reasoningSteps: [
      'Spot identical visit V101 rows — deduplicate to avoid double counting.',
      'Flag heart_rate = -12 as invalid and standardize 04/03/2026 to ISO format.',
      'Reject inventing allergy values because blank fields represent unknown patient history.',
    ],
  },
  'ds-p04': {
    questionId: 'ds-p04',
    questionType: 'numerical',
    correctOption: '70',
    numericAnswer: 70,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'Completion rate among starters = 175 ÷ 250 × 100 = 70% (using 250 starters, not 600 card impressions, as the denominator).',
    reasoningSteps: [
      'Identify the correct denominator from the prompt: 250 listeners who started.',
      'Divide completed listeners by starters: 175 ÷ 250 = 0.70.',
      'Convert to percentage: 0.70 × 100 = 70%.',
    ],
  },
  'ds-p05': {
    questionId: 'ds-p05',
    questionType: 'scenario_mcq',
    correctOption: 'Send day and time are confounded with design choice, so we cannot isolate which caused more clicks',
    explanation:
      'Because Design A was sent Tuesday morning and Design B Friday night, timing differences are completely entangled with design differences.',
    reasoningSteps: [
      'Compare both arms: design changed AND send day/time changed.',
      'Email engagement differs sharply between Tuesday morning and Friday late night.',
      'Without holding timing constant (simultaneous randomized send), causality cannot be attributed to design.',
    ],
  },
  'ds-p06': {
    questionId: 'ds-p06',
    questionType: 'scenario_mcq',
    correctOption: 'Warm weather is a confounding variable that raises both beach attendance/rescues and ice cream sales',
    explanation:
      'Ice cream does not cause rescues; summer heat drives both ice cream purchases and the number of swimmers at the beach.',
    reasoningSteps: [
      'Recognize that correlation alone does not establish a causal link.',
      'Identify the seasonal third variable: warm summer temperature.',
      'Warm weather increases both ice cream sales and beach crowds (thus rescues).',
    ],
  },
  'ds-p07': {
    questionId: 'ds-p07',
    questionType: 'scenario_mcq',
    correctOption: 'A sorted horizontal bar chart ordered from highest to lowest shipment count',
    explanation:
      'Sorted bar charts allow viewers to compare discrete unordered category totals accurately and instantly rank top and bottom performers.',
    reasoningSteps: [
      'Warehouses are discrete nominal categories, not continuous points in time.',
      'Length from a zero baseline in a bar chart is easier to compare than 3D pie angles.',
      'Sorting descending puts Coastal (690) at top and North (380) at bottom immediately.',
    ],
  },
  'ds-p08': {
    questionId: 'ds-p08',
    questionType: 'scenario_mcq',
    correctOption: 'To preserve an unbiased estimate of how well the final chosen model generalizes to unseen data',
    explanation:
      'Repeatedly tuning choices against the test set leaks selection bias into test metrics; locking it until the end mimics real unseen production inputs.',
    reasoningSteps: [
      'Training set fits parameters; validation set guides tuning and model comparison.',
      'Using the test set during tuning makes it optimistically biased.',
      'Keeping the 15% test split untouched yields an honest final generalization estimate.',
    ],
  },
  'ds-p09': {
    questionId: 'ds-p09',
    questionType: 'scenario_mcq',
    correctOption: 'Hour of day and day of week (or weekend indicator)',
    explanation:
      'Decomposing unique timestamps into recurring calendar features captures breakfast/lunch/dinner spikes and weekday-vs-weekend patterns.',
    reasoningSteps: [
      'Raw ISO timestamps are nearly unique and rarely recur identically in future rows.',
      'Mealtime demand follows cyclical daily and weekly patterns.',
      'Extracting hour of day and day of week turns timestamps into generalizable predictors.',
    ],
  },
  'ds-p10': {
    questionId: 'ds-p10',
    questionType: 'numerical',
    correctOption: '5',
    numericAnswer: 5,
    numericTolerance: 0.05,
    numericUnit: '%',
    explanation: '25 dead bulbs out of 500 total inspected bulbs = 25 ÷ 500 = 0.05 = 5%.',
    reasoningSteps: [
      'Verify total lot size: 425 + 50 + 25 = 500 bulbs.',
      'Favorable (defect) count is 25 dead-on-arrival bulbs.',
      'Probability = (25 ÷ 500) × 100 = 5%.',
    ],
  },
  'ds-p11': {
    questionId: 'ds-p11',
    questionType: 'scenario_mcq',
    correctOption: 'Revenue grew modestly by about 2% (+20 units); the visual height exaggerates the change because the bar axis is truncated',
    explanation:
      'Starting a bar chart at 975 instead of 0 exaggerates a +20 unit gain (20 ÷ 980 ≈ 2.04%) into a dramatic visual bar jump.',
    reasoningSteps: [
      'Read actual values from data: Q1 = 980, Q4 = 1,000.',
      'Compute true relative change: (1,000 − 980) ÷ 980 ≈ 2.04%.',
      'Flag the truncated Y-axis because bar charts encode quantity via length from zero.',
    ],
  },
  'ds-p12': {
    questionId: 'ds-p12',
    questionType: 'numerical',
    correctOption: '1250',
    numericAnswer: 1250,
    numericTolerance: 0.01,
    numericUnit: 'units',
    explanation: 'Sorted rents are [1100, 1150, 1200, 1250, 1300, 1400, 3800]. The 4th (middle) value is 1,250 units.',
    reasoningSteps: [
      'Sort all 7 values ascending: 1100, 1150, 1200, 1250, 1300, 1400, 3800.',
      'For n = 7, the middle position is (7 + 1) ÷ 2 = 4th value.',
      'The 4th value is 1,250 units, unaffected by the 3,800 outlier.',
    ],
  },
  'ds-p13': {
    questionId: 'ds-p13',
    questionType: 'scenario_mcq',
    correctOption: 'It undercounts that country across multiple fragmented bars and misranks top markets',
    explanation:
      'Combining US (140), USA (95), U.S. (45), and United States (120) totals 400 signups — nearly double Canada (210) — yet raw grouping hides this leader.',
    reasoningSteps: [
      'Sum the four variant spellings: 140 + 95 + 45 + 120 = 400.',
      'Compare true total (400) against Canada (210).',
      'Unstandardized text fragments totals and reverses market rankings.',
    ],
  },
  'ds-p14': {
    questionId: 'ds-p14',
    questionType: 'scenario_mcq',
    correctOption: 'A scatter plot with floor area on the X-axis and winter gas bill on the Y-axis',
    explanation:
      'Scatter plots show paired continuous variables across individual observations so trend shape, spread, and outliers are all visible.',
    reasoningSteps: [
      'Check variable types: floor area (continuous) and gas bill (continuous).',
      'A scatter plot maps each household directly to an (x, y) coordinate.',
      'Viewers can judge correlation direction, linearity, and unusual homes instantly.',
    ],
  },
  'ds-p15': {
    questionId: 'ds-p15',
    questionType: 'ordering',
    correctOption: 'Load raw → Normalize/clean → Tokenize → Convert to TF-IDF/counts',
    correctOrder: [
      'Load raw review text records from the database',
      'Normalize casing and strip stray HTML/punctuation noise',
      'Split cleaned text into tokens (words or n-grams)',
      'Convert cleaned tokens into numeric count or TF-IDF features',
    ],
    explanation:
      'Text preprocessing flows sequentially from ingestion, to cleaning HTML/case noise, to tokenization, and finally numeric vectorization for model consumption.',
    reasoningSteps: [
      'First ingest raw review strings from storage.',
      'Next remove HTML tags and standardize casing before splitting.',
      'Tokenize cleaned strings, then encode tokens numerically (counts or TF-IDF).',
    ],
  },

  // ================= MEDIUM (ds-p16 – ds-p35) =================
  'ds-p16': {
    questionId: 'ds-p16',
    questionType: 'numerical',
    correctOption: '15',
    numericAnswer: 15,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'Q1 output rose from 400 MWh (2023) to 460 MWh (2026), an increase of +60 MWh. (60 ÷ 400) × 100 = 15%.',
    reasoningSteps: [
      'Compute absolute increase: 460 − 400 = 60 MWh.',
      'Divide by the 2023 starting baseline: 60 ÷ 400 = 0.15.',
      'Multiply by 100 to obtain 15%.',
    ],
  },
  'ds-p17': {
    questionId: 'ds-p17',
    questionType: 'numerical',
    correctOption: '20',
    numericAnswer: 20,
    numericTolerance: 0.01,
    numericUnit: 'minutes',
    explanation:
      'Sorted data: [12, 16, 20, 24, 28, 36, 52]. Excluding median 24 leaves lower half [12, 16, 20] (Q1 = 16) and upper half [28, 36, 52] (Q3 = 36). IQR = 36 − 16 = 20 minutes.',
    reasoningSteps: [
      'Identify the overall median (4th value = 24) and exclude it.',
      'Lower half [12, 16, 20] has median Q1 = 16.',
      'Upper half [28, 36, 52] has median Q3 = 36, so IQR = 36 − 16 = 20 minutes.',
    ],
  },
  'ds-p18': {
    questionId: 'ds-p18',
    questionType: 'ordering',
    correctOption: 'Archive raw → Remove duplicates → Validate & handle missing → Document & publish',
    correctOrder: [
      'Archive an untouched copy of the raw CSV export',
      'Check for and remove exact duplicate submission rows',
      'Validate numeric ranges and explicitly handle missing responses',
      'Document every rule applied and publish the clean table version',
    ],
    explanation:
      'Preserving the raw file enables rollbacks, deduplicating precedes range validation so metrics are accurate, and documenting rules makes the clean dataset auditable.',
    reasoningSteps: [
      'Always back up the raw export before touching values.',
      'Remove exact duplicate rows so downstream checks count unique records.',
      'Validate ranges (like rating 9 on 1–5) and handle nulls, then log all transformations.',
    ],
  },
  'ds-p19': {
    questionId: 'ds-p19',
    questionType: 'numerical',
    correctOption: '75',
    numericAnswer: 75,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'Precision = TP ÷ (TP + FP) = 60 ÷ (60 + 20) = 60 ÷ 80 = 0.75 = 75%.',
    reasoningSteps: [
      'Count total positive predictions: 60 TP + 20 FP = 80 flagged transactions.',
      'Divide true fraud alerts by total flagged: 60 ÷ 80 = 0.75.',
      'Convert to percentage: 75%.',
    ],
  },
  'ds-p20': {
    questionId: 'ds-p20',
    questionType: 'numerical',
    correctOption: '80',
    numericAnswer: 80,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'Recall (sensitivity) = TP ÷ (TP + FN) = 96 ÷ (96 + 24) = 96 ÷ 120 = 0.80 = 80%.',
    reasoningSteps: [
      'Verify total lab-confirmed positives: 96 TP + 24 FN = 120.',
      'Divide detected cases by all truly positive cases: 96 ÷ 120 = 0.80.',
      'Multiply by 100 to obtain 80%.',
    ],
  },
  'ds-p21': {
    questionId: 'ds-p21',
    questionType: 'scenario_mcq',
    correctOption: 'Repeatedly stopping as soon as p < 0.05 inflates the false-positive rate well above 5%',
    explanation:
      'Optional stopping based on daily peeking lets random early spikes trigger premature "significant" calls, invalidating the nominal 5% alpha level.',
    reasoningSteps: [
      'Small early samples fluctuate widely due to random noise.',
      'Checking daily gives many chances for a true-null test to cross p < 0.05 temporarily.',
      'Wait for the planned 14-day horizon (or apply formal sequential testing bounds).',
    ],
  },
  'ds-p22': {
    questionId: 'ds-p22',
    questionType: 'numerical',
    correctOption: '25',
    numericAnswer: 25,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'Relative lift = (5.0% − 4.0%) ÷ 4.0% × 100 = 25% (equivalently (100 − 80) ÷ 80 × 100 = 25%).',
    reasoningSteps: [
      'Absolute gain is +1.0 percentage point (5.0% − 4.0%), or +20 signups.',
      'Relative lift divides gain by the Control baseline: 1.0 ÷ 4.0 = 0.25.',
      'Multiply by 100 to express as +25% relative lift.',
    ],
  },
  'ds-p23': {
    questionId: 'ds-p23',
    questionType: 'multi_select',
    correctOption: 'Survivorship bias diagnosis, churned user exclusion, and including canceled users',
    correctOptions: [
      'The sample suffers from survivorship bias because churned users were excluded',
      'Those who disliked the reminders likely canceled before Day 90',
      'Include a sample of canceled/inactive users or exit surveys to get an unbiased view',
    ],
    explanation:
      'Surveying only retained users filters out dissatisfied churners. Restricting further to 1-year users amplifies survivorship bias.',
    reasoningSteps: [
      'Identify the missing group: users who quit before reaching Day 90.',
      'Recognize that annoyance with reminders likely contributed to early churn.',
      'Broaden outreach to canceled/inactive users rather than narrowing to 1-year survivors.',
    ],
  },
  'ds-p24': {
    questionId: 'ds-p24',
    questionType: 'short_written',
    correctOption:
      'Explains self-selection/confounding (e.g., motivated or stronger students choose tutoring), notes correlation ≠ 14-pt causation, and suggests randomized encouragement or baseline matching.',
    explanation:
      'Optional attendance attracts students who differ systematically in motivation or prior preparation; only a randomized trial or careful adjustment can isolate the causal effect.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Identifies self-selection or confounding factor',
        keywords: ['self-select', 'self select', 'confound', 'motivat', 'prior', 'already', 'strong', 'prepar', 'study', 'habit', 'gpa', 'grade'],
        weight: 40,
      },
      {
        label: 'Clarifies correlation does not prove causal 14-pt gain',
        keywords: ['cause', 'causal', 'prove', 'correlat', 'bias', 'overstat', 'inflate', 'alone', 'differ'],
        weight: 25,
      },
      {
        label: 'Proposes fairer evaluation design',
        keywords: ['random', 'experiment', 'a/b', 'control', 'match', 'baseline', 'pretest', 'pre-test', 'assign', 'trial', 'compare gain', 'difference-in-difference'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Recognize that students voluntarily chose whether to attend tutoring.',
      'Name plausible confounders (motivation, prior exam scores, study hours) that drive both attendance and grades.',
      'Recommend randomized assignment, encouragement design, or matching on baseline pretest scores.',
    ],
  },
  'ds-p25': {
    questionId: 'ds-p25',
    questionType: 'scenario_mcq',
    correctOption: 'A line chart with time on the X-axis and a vertical marker noting the retention update month',
    explanation:
      'Line charts preserve sequential continuity over 24 months, and an event marker ties product changes directly to trend shifts.',
    reasoningSteps: [
      'Churn rate is tracked continuously over 24 ordered months.',
      'A line chart highlights seasonality, gradual drift, and turning points.',
      'Adding a vertical release marker contextualizes when the intervention occurred.',
    ],
  },
  'ds-p26': {
    questionId: 'ds-p26',
    questionType: 'multi_select',
    correctOption: 'Sorted horizontal bars, grouped Other bucket, and direct value labels',
    correctOptions: [
      'Switch to a horizontal bar chart sorted from largest to smallest count',
      'Group the smallest tail categories into a clear "Other" bucket with a footnote',
      'Label bars directly with exact counts or percentages to remove eye-jumping',
    ],
    explanation:
      'Horizontal sorted bars, tail grouping, and direct labels eliminate clutter; 3D perspective distorts perception and makes comparisons worse.',
    reasoningSteps: [
      'Replace tiny angled pie slices with clean horizontal bars sorted by size.',
      'Collapse the 10 tiny categories into an "Other" bucket with footnote clarity.',
      'Add direct numeric labels; avoid 3D distortion.',
    ],
  },
  'ds-p27': {
    questionId: 'ds-p27',
    questionType: 'numerical',
    correctOption: '75',
    numericAnswer: 75,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'Precision = 60 ÷ (60 + 20) = 0.75; Recall = 60 ÷ (60 + 20) = 0.75; F1 = 2 × (0.75 × 0.75) ÷ (0.75 + 0.75) = 0.75 = 75%.',
    reasoningSteps: [
      'Extract confusion matrix counts: TP = 60, FP = 20, FN = 20, TN = 400.',
      'Compute Precision = 60 ÷ 80 = 0.75 and Recall = 60 ÷ 80 = 0.75.',
      'Compute harmonic mean F1 = 2 × 0.75 × 0.75 ÷ 1.50 = 0.75 → 75%.',
    ],
  },
  'ds-p28': {
    questionId: 'ds-p28',
    questionType: 'scenario_mcq',
    correctOption: 'Overfitting — constrain tree depth/regularize, simplify the model, or gather more training data',
    explanation:
      'A 29-point drop from training (97%) to validation (68%) indicates the deep tree memorized training quirks instead of generalizable patterns.',
    reasoningSteps: [
      'High train accuracy paired with low validation accuracy is the signature of overfitting.',
      'Unconstrained decision trees easily split down to individual noisy training rows.',
      'Prune/cap depth, regularize, or collect more representative training examples.',
    ],
  },
  'ds-p29': {
    questionId: 'ds-p29',
    questionType: 'multi_select',
    correctOption: 'One-hot encode city, careful ordinal encoding for plan_tier, drop reference dummy or regularize',
    correctOptions: [
      'One-hot encode `city` so the model does not assume Denver > Boston > Austin',
      'Use ordinal encoding (e.g., 0, 1, 2) for `plan_tier` only if monotonic order makes sense (or one-hot to be flexible)',
      'Drop one dummy column (or add regularization) when one-hot encoding for unregularized linear regression',
    ],
    explanation:
      'Nominal cities lack natural order and must be one-hot encoded (avoiding collinearity via dropping a reference level or regularization); arbitrary integers invent false numeric rankings.',
    reasoningSteps: [
      '`city` is nominal, so arbitrary integers (1, 2, 3) create false linear spacing.',
      '`plan_tier` has real order (Basic < Pro < Enterprise), so ordinal encoding is defensible when spacing fits.',
      'Dropping one dummy level prevents perfect multicollinearity in unregularized linear regression.',
    ],
  },
  'ds-p30': {
    questionId: 'ds-p30',
    questionType: 'scenario_mcq',
    correctOption: 'It causes subtle data leakage because test-set distribution statistics influence training normalization',
    explanation:
      'Computing global mean and SD before splitting lets unseen test-set distribution properties leak into training scaling, inflating evaluation scores slightly.',
    reasoningSteps: [
      'Standardization learns parameters (mean and standard deviation) from data.',
      'Fitting on the full dataset incorporates information from future/test observations.',
      'Split first, fit scaler strictly on train, and transform validation/test with train parameters.',
    ],
  },
  'ds-p31': {
    questionId: 'ds-p31',
    questionType: 'scenario_mcq',
    correctOption: 'The distribution is right-skewed; the mean is pulled higher than the median, so median/IQR better describe a typical order',
    explanation:
      'A long tail of high catering orders creates right skew, pulling the arithmetic mean well above typical $35–$75 household baskets.',
    reasoningSteps: [
      'Most observations pile up at low values (0–100) while a sparse tail stretches right (800+).',
      'Tail direction defines skew: right-skewed.',
      'Median and IQR resist extreme catering orders and reflect typical shoppers accurately.',
    ],
  },
  'ds-p32': {
    questionId: 'ds-p32',
    questionType: 'numerical',
    correctOption: '4',
    numericAnswer: 4,
    numericTolerance: 0.05,
    numericUnit: '%',
    explanation: 'Because the monitors are independent, P(both miss) = 0.20 × 0.20 = 0.04 = 4%.',
    reasoningSteps: [
      'Write each miss probability as a decimal: P(A) = 0.20, P(B) = 0.20.',
      'Apply independence multiplication rule: P(A and B) = 0.20 × 0.20 = 0.04.',
      'Convert decimal to percentage: 0.04 × 100 = 4%.',
    ],
  },
  'ds-p33': {
    questionId: 'ds-p33',
    questionType: 'short_written',
    correctOption:
      'Missingness is informative (blank rows default at 8.4% vs 4.1% reported), so dropping or mean-imputing silently biases risk; add a missingness flag or model missing separately.',
    explanation:
      'Because default risk doubles when income is missing, missingness is Not Missing At Random / informative. Preserving an indicator flag protects predictive signal and prevents selection bias.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Notes missingness is informative / correlated with default',
        keywords: ['not random', 'informative', 'double', '8.4', '4.1', 'higher', 'pattern', 'mnar', 'mar', 'signal', 'risk'],
        weight: 40,
      },
      {
        label: 'Explains bias/signal loss of dropping or plain mean imputation',
        keywords: ['bias', 'hide', 'mask', 'lose', 'distort', 'drop', 'mean', 'average', 'underestimat', 'skew'],
        weight: 30,
      },
      {
        label: 'Proposes safer strategy (missing indicator or separate handling)',
        keywords: ['flag', 'indicator', 'binary', 'column', 'separate', 'category', 'model', 'imput', 'bucket', 'track'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Compare default rates: blank income (8.4%) is more than double reported income (4.1%).',
      'Dropping rows discards high-risk applicants; mean imputation masks the missingness difference.',
      'Add an `income_missing` binary indicator (and/or segment) before imputing.',
    ],
  },
  'ds-p34': {
    questionId: 'ds-p34',
    questionType: 'scenario_mcq',
    correctOption: 'Cumulative totals can only go up, masking severe retention drops and churn',
    explanation:
      'All-time downloads never shrink even if 75% of learners quit; rate-based metrics like 30-day retention or active users expose true product health.',
    reasoningSteps: [
      'Cumulative metrics monotonically increase regardless of churn.',
      'Here 75,000 of 100,000 users churned and only 12,000 remain monthly active.',
      'Replace vanity totals with retention, cohort engagement, or active-user ratios.',
    ],
  },
  'ds-p35': {
    questionId: 'ds-p35',
    questionType: 'scenario_mcq',
    correctOption: 'Machine A produces far more consistent bolts clustered tightly around 50.0 mm, with fewer out-of-spec defects',
    explanation:
      'Identical means hide huge variability differences: Machine A’s 0.2 mm standard deviation keeps parts tightly on target compared to Machine B’s 1.8 mm spread.',
    reasoningSteps: [
      'Compare centers: both machines average 50.0 mm.',
      'Compare spread: Machine B’s SD (1.8 mm) is 9× wider than Machine A’s SD (0.2 mm).',
      'Tighter spread yields far fewer out-of-tolerance defective bolts.',
    ],
  },

  // ================= HARD (ds-p36 – ds-p50) =================
  'ds-p36': {
    questionId: 'ds-p36',
    questionType: 'numerical',
    correctOption: '3.7',
    numericAnswer: 3.7,
    numericTolerance: 0.01,
    numericUnit: 'points',
    explanation: 'Total score sum = (200 × 4.5) + (800 × 3.5) = 900 + 2,800 = 3,700. Dividing by 1,000 respondents gives 3.7 points.',
    reasoningSteps: [
      'Compute North total points: 200 × 4.5 = 900.',
      'Compute South total points: 800 × 3.5 = 2,800.',
      'Divide combined sum by total respondents: (900 + 2,800) ÷ 1,000 = 3.7.',
    ],
  },
  'ds-p37': {
    questionId: 'ds-p37',
    questionType: 'short_written',
    correctOption:
      'Traffic shifted from lower-converting Desktop to higher-converting Mobile (20%→80%), creating Simpson’s paradox where overall conversion rose 34%→41% even though both segments fell 5 points; investigate segment regressions separately.',
    explanation:
      'Simpson’s paradox occurs because Mobile (45% in Q2) still outperforms Desktop (25% in Q2), so shifting weight heavily toward Mobile lifts the overall average while masking real 5-point drops in both channels.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Identifies mix shift or Simpson’s paradox',
        keywords: ['simpson', 'mix', 'shift', 'composition', 'proportion', 'weight', 'traffic', 'share', '80%', 'mobile'],
        weight: 40,
      },
      {
        label: 'Notes both individual segments declined',
        keywords: ['both', 'drop', 'declin', 'fell', 'worse', '5 point', '5%', 'down', 'regress'],
        weight: 30,
      },
      {
        label: 'Recommends segmented root-cause investigation',
        keywords: ['segment', 'separat', 'device', 'investigat', 'channel', 'mobile', 'desktop', 'fix', 'root cause'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Verify Q1 overall: (100 + 240) ÷ 1,000 = 34.0% (20% Mobile traffic).',
      'Verify Q2 overall: (360 + 50) ÷ 1,000 = 41.0% (80% Mobile traffic).',
      'Explain that mix shift toward higher-converting Mobile masked simultaneous 5-pt declines in both Mobile (50%→45%) and Desktop (30%→25%).',
    ],
  },
  'ds-p38': {
    questionId: 'ds-p38',
    questionType: 'numerical',
    correctOption: '27',
    numericAnswer: 27,
    numericTolerance: 0.01,
    numericUnit: 'dollars',
    explanation: 'Expected value = (0.85 × 60) + (0.12 × −100) + (0.03 × −400) = 51 − 12 − 12 = $27.',
    reasoningSteps: [
      'No claim contribution: 0.85 × (+60) = +51 dollars.',
      'Minor repair contribution: 0.12 × (−100) = −12 dollars.',
      'Replacement contribution: 0.03 × (−400) = −12 dollars; sum = 51 − 12 − 12 = +27 dollars.',
    ],
  },
  'ds-p39': {
    questionId: 'ds-p39',
    questionType: 'multi_select',
    correctOption: 'Exclude cancellation_email_sent_at and refund_issued_flag',
    correctOptions: [
      '`cancellation_email_sent_at` (timestamp logged when a cancellation confirmation is emailed)',
      '`refund_issued_flag` (set to 1 only after an account terminates and receives a prorated refund)',
    ],
    explanation:
      'Both `cancellation_email_sent_at` and `refund_issued_flag` exist only after cancellation happens, leaking the future target; prior logins and original signup channel are legitimately known at prediction time.',
    reasoningSteps: [
      'Establish prediction timestamp: 1st of the month while account is still active.',
      '`cancellation_email_sent_at` and `refund_issued_flag` only populate AFTER churn occurs (leakage).',
      '`last_30d_active_days` and `acquisition_channel` are historical facts available before churn.',
    ],
  },
  'ds-p40': {
    questionId: 'ds-p40',
    questionType: 'numerical',
    correctOption: '70',
    numericAnswer: 70,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation: 'At threshold 0.35, TP = 70 and FN = 30. Recall = TP ÷ (TP + FN) = 70 ÷ (70 + 30) = 70%.',
    reasoningSteps: [
      'Read the 0.35 threshold row: TP = 70, FP = 30, FN = 30, TN = 870.',
      'Compute Recall = TP ÷ (TP + FN) = 70 ÷ 100 = 0.70.',
      'Express as percentage: 70% (up from 40% at threshold 0.70).',
    ],
  },
  'ds-p41': {
    questionId: 'ds-p41',
    questionType: 'scenario_mcq',
    correctOption: 'Cluster-randomize by separate metro areas or use time-based switchback windows across the city',
    explanation:
      'Shared local demand causes treated drivers to cannibalize rides from control drivers (SUTVA violation). Geo cluster or switchback randomization separates markets so arms do not interfere.',
    reasoningSteps: [
      'Spot the violation: Treatment and Control drivers compete for the exact same riders.',
      'When Treatment wins more rides, Control artificially looks worse than baseline.',
      'Isolate arms by separate geographic markets or alternating city-wide time windows.',
    ],
  },
  'ds-p42': {
    questionId: 'ds-p42',
    questionType: 'short_written',
    correctOption:
      'At α = 0.05, testing 20 variants expects 20 × 0.05 = 1 false positive purely by chance (multiple testing problem), so apply Bonferroni/FDR correction or replicate Forest Green in a fresh confirmatory test.',
    explanation:
      'Running 20 independent comparisons without adjusting alpha inflates the probability of at least one false positive to ~64% (1 − 0.95^20). Always correct or confirm in a fresh holdout test.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Explains expected false positive under multiple testing',
        keywords: ['multiple', 'chance', 'luck', 'false positive', '1', 'one', '64%', '20', '0.05', 'family-wise', 'alpha', 'noise', 'p-hack'],
        weight: 40,
      },
      {
        label: 'Notes p = 0.03 alone is weak evidence here',
        keywords: ['weak', 'not enough', 'unreliable', 'spurious', 'skeptic', 'random', 'unlikely', 'adjust', 'strict'],
        weight: 25,
      },
      {
        label: 'Proposes valid safeguard (correction or confirmatory test)',
        keywords: ['bonferroni', 'fdr', 'benjamini', 'holm', 'correct', 'replicat', 'rerun', 're-run', 'fresh', 'new test', 'confirm', 'holdout'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Expected false discoveries under pure null = 20 × 0.05 = 1.',
      'Family-wise chance of seeing at least one p < 0.05 = 1 − 0.95^20 ≈ 64%.',
      'Require Bonferroni/FDR adjustment or replicate Forest Green in one fresh pre-registered A/B test.',
    ],
  },
  'ds-p43': {
    questionId: 'ds-p43',
    questionType: 'scenario_mcq',
    correctOption: 'Collider bias — conditioning on hospitalization (a common effect of both causes) creates a spurious link',
    explanation:
      'Both severe fractures and heart arrhythmias cause hospitalization. Conditioning on the common effect (collider) makes independent causes appear negatively correlated.',
    reasoningSteps: [
      'Notice arrows point FROM both conditions INTO Hospitalized.',
      'Hospitalized is a collider node, not a confounder.',
      'Restricting to hospitalized patients induces a false negative correlation between unrelated causes.',
    ],
  },
  'ds-p44': {
    questionId: 'ds-p44',
    questionType: 'ordering',
    correctOption: 'Map causal links → Check balance → Stratify/match/randomize → Run sensitivity checks',
    correctOrder: [
      'Map hypothesized causal links, confounders, and colliders before running regressions',
      'Check baseline covariate balance between the exposed and unexposed groups',
      'Stratify, match, or design a randomized trial to balance observed confounders',
      'Run sensitivity checks to see how strong an unmeasured confounder would need to be to flip the conclusion',
    ],
    explanation:
      'Disciplined causal inference sketches assumptions first (avoiding colliders), checks baseline imbalance, adjusts or randomizes, and finally stress-tests robustness against hidden confounders.',
    reasoningSteps: [
      'Frame the causal DAG first to distinguish confounders from colliders.',
      'Measure baseline imbalance across exposed vs unexposed groups.',
      'Adjust/match/randomize to reduce bias, then run sensitivity analysis on unmeasured confounding.',
    ],
  },
  'ds-p45': {
    questionId: 'ds-p45',
    questionType: 'short_written',
    correctOption:
      'A point estimate implies false certainty and risks stockouts or overstocking (±2,500 swing); add a prediction/uncertainty band (10k–15k) and plain-language assumptions/error context.',
    explanation:
      'With ±2,500 unit historical error, presenting only 12,500 invites brittle inventory orders. Visual ranges and explicit assumptions support resilient capacity planning.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Explains operational risk of false precision',
        keywords: ['false precision', 'certain', 'stockout', 'overstock', 'shortage', 'excess', 'risk', 'miss', 'wrong', 'inventory', 'waste', 'buffer'],
        weight: 35,
      },
      {
        label: 'Recommends uncertainty band / range visual',
        keywords: ['band', 'interval', 'range', 'shaded', 'error bar', 'confidence', 'prediction', '10,000', '10k', '15,000', '15k', 'scenario', 'fan'],
        weight: 35,
      },
      {
        label: 'Includes plain-language error/assumption caveat',
        keywords: ['assumption', 'caveat', 'history', 'historical', 'error', '2,500', '2500', 'note', 'contingency', 'plan', 'label', 'explain'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Single lines project false precision when error is ±2,500 units (20% swing).',
      'Show shaded prediction interval (e.g., 10,000–15,000) or low/base/high scenarios.',
      'Add a plain-language caption summarizing historical error and key planning assumptions.',
    ],
  },
  'ds-p46': {
    questionId: 'ds-p46',
    questionType: 'scenario_mcq',
    correctOption: 'Random shuffling places future hours inside the training fold, letting the model peek across adjacent timestamps',
    explanation:
      'Because adjacent electricity hours are heavily autocorrelated, random K-fold lets the model interpolate between 12:00 and 14:00 to predict 13:00 — impossible in real forecasting.',
    reasoningSteps: [
      'Inspect table: Train contains both 12:00 and 14:00 around Validation 13:00.',
      'Electricity load changes smoothly, so interpolation leaks near-exact answers.',
      'Use chronological expanding or rolling time-series splits instead of random shuffling.',
    ],
  },
  'ds-p47': {
    questionId: 'ds-p47',
    questionType: 'ordering',
    correctOption: 'Split data → Fit transformers on train only → Tune on validation → Report once on test',
    correctOrder: [
      'Split raw labeled data into train, validation, and locked test sets',
      'Fit missing-value imputers and feature scalers using training rows only',
      'Tune model hyperparameters using validation performance',
      'Report final unbiased performance once on the locked test split',
    ],
    explanation:
      'Splitting precedes every learned preprocessing step; imputers/scalers see only train rows, tuning uses validation, and the locked test set is scored once at the end.',
    reasoningSteps: [
      'Partition train/validation/test first before calculating any feature statistics.',
      'Fit preprocessing strictly inside training to avoid validation/test leakage.',
      'Select hyperparameters on validation, then unlock the test split once for final reporting.',
    ],
  },
  'ds-p48': {
    questionId: 'ds-p48',
    questionType: 'scenario_mcq',
    correctOption: 'One-row ZIP codes receive exact 0.0 or 1.0 encodings that directly memorize their own label, causing severe overfitting',
    explanation:
      'Naive in-sample target encoding leaks each rare row’s own outcome straight into the feature column. Use out-of-fold encoding with smoothing toward the global mean.',
    reasoningSteps: [
      'Look at rural ZIPs 59011 and 83462: with 1 row each, encoded rate equals the exact target (1.0 or 0.0).',
      'Tree and linear models over-rely on this memorized label during training.',
      'Out-of-fold encoding plus Bayesian smoothing shrinks sparse ZIPs toward the global claim rate.',
    ],
  },
  'ds-p49': {
    questionId: 'ds-p49',
    questionType: 'numerical',
    correctOption: '50',
    numericAnswer: 50,
    numericTolerance: 0.1,
    numericUnit: '%',
    explanation:
      'Among 100 affected people, 90 test positive (TP). Among 900 unaffected people, 90 test positive (FP). So P(condition | +) = 90 ÷ (90 + 90) = 90 ÷ 180 = 50%.',
    reasoningSteps: [
      'True Positives = 90% × 100 = 90 people.',
      'False Positives = 10% × 900 = 90 people.',
      'Positive Predictive Value = TP ÷ (TP + FP) = 90 ÷ 180 = 50%.',
    ],
  },
  'ds-p50': {
    questionId: 'ds-p50',
    questionType: 'short_written',
    correctOption:
      'By the Central Limit Theorem, averages of n=50 samples become roughly normal even from skewed raw data, but individual orders keep their heavy right tail — so SLA promises must use individual-order quantiles, not a normal shortcut on averages.',
    explanation:
      'CLT governs the sampling distribution of means, not raw observations. Rare 90+ minute delays dominate 95th-percentile customer experience and must be modeled from individual-order percentiles.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Explains Central Limit Theorem (applies to sample means)',
        keywords: ['central limit', 'clt', 'sample mean', 'average', 'converg', 'bell', 'normal', 'n=50', '50', 'large sample'],
        weight: 35,
      },
      {
        label: 'Distinguishes skewed individual deliveries from averages',
        keywords: ['individual', 'single', 'raw', 'skew', 'tail', 'outlier', 'delay', '90', 'storm', 'still'],
        weight: 35,
      },
      {
        label: 'Connects tail risk to SLA / percentile promises',
        keywords: ['sla', '95th', 'percentile', 'quantile', 'promise', 'customer', 'worst', 'late', 'empirical', 'miss', 'underestimat'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'State CLT: averaging n = 50 independent draws smooths extremes, yielding a bell-shaped distribution of means.',
      'Contrast with raw orders: a single customer experiences one skewed delivery, including rare storm tails.',
      'Set 95th-percentile SLA commitments from empirical individual-order quantiles rather than assuming normality.',
    ],
  },
};
