import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Business Analytics (ba-q1..ba-q5 + ba-p01..ba-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const BUSINESS_ANALYTICS_ALL_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= DIAGNOSTIC (ba-q1 .. ba-q5) =================
  'ba-q1': {
    questionId: 'ba-q1',
    questionType: 'numerical',
    correctOption: '24',
    numericAnswer: 24,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Total weekend revenue = $1,000 + $1,400 = $2,400 across 40 + 60 = 100 orders. Weighted AOV = $2,400 ÷ 100 = $24.',
    reasoningSteps: [
      'Sum total revenue across both days: $1,000 + $1,400 = $2,400.',
      'Sum total orders across both days: 40 + 60 = 100.',
      'Divide total revenue by total orders: $2,400 ÷ 100 = $24 (avoid averaging daily AOVs unweighted).',
    ],
  },
  'ba-q2': {
    questionId: 'ba-q2',
    questionType: 'numerical',
    correctOption: '16',
    numericAnswer: 16,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Net profit = $50,000 − $30,000 (COGS) − $12,000 (OpEx) = $8,000. Net profit margin = $8,000 ÷ $50,000 = 16%.',
    reasoningSteps: [
      'Subtract COGS ($30,000) and operating expenses ($12,000) from $50,000 revenue to get $8,000 net profit.',
      'Divide $8,000 net profit by $50,000 revenue = 0.16.',
      'Convert 0.16 to 16%.',
    ],
  },
  'ba-q3': {
    questionId: 'ba-q3',
    questionType: 'scenario_mcq',
    correctOption:
      '1.5 : 1 — weak unit economics; acquisition cost is too high relative to lifetime gross profit',
    explanation:
      'Monthly gross profit = $30 × 75% = $22.50. Lifetime gross profit (LTV) = $22.50 × 12 = $270. LTV:CAC = $270 ÷ $180 = 1.5 : 1, well below the healthy 3:1 SaaS benchmark.',
    reasoningSteps: [
      'Calculate gross profit per month: $30 × 0.75 = $22.50.',
      'Multiply by average lifetime of 12 months: LTV = $270.',
      'Divide LTV by CAC: $270 ÷ $180 = 1.5 : 1, signaling weak acquisition efficiency.',
    ],
    partialOptions: {
      '2.0 : 1 — moderate efficiency, right on the profitability threshold':
        'Uses top-line revenue LTV ($360 ÷ $180 = 2.0:1) rather than adjusting for the 75% gross margin.',
    },
  },
  'ba-q4': {
    questionId: 'ba-q4',
    questionType: 'scenario_mcq',
    correctOption:
      'Simpson\'s paradox — a heavy shift toward lower-converting mobile traffic lowered the blended average even though both devices improved',
    explanation:
      'Both devices gained +1 percentage point (Desktop 5%→6%, Mobile 2%→3%), yet traffic flipped from 80% desktop in Control to 80% mobile in Variant, pulling the weighted average down from 4.4% to 3.6%.',
    reasoningSteps: [
      'Check segment trends separately: both Desktop and Mobile improved.',
      'Compare traffic composition: Variant received 4× as many lower-converting Mobile sessions.',
      'Identify Simpson\'s paradox: shifting subgroup weights reverse the direction of the aggregate average.',
    ],
  },
  'ba-q5': {
    questionId: 'ba-q5',
    questionType: 'numerical',
    correctOption: '2000',
    numericAnswer: 2000,
    numericTolerance: 0.01,
    numericUnit: 'units',
    explanation:
      'Current contribution margin = $40 − $24 = $16/mug, so current profit = 1,000 × $16 = $16,000. At a 20% discount ($32 price), new margin = $32 − $24 = $8/mug. Required volume = $16,000 ÷ $8 = 2,000 units.',
    reasoningSteps: [
      'Current monthly gross profit = 1,000 × ($40 − $24) = $16,000.',
      'Discounted price = $40 × 0.80 = $32; new contribution margin = $32 − $24 = $8.',
      'Required units = $16,000 ÷ $8 = 2,000 units (double current volume).',
    ],
  },

  // ================= REVENUE & SALES (ba-p01 .. ba-p10) =================
  'ba-p01': {
    questionId: 'ba-p01',
    questionType: 'numerical',
    correctOption: '15',
    numericAnswer: 15,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Growth = ($92,000 − $80,000) ÷ $80,000 = $12,000 ÷ $80,000 = 0.15 = 15%.',
    reasoningSteps: [
      'Subtract Q1 baseline ($80,000) from Q2 ($92,000) = $12,000 gain.',
      'Divide $12,000 by Q1 baseline ($80,000) = 0.15.',
      'Express as 15%.',
    ],
  },
  'ba-p02': {
    questionId: 'ba-p02',
    questionType: 'multiple_choice',
    correctOption: 'Homepage visits → Product page views',
    explanation:
      'Absolute losses are 8,800 (Visits → Views), 900 (Views → Carts), and 180 (Carts → Orders). The top of the funnel lost by far the most visitors.',
    reasoningSteps: [
      'Visits → Views: 10,000 − 1,200 = 8,800 users lost.',
      'Views → Carts: 1,200 − 300 = 900 users lost.',
      'Carts → Orders: 300 − 120 = 180 users lost.',
    ],
  },
  'ba-p03': {
    questionId: 'ba-p03',
    questionType: 'numerical',
    correctOption: '40',
    numericAnswer: 40,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Revenues: A = 200 × $25 = $5,000; B = 100 × $60 = $6,000; C = 50 × $80 = $4,000. Total = $15,000. Product B share = $6,000 ÷ $15,000 = 40%.',
    reasoningSteps: [
      'Compute revenue per product: A ($5,000), B ($6,000), C ($4,000).',
      'Sum total revenue: $5,000 + $6,000 + $4,000 = $15,000.',
      'Product B share = $6,000 ÷ $15,000 = 40%.',
    ],
  },
  'ba-p04': {
    questionId: 'ba-p04',
    questionType: 'numerical',
    correctOption: '3200',
    numericAnswer: 3200,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Carts = 5,000 × 4% = 200. Orders = 200 × 25% = 50. Revenue = 50 × $64 = $3,200.',
    reasoningSteps: [
      'Find cart sessions: 5,000 × 0.04 = 200.',
      'Find completed orders: 200 × 0.25 = 50.',
      'Multiply by AOV: 50 × $64 = $3,200.',
    ],
  },
  'ba-p05': {
    questionId: 'ba-p05',
    questionType: 'scenario_mcq',
    correctOption:
      'Seasonal demand explains nearly the entire jump; comparing YoY ($160k vs $155k, +3.2%) gives a fairer read on incremental lift',
    explanation:
      'Last year showed the exact same spring jump (~59.8%). Comparing May against last May (+3.2%) strips out seasonality and avoids over-crediting the April campaign.',
    reasoningSteps: [
      'Check prior-year baseline: Feb $97k → May $155k (+59.8%).',
      'Compare current May ($160k) vs prior May ($155k) = +3.2% YoY.',
      'Attribute the bulk of the February-to-May surge to seasonal patio demand.',
    ],
  },
  'ba-p06': {
    questionId: 'ba-p06',
    questionType: 'multi_select',
    correctOption: 'Mix shift toward premium tiers, higher effective prices, and stronger bundle attach rates',
    correctOptions: [
      'Customers shifted their purchases toward higher-priced premium models (product mix shift)',
      'List prices increased or promotional discounting was reduced',
      'Higher accessory bundle attach rates lifted Average Order Value',
    ],
    explanation:
      'With flat units (10,000), average revenue per unit rose from $50 to $60 (+20%). That happens via mix shift, pricing/discount changes, or larger accessory bundles — not higher bounce rates.',
    reasoningSteps: [
      'Revenue = Units × Revenue per Unit; flat units forces the entire +20% into price/mix.',
      'Include product mix shift, list-price/discount improvements, and bundle attach rates.',
      'Exclude higher bounce rate, which depresses traffic engagement rather than lifting price.',
    ],
  },
  'ba-p07': {
    questionId: 'ba-p07',
    questionType: 'ordering',
    correctOption:
      'Verify data integrity → Decompose Traffic × CVR × AOV → Segment lagging lever → Correlate timing with events',
    correctOrder: [
      'Verify tracking and data pipeline integrity to rule out missing order events or broken tags',
      'Decompose revenue into Traffic × Conversion Rate × Average Order Value to isolate which lever dropped',
      'Segment the lagging component by acquisition channel, device type, and product line',
      'Correlate the timing of the lagging segment with product releases, stockouts, promos, or external events',
    ],
    explanation:
      'Good triage always verifies data quality first, breaks revenue into its multiplicative drivers, slices by segment, and only then matches timestamps to real-world causes.',
    reasoningSteps: [
      'Rule out broken tracking or ETL failures before sounding business alarms.',
      'Split revenue into Traffic, Conversion Rate, and AOV.',
      'Segment the weak lever by channel/device/SKU, then correlate timing with releases or promos.',
    ],
  },
  'ba-p08': {
    questionId: 'ba-p08',
    questionType: 'numerical',
    correctOption: '8',
    numericAnswer: 8,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Prior revenue = 1,000 × $50 = $50,000. New revenue = 900 × $60 = $54,000. Net growth = ($54,000 − $50,000) ÷ $50,000 = 8% (since 1.20 × 0.90 = 1.08, not 1.10).',
    reasoningSteps: [
      'Compute prior revenue: 1,000 × $50 = $50,000.',
      'Compute new revenue: 900 × $60 = $54,000.',
      'Divide +$4,000 gain by $50,000 baseline = +8%.',
    ],
  },
  'ba-p09': {
    questionId: 'ba-p09',
    questionType: 'situational_judgment',
    correctOption:
      'Flag that headline bookings overstate realized revenue; report net effective price, discount depth, and revenue exposed to 90-day opt-outs separately',
    explanation:
      'Heavy discounting lowers margin and effective ARPU while opt-out clauses introduce cancellation risk. Executives need transparent risk qualifiers alongside raw bookings.',
    reasoningSteps: [
      'Distinguish signed bookings from realized, durable revenue.',
      'Highlight both the 40% discount compression and 90-day opt-out exposure.',
      'Keep quota history accurate while adding governance metrics for board clarity.',
    ],
  },
  'ba-p10': {
    questionId: 'ba-p10',
    questionType: 'numerical',
    correctOption: '1.8',
    numericAnswer: 1.8,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Organic orders = 2,000 × 5% = 100. Paid Social orders = 8,000 × 1% = 80. Total = 180 orders ÷ 10,000 visits = 1.8% (not the unweighted 3.0% average).',
    reasoningSteps: [
      'Calculate orders per channel: 100 Organic + 80 Paid Social = 180 total orders.',
      'Divide 180 orders by 10,000 total visits = 0.018.',
      'Convert to 1.8%.',
    ],
  },

  // ================= EXPENSES & PROFIT (ba-p11 .. ba-p20) =================
  'ba-p11': {
    questionId: 'ba-p11',
    questionType: 'numerical',
    correctOption: '40',
    numericAnswer: 40,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Gross profit = $120,000 − $72,000 = $48,000. Gross margin = $48,000 ÷ $120,000 = 40%.',
    reasoningSteps: [
      'Subtract COGS ($72,000) from revenue ($120,000) = $48,000 gross profit.',
      'Divide $48,000 by $120,000 = 0.40 = 40%.',
    ],
  },
  'ba-p12': {
    questionId: 'ba-p12',
    questionType: 'numerical',
    correctOption: '30',
    numericAnswer: 30,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Total variable cost per lamp = $30 + $15 = $45. Contribution margin = $75 − $45 = $30 per unit.',
    reasoningSteps: [
      'Add components ($30) and shipping/fees ($15) = $45 total variable cost.',
      'Subtract $45 from the $75 selling price = $30 contribution margin.',
    ],
  },
  'ba-p13': {
    questionId: 'ba-p13',
    questionType: 'multiple_choice',
    correctOption: 'Monthly storefront lease of $4,500',
    explanation:
      'The storefront lease stays fixed each month regardless of production volume, whereas flour, bags, and percentage card fees scale with sales.',
    reasoningSteps: [
      'Check which expense does not vary with loaves baked or sold.',
      'Rent remains $4,500 even on slow days; ingredients, bags, and card fees move directly with orders.',
    ],
  },
  'ba-p14': {
    questionId: 'ba-p14',
    questionType: 'numerical',
    correctOption: '800',
    numericAnswer: 800,
    numericTolerance: 0.01,
    numericUnit: 'units',
    explanation:
      'Contribution margin = $80 − $50 = $30/backpack. Break-even units = $24,000 ÷ $30 = 800 backpacks/month.',
    reasoningSteps: [
      'Compute per-unit contribution margin: $80 − $50 = $30.',
      'Divide fixed overhead ($24,000) by $30 = 800 units.',
    ],
  },
  'ba-p15': {
    questionId: 'ba-p15',
    questionType: 'numerical',
    correctOption: '12',
    numericAnswer: 12,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Operating profit (EBIT) = $200,000 − $110,000 − $50,000 − $16,000 = $24,000 (excluding interest & taxes). Operating margin = $24,000 ÷ $200,000 = 12%.',
    reasoningSteps: [
      'Subtract COGS ($110k), Salaries & Rent ($50k), and Marketing ($16k) from $200k = $24k EBIT.',
      'Exclude $9k interest and taxes since EBIT measures core operations.',
      'Divide $24,000 by $200,000 = 12%.',
    ],
  },
  'ba-p16': {
    questionId: 'ba-p16',
    questionType: 'multi_select',
    correctOption: 'LLM API inference, production cloud compute, and dedicated support labor',
    correctOptions: [
      'Third-party LLM API inference costs scaling with customer usage',
      'Production cloud hosting and managed database compute serving live accounts',
      'Customer support and onboarding labor dedicated to active paying tenants',
    ],
    explanation:
      'Delivery costs required to serve live customers (inference, hosting, support) sit in COGS and compress gross margin. Sales commissions belong in Sales & Marketing OpEx.',
    reasoningSteps: [
      'Identify direct costs of delivering the SaaS product to live accounts.',
      'Classify sales commissions under operating expenses (S&M), not COGS.',
    ],
  },
  'ba-p17': {
    questionId: 'ba-p17',
    questionType: 'scenario_mcq',
    correctOption:
      'Operating expenses grew faster (+36.7%) than gross profit (+25%), compressing bottom-line profit',
    explanation:
      'Gross profit rose by $50k (+25%, keeping 50% gross margin steady), yet OpEx climbed by $55k (+36.7%), erasing the gain and reducing net profit from $50k to $45k.',
    reasoningSteps: [
      'Compare dollar gain in Gross Profit (+$50k) against dollar jump in OpEx (+$55k).',
      'Note that gross margin stayed constant at 50%, pointing straight to OpEx discipline.',
    ],
  },
  'ba-p18': {
    questionId: 'ba-p18',
    questionType: 'numerical',
    correctOption: '100',
    numericAnswer: 100,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Company A profit at 2,000 units = 2,000×($60−$20) − $60,000 = $20,000. At 2,500 units = 2,500×$40 − $60,000 = $40,000. Profit rose +$20,000 on $20,000 = +100% (operating leverage!).',
    reasoningSteps: [
      'Current profit = 2,000 × $40 − $60,000 = $20,000.',
      'New profit at 2,500 units = 2,500 × $40 − $60,000 = $40,000.',
      'Percentage increase = ($40,000 − $20,000) ÷ $20,000 = 100%.',
    ],
  },
  'ba-p19': {
    questionId: 'ba-p19',
    questionType: 'numerical',
    correctOption: '1200',
    numericAnswer: 1200,
    numericTolerance: 0.01,
    numericUnit: 'units',
    explanation:
      'Required contribution = $36,000 fixed + $18,000 target profit = $54,000. Contribution margin/bag = $90 − $45 = $45. Units = $54,000 ÷ $45 = 1,200 bags.',
    reasoningSteps: [
      'Sum fixed costs and target profit: $36,000 + $18,000 = $54,000.',
      'Compute contribution margin per bag: $90 − $45 = $45.',
      'Divide $54,000 by $45 = 1,200 bags.',
    ],
  },
  'ba-p20': {
    questionId: 'ba-p20',
    questionType: 'situational_judgment',
    correctOption:
      'Keep the socks — they generate +$5/unit contribution toward unavoidable store rent and drive profitable shoe cross-sells',
    explanation:
      'Fixed store rent does not vanish if socks are dropped. Every pair sold adds $5 toward covering rent while bringing cross-sell buyers into high-margin footwear.',
    reasoningSteps: [
      'Separate avoidable variable costs ($7) from unavoidable allocated rent ($6.20).',
      'Recognize positive +$5/unit contribution margin plus the 35% shoe cross-sell halo.',
    ],
  },

  // ================= CUSTOMER METRICS (ba-p21 .. ba-p30) =================
  'ba-p21': {
    questionId: 'ba-p21',
    questionType: 'numerical',
    correctOption: '200',
    numericAnswer: 200,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Total acquisition spend = $18,000 + $6,000 = $24,000. CAC = $24,000 ÷ 120 = $200 per new paying customer.',
    reasoningSteps: [
      'Combine ads ($18,000) and marketing contractor fees ($6,000) = $24,000.',
      'Divide by 120 newly acquired customers = $200 CAC.',
    ],
  },
  'ba-p22': {
    questionId: 'ba-p22',
    questionType: 'numerical',
    correctOption: '6',
    numericAnswer: 6,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Logo churn = Churned existing customers ÷ Starting customers = 48 ÷ 800 = 0.06 = 6%. New signups are excluded from the denominator.',
    reasoningSteps: [
      'Take April churned customers: 48.',
      'Divide by starting base (800), not ending base (822).',
      '48 ÷ 800 = 6%.',
    ],
  },
  'ba-p23': {
    questionId: 'ba-p23',
    questionType: 'multiple_choice',
    correctOption: 'Total MRR ÷ Total active paying users in that month',
    explanation:
      'ARPU divides recurring monthly revenue strictly by active paying users during the same month to track average revenue per account.',
    reasoningSteps: [
      'Place recurring revenue (MRR) in the numerator.',
      'Place active paying accounts in the denominator.',
    ],
  },
  'ba-p24': {
    questionId: 'ba-p24',
    questionType: 'numerical',
    correctOption: '1200',
    numericAnswer: 1200,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'LTV = (ARPU × Gross Margin) ÷ Churn = ($80 × 0.75) ÷ 0.05 = $60 ÷ 0.05 = $1,200.',
    reasoningSteps: [
      'Monthly gross profit = $80 × 0.75 = $60.',
      'Average lifetime = 1 ÷ 0.05 = 20 months.',
      'LTV = $60 × 20 = $1,200.',
    ],
  },
  'ba-p25': {
    questionId: 'ba-p25',
    questionType: 'numerical',
    correctOption: '12',
    numericAnswer: 12,
    numericTolerance: 0.01,
    numericUnit: 'months',
    explanation:
      'Monthly gross profit = $60 × 50% = $30. CAC payback = $360 ÷ $30 = 12 months (ignoring gross margin falsely gives 6 months).',
    reasoningSteps: [
      'Compute monthly gross profit per customer: $60 × 0.50 = $30.',
      'Divide $360 upfront CAC by $30/month = 12 months.',
    ],
  },
  'ba-p26': {
    questionId: 'ba-p26',
    questionType: 'scenario_mcq',
    correctOption:
      'Users acquired in March churn far faster early on, pointing to a broken onboarding change or lower-intent acquisition channel',
    explanation:
      'Month-1 retention fell from ~58–60% down to 48%, and Month-6 collapsed from ~41–42% to 18%. Cohort analysis reveals quality erosion that flat headline totals hide.',
    reasoningSteps: [
      'Compare identical tenure milestones across cohorts: M1 drops 10–12 pts; M6 drops ~23 pts.',
      'Recognize accelerating new signups can temporarily conceal a severe retention leak.',
    ],
  },
  'ba-p27': {
    questionId: 'ba-p27',
    questionType: 'multi_select',
    correctOption: 'Response bias, buyer-vs-user mismatch, and price/budget pressure',
    correctOptions: [
      'Non-response bias: delighted users answered the survey while frustrated accounts ignored it',
      'Role mismatch: daily end users love the tool, while CFOs/economic buyers rejected renewal on budget',
      'Pricing changes or competitor discounts triggered churn despite solid product sentiment',
    ],
    explanation:
      'Surveys capture attitudes from respondents, not guaranteed purchasing behavior from budget owners. Always triangulate NPS against actual renewal logs.',
    reasoningSteps: [
      'Question who completed the survey (response bias & user vs buyer gap).',
      'Account for external economic triggers like pricing or competing offers.',
      'Reject claims that NPS mathematically guarantees renewals.',
    ],
  },
  'ba-p28': {
    questionId: 'ba-p28',
    questionType: 'numerical',
    correctOption: '108',
    numericAnswer: 108,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'NDR excludes new logos: ($100,000 + $24,000 − $6,000 − $10,000) ÷ $100,000 = $108,000 ÷ $100,000 = 108%.',
    reasoningSteps: [
      'Exclude $35,000 new logo MRR because NDR tracks only the starting cohort.',
      'Compute ending cohort MRR: $100k + $24k − $6k − $10k = $108k.',
      'Divide $108k by $100k = 108%.',
    ],
  },
  'ba-p29': {
    questionId: 'ba-p29',
    questionType: 'ordering',
    correctOption:
      'Split by channel → Separate CPC vs CVR → Check segment LTV mix → Reallocate spend',
    correctOrder: [
      'Decompose blended CAC by channel (search, social, referral, outbound) to pinpoint where cost rose',
      'Separate auction inflation (CPC/CPM increases) from conversion-rate drops inside the spiking channel',
      'Check whether customer mix shifted toward higher-LTV enterprise accounts that justify higher CAC',
      'Reallocate spend toward channels meeting payback and LTV:CAC targets while trimming underperformers',
    ],
    explanation:
      'Cutting all channels blindly punishes efficient sources. Diagnose by channel, isolate cost vs conversion drivers, verify LTV mix, and then reallocate precisely.',
    reasoningSteps: [
      'Unblend the average by channel first.',
      'Diagnose whether higher ad prices or lower conversion drove the spike.',
      'Check whether higher-LTV segments explain the jump before rebalancing budget.',
    ],
  },
  'ba-p30': {
    questionId: 'ba-p30',
    questionType: 'situational_judgment',
    correctOption:
      'Shift incremental spend toward the Team segment (4.5:1 LTV:CAC) while testing lower-cost onboarding for Starter',
    explanation:
      'Team delivers nearly double the lifetime return per acquisition dollar (4.5:1 vs 2.3:1). Shifting marginal budget there maximizes return without ignoring Starter improvement.',
    reasoningSteps: [
      'Compare capital efficiency ratios (4.5:1 vs 2.3:1), not just upfront CAC dollars.',
      'Avoid settling for a healthy-looking blended average when segments diverge sharply.',
    ],
  },

  // ================= TRENDS & FORECASTING (ba-p31 .. ba-p40) =================
  'ba-p31': {
    questionId: 'ba-p31',
    questionType: 'numerical',
    correctOption: '125',
    numericAnswer: 125,
    numericTolerance: 0.01,
    numericUnit: 'orders',
    explanation:
      '3-month simple moving average = (110 + 125 + 140) ÷ 3 = 375 ÷ 3 = 125 orders.',
    reasoningSteps: [
      'Sum the three monthly order counts: 110 + 125 + 140 = 375.',
      'Divide by 3 months = 125 orders.',
    ],
  },
  'ba-p32': {
    questionId: 'ba-p32',
    questionType: 'multiple_choice',
    correctOption:
      'YoY compares December against last December, removing predictable holiday seasonality',
    explanation:
      'Comparing peak holiday months against normal November baselines mostly reflects seasonal demand. YoY compares identical calendar seasons to show true underlying growth.',
    reasoningSteps: [
      'Recognize December naturally triples November every year.',
      'Align comparison periods seasonally using YoY ($330k vs $300k = +10%).',
    ],
  },
  'ba-p33': {
    questionId: 'ba-p33',
    questionType: 'scenario_mcq',
    correctOption:
      'Confusing correlation with causation while ignoring a confounding variable (summer weather)',
    explanation:
      'Warm weather drives both ice cream demand and swimming frequency. Two metrics rising together does not prove one causes the other.',
    reasoningSteps: [
      'Identify the shared seasonal driver (temperature/summer).',
      'Label the error as correlation mistaken for causation due to a confounder.',
    ],
  },
  'ba-p34': {
    questionId: 'ba-p34',
    questionType: 'numerical',
    correctOption: '172',
    numericAnswer: 172,
    numericTolerance: 0.01,
    numericUnit: 'units',
    explanation:
      'Forecast = (0.5 × 200) + (0.3 × 160) + (0.2 × 120) = 100 + 48 + 24 = 172 units.',
    reasoningSteps: [
      'Multiply M3 (200 × 0.5 = 100), M2 (160 × 0.3 = 48), and M1 (120 × 0.2 = 24).',
      'Sum weighted components: 100 + 48 + 24 = 172 units.',
    ],
  },
  'ba-p35': {
    questionId: 'ba-p35',
    questionType: 'numerical',
    correctOption: '25',
    numericAnswer: 25,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Relative lift = (5.0% − 4.0%) ÷ 4.0% = 1.0% ÷ 4.0% = 25% (while absolute difference is 1.0 percentage point).',
    reasoningSteps: [
      'Subtract Control rate (4.0%) from Variant B rate (5.0%) = +1.0 percentage point.',
      'Divide by the Control baseline (4.0%) = 0.25 = 25% relative lift.',
    ],
  },
  'ba-p36': {
    questionId: 'ba-p36',
    questionType: 'multi_select',
    correctOption: 'Underpowered sample, peeking bias, and incomplete weekly cycle',
    correctOptions: [
      'Small sample size produces low statistical power and wide uncertainty',
      'Peeking early and stopping on a favorable spike inflates false-positive error rates',
      'Running less than a full weekly cycle risks time-of-day and weekday skew',
    ],
    explanation:
      'Stopping early with 150 users and p = 0.24 invites false positives and weekday bias. Note that p = 0.24 never means "76% chance Variant B wins."',
    reasoningSteps: [
      'Flag insufficient power (150/arm), peeking bias, and partial-week timing skew.',
      'Reject the common p-value misinterpretation.',
    ],
  },
  'ba-p37': {
    questionId: 'ba-p37',
    questionType: 'scenario_mcq',
    correctOption:
      'A cumulative line keeps climbing as long as new signups are above zero, disguising a decelerating acquisition rate',
    explanation:
      'Cumulative metrics monotonically increase whenever additions remain positive. Plotting monthly new signups reveals four straight months of declining acquisition velocity.',
    reasoningSteps: [
      'Notice monthly signups fell 32.5% from 1,200 down to 810.',
      'Explain why cumulative sums hide downward trends in flow/velocity metrics.',
    ],
  },
  'ba-p38': {
    questionId: 'ba-p38',
    questionType: 'numerical',
    correctOption: '15',
    numericAnswer: 15,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'Monthly APEs: Jan |100−110|/100 = 10%, Feb |200−180|/200 = 10%, Mar |100−75|/100 = 25%. MAPE = (10 + 10 + 25) ÷ 3 = 15%.',
    reasoningSteps: [
      'January APE = 10 ÷ 100 = 10%.',
      'February APE = 20 ÷ 200 = 10%.',
      'March APE = 25 ÷ 100 = 25%.',
      'Average: (10% + 10% + 25%) ÷ 3 = 15%.',
    ],
  },
  'ba-p39': {
    questionId: 'ba-p39',
    questionType: 'situational_judgment',
    correctOption:
      'Survivorship bias — include all closed and failed locations so success rates and rent risks reflect the full historical population',
    explanation:
      'Dropping 18 failed large-corner stores makes surviving locations appear guaranteed. Including closed stores reveals the true failure rate and downside of high fixed leases.',
    reasoningSteps: [
      'Recognize that the 18 closed stores share the exact same risky lease trait.',
      'Restore all historical openings (winners and failures) to compute unbiased odds.',
    ],
  },
  'ba-p40': {
    questionId: 'ba-p40',
    questionType: 'ordering',
    correctOption:
      'Define metrics & MDE → Size & lock duration → Randomize & check SRM → Analyze post-test & decide',
    correctOrder: [
      'Define the primary metric, guardrail metrics (e.g., refund rate), and minimum detectable effect (MDE)',
      'Calculate required sample size and lock a fixed test duration spanning full weekly cycles',
      'Randomly assign users to control and variant while checking for sample ratio mismatch (SRM)',
      'Wait for the full scheduled runtime to complete, evaluate significance and business impact, then decide',
    ],
    explanation:
      'Trustworthy experimentation locks metrics, sample size, and duration upfront, validates clean randomization, and waits until completion before declaring a winner.',
    reasoningSteps: [
      'Start with primary/guardrail metrics and MDE so power calculations work.',
      'Pre-commit sample size and duration across full weekly cycles.',
      'Check randomization health (no SRM) and complete runtime before deciding.',
    ],
  },

  // ================= BUSINESS DECISIONS (ba-p41 .. ba-p50) =================
  'ba-p41': {
    questionId: 'ba-p41',
    questionType: 'numerical',
    correctOption: '150',
    numericAnswer: 150,
    numericTolerance: 0.01,
    numericUnit: '%',
    explanation:
      'ROI = (Incremental Profit − Cost) ÷ Cost = ($20,000 − $8,000) ÷ $8,000 = $12,000 ÷ $8,000 = 1.50 = 150%.',
    reasoningSteps: [
      'Compute net gain above investment: $20,000 − $8,000 = $12,000.',
      'Divide $12,000 by $8,000 campaign cost = 150%.',
    ],
  },
  'ba-p42': {
    questionId: 'ba-p42',
    questionType: 'multiple_choice',
    correctOption:
      'Faster payback (2 months vs 14 months) and lower risk protect cash liquidity within a short runway',
    explanation:
      'With only 5 months of cash runway, tying up $20k for 14 months risks insolvency before the payoff arrives. Option A returns capital quickly with high certainty.',
    reasoningSteps: [
      'Compare Option B\'s 14-month payback against the company\'s 5-month runway.',
      'Prioritize risk-adjusted liquidity preservation over a slightly larger uncertain payout.',
    ],
  },
  'ba-p43': {
    questionId: 'ba-p43',
    questionType: 'numerical',
    correctOption: '2400',
    numericAnswer: 2400,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Missed units = 15 units/day × 4 days = 60 units. Lost gross revenue = 60 × $40 = $2,400.',
    reasoningSteps: [
      'Multiply 15 units/day by 4 stockout days = 60 missed units.',
      'Multiply 60 units by $40 price = $2,400 lost gross revenue.',
    ],
  },
  'ba-p44': {
    questionId: 'ba-p44',
    questionType: 'numerical',
    correctOption: '98000',
    numericAnswer: 98000,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Pairing P1 ($20k, $44k) + P2 ($30k, $54k) uses the full $50k budget to yield $98,000 — beating the greedy ratio pick P4 + P1 ($35k cost, $80k benefit) and P2 + P4 ($45k cost, $90k benefit).',
    reasoningSteps: [
      'Evaluate feasible pairs ≤ $50k: P1+P2 = $98k ($50k), P2+P4 = $90k ($45k), P1+P3 = $89k ($45k), P3+P4 = $81k ($40k), P1+P4 = $80k ($35k).',
      'Select P1 + P2 for the maximum $98,000 net benefit.',
    ],
  },
  'ba-p45': {
    questionId: 'ba-p45',
    questionType: 'scenario_mcq',
    correctOption:
      'Revenue rises +8% ($100k → $108k), and gross profit rises +20% ($60k → $72k)',
    explanation:
      'Before: Revenue = $100k, Gross Profit = 1,000 × ($100−$40) = $60k. After: Revenue = 900 × $120 = $108k (+8%), Gross Profit = 900 × ($120−$40) = $72k (+20%).',
    reasoningSteps: [
      'Compute revenue change: $100k → $108k (+8%).',
      'Compute unit margin jump: $60 → $80 per license.',
      'Multiply new margin by 900 units: $72k vs $60k (+20%).',
    ],
  },
  'ba-p46': {
    questionId: 'ba-p46',
    questionType: 'multi_select',
    correctOption: 'Break-even volume lift, December pull-forward, and fulfillment/inventory costs',
    correctOptions: [
      'Incremental unit volume required just to match baseline gross profit',
      'Pull-forward / cannibalization of full-price purchases customers would have made in December',
      'Inventory limits and warehouse overtime costs needed to ship the surge',
    ],
    explanation:
      'Profitable discounting requires checking margin break-even volume, demand pull-forward, and operational fulfillment strain — not old follower counts.',
    reasoningSteps: [
      'Include unit economics (break-even volume), timing cannibalization, and fulfillment limits.',
      'Exclude irrelevant vanity metrics from two years earlier.',
    ],
  },
  'ba-p47': {
    questionId: 'ba-p47',
    questionType: 'ordering',
    correctOption:
      'Quantify baseline → Model cash flows → Run sensitivity stress test → Gate rollout with pilot',
    correctOrder: [
      'Quantify the current baseline: picking error rate, labor cost per order, and peak throughput limits',
      'Model incremental cash flows including upfront capex, maintenance fees, and realistic ramp-up delay',
      'Run sensitivity analysis testing downside order volume and implementation cost-overrun cases',
      'Approve a phased pilot with explicit go/no-go ROI gates before authorizing full-center rollout',
    ],
    explanation:
      'Disciplined CapEx reviews ground savings in verified baselines, model realistic cash flows, stress-test downside assumptions, and reduce execution risk with a gated pilot.',
    reasoningSteps: [
      'Measure the real current cost/error baseline first.',
      'Build incremental cash-flow model, then stress-test downside scenarios.',
      'Commit capital in stages via a measurable pilot gate.',
    ],
  },
  'ba-p48': {
    questionId: 'ba-p48',
    questionType: 'numerical',
    correctOption: '7000',
    numericAnswer: 7000,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Removing $5k from Display loses 5 × $1,200 = $6,000. Adding $5k to Search gains 5 × $2,600 = $13,000. Net profit increase = $13,000 − $6,000 = $7,000.',
    reasoningSteps: [
      'Lost profit from Display Ads = 5 × $1,200 = $6,000.',
      'Gained profit from Paid Search = 5 × $2,600 = $13,000.',
      'Net change = $13,000 − $6,000 = +$7,000.',
    ],
  },
  'ba-p49': {
    questionId: 'ba-p49',
    questionType: 'situational_judgment',
    correctOption:
      'Adopt the $90,000 vendor tool today — the $400,000 is sunk, and choosing $90k over $250k saves $160,000 in future cash',
    explanation:
      'Past spending cannot be recovered under any choice. Rational decisions compare strictly forward-looking cash flows: $90k vendor vs $250k remaining internal build.',
    reasoningSteps: [
      'Exclude the $400,000 already spent as an irrecoverable sunk cost.',
      'Compare forward cash outflows: $250k internal vs $90k vendor = $160k saved.',
    ],
  },
  'ba-p50': {
    questionId: 'ba-p50',
    questionType: 'numerical',
    correctOption: '3250',
    numericAnswer: 3250,
    numericTolerance: 0.01,
    numericUnit: '$',
    explanation:
      'Upfront cost = 150 × $20 = $3,000. Low demand (100 sold, 50% prob): profit = $5,000 − $3,000 = $2,000. High demand (150 sold, 50% prob): profit = $7,500 − $3,000 = $4,500. Expected profit = 0.5×$2,000 + 0.5×$4,500 = $3,250.',
    reasoningSteps: [
      'Calculate fixed upfront purchase cost: 150 × $20 = $3,000.',
      'Low demand profit: (100 × $50) − $3,000 = $2,000.',
      'High demand profit: (150 × $50) − $3,000 = $4,500.',
      'Weight both outcomes at 50%: 0.5 × $2,000 + 0.5 × $4,500 = $3,250.',
    ],
  },
};
