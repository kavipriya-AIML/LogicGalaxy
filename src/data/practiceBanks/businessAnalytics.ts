import type { PublicQuestion } from '../../types';

/**
 * 5 diagnostic questions for Business Analytics (ba-q1 .. ba-q5).
 * Progresses from easy (q1, q2) -> medium (q3, q4) -> hard (q5), one per concept slug.
 * Contains ZERO answer keys, rubric criteria, or explanations.
 */
export const BUSINESS_ANALYTICS_DIAGNOSTIC_QUESTIONS: PublicQuestion[] = [
  {
    id: 'ba-q1',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 1,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Weekend Pre-Order Average Ticket',
    scenario:
      'Northside Roasters logged weekend online pre-orders for its coffee cart. On Saturday, 40 orders generated $1,000 in revenue. On Sunday, 60 orders generated $1,400 in revenue.',
    prompt: 'What was the combined Average Order Value (AOV) in dollars across the entire weekend?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Weekend Pre-Order Revenue',
      xLabel: 'Day',
      yLabel: 'Revenue ($)',
      seriesLabel: 'Revenue',
      chartKind: 'bar',
      points: [
        { label: 'Saturday', value: 1000, note: '40 orders' },
        { label: 'Sunday', value: 1400, note: '60 orders' },
      ],
      table: {
        headers: ['Day', 'Orders', 'Revenue ($)'],
        rows: [
          ['Saturday', 40, 1000],
          ['Sunday', 60, 1400],
        ],
      },
    },
    accessibleDescription:
      'Bar chart comparing weekend pre-order revenue: Saturday had 40 orders totaling $1,000 and Sunday had 60 orders totaling $1,400.',
    hints: [
      'Combined AOV is weighted by order count, not the simple average of daily AOVs.',
      'Add total weekend revenue first and add total weekend orders separately.',
      'Divide $2,400 total revenue by 100 total orders.',
    ],
  },
  {
    id: 'ba-q2',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 2,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Bike Shop Monthly Margin Snapshot',
    scenario:
      'Harborline Bike Shop recorded $50,000 in monthly revenue. Its Cost of Goods Sold (COGS) totaled $30,000, and operating expenses such as rent, payroll, and utilities totaled $12,000.',
    prompt: 'What is the shop\'s net profit margin for the month as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Monthly Revenue',
      totalValue: 50000,
      unit: '$',
      segments: [
        { label: 'COGS', amountLabel: '$30,000', value: 30000, percent: 60, color: '#ef4444' },
        { label: 'Operating Expenses', amountLabel: '$12,000', value: 12000, percent: 24, color: '#f59e0b' },
        { label: 'Net Profit', amountLabel: '?', color: '#10b981', isUnknown: true },
      ],
      note: 'Net profit margin compares bottom-line profit after COGS and operating expenses against revenue.',
    },
    accessibleDescription:
      'Budget breakdown of $50,000 monthly revenue into $30,000 COGS, $12,000 operating expenses, and an unknown net profit slice.',
    hints: [
      'Subtract both COGS and operating expenses from total revenue to find net profit.',
      'Divide net profit by total revenue rather than by total costs.',
      'Convert the resulting decimal to a percentage.',
    ],
  },
  {
    id: 'ba-q3',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 3,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'PulseFit Subscriber Economics',
    scenario:
      'PulseFit spends $180 in sales and marketing to acquire one paying subscriber (CAC). Each subscriber pays $30 per month at a 75% gross margin and stays active for an average of 12 months before churning.',
    prompt: 'What is the gross-margin-adjusted LTV:CAC ratio, and what does it signal about acquisition health?',
    questionType: 'scenario_mcq',
    options: [
      '2.0 : 1 — moderate efficiency, right on the profitability threshold',
      '1.5 : 1 — weak unit economics; acquisition cost is too high relative to lifetime gross profit',
      '3.0 : 1 — healthy SaaS benchmark ready for aggressive ad scaling',
      '4.5 : 1 — exceptional payback justifying doubled marketing spend',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Subscriber Unit Inputs',
      groups: [
        { label: 'CAC (Upfront Cost)', count: 180, color: '#ef4444', rateLabel: '$180' },
        { label: 'Monthly Revenue × 12', count: 360, color: '#3b82f6', rateLabel: '$30/mo × 12 mo' },
        { label: 'Gross Margin Share', count: 75, color: '#10b981', rateLabel: '75%' },
      ],
      note: 'Compare lifetime gross profit (not raw revenue) against CAC.',
    },
    accessibleDescription:
      'Ratio card comparing $180 acquisition cost, $360 lifetime revenue ($30/month for 12 months), and a 75% gross margin.',
    hints: [
      'Lifetime Value (LTV) for SaaS unit economics should reflect gross profit, not top-line revenue.',
      'Calculate monthly gross profit first: 75% of $30, then multiply by 12 months.',
      'Compare that lifetime gross profit directly against the $180 CAC and check against the 3:1 benchmark.',
    ],
  },
  {
    id: 'ba-q4',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 4,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Checkout Redesign Traffic Mix Puzzle',
    scenario:
      'QuickBite tested a new checkout flow. Both desktop and mobile conversion rates improved under the variant, yet the overall blended conversion rate dropped from 4.4% to 3.6%.',
    prompt: 'Which phenomenon explains this reversal, and what should the analytics team conclude?',
    questionType: 'scenario_mcq',
    options: [
      'Sample variance — the desktop gain must be a rounding artifact with no real impact',
      'Regression to the mean — the control group performed abnormally well before launch',
      'Simpson\'s paradox — a heavy shift toward lower-converting mobile traffic lowered the blended average even though both devices improved',
      'Seasonality — overall checkout intent naturally drops whenever mobile traffic increases',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'checkout_experiment_results',
          columns: ['Device', 'Control Sessions', 'Control Conv %', 'Variant Sessions', 'Variant Conv %'],
          rows: [
            ['Desktop', 800, '5.0% (40)', 200, '6.0% (12)'],
            ['Mobile', 200, '2.0% (4)', 800, '3.0% (24)'],
            ['Combined', 1000, '4.4% (44)', 1000, '3.6% (36)'],
          ],
        },
      ],
      note: 'Compare device-level share of total sessions between Control and Variant.',
    },
    accessibleDescription:
      'Experiment table showing desktop rising from 5.0% to 6.0% and mobile rising from 2.0% to 3.0%, while traffic flipped from 80% desktop to 80% mobile, causing combined conversion to drop from 4.4% to 3.6%.',
    hints: [
      'Look closely at how many sessions came from mobile vs desktop in each group.',
      'Control was mostly high-converting desktop sessions; Variant was mostly lower-converting mobile sessions.',
      'When a subgroup trend reverses after aggregating unequal weights, identify the classic statistical paradox.',
    ],
  },
  {
    id: 'ba-q5',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'hard',
    isInitial: true,
    initialOrder: 5,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Travel Mug 20% Discount Trade-Off',
    scenario:
      'TerraWare sells ceramic travel mugs for $40 each with a variable cost of $24 per unit. It currently sells 1,000 mugs per month. Leadership proposes a 20% discount (dropping the price to $32) to boost volume.',
    prompt: 'How many total mugs must TerraWare sell per month at $32 just to match its current monthly gross profit?',
    questionType: 'numerical',
    numericUnit: 'units',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Current Unit Price',
      totalValue: 40,
      unit: '$',
      segments: [
        { label: 'Variable Cost / Unit', amountLabel: '$24', value: 24, percent: 60, color: '#ef4444' },
        { label: 'Current Contribution Margin', amountLabel: '$16', value: 16, percent: 40, color: '#10b981' },
      ],
      note: 'Proposed 20% discount cuts the selling price to $32 while variable cost stays $24.',
    },
    accessibleDescription:
      'Unit economics bar showing a $40 selling price split into $24 variable cost and $16 contribution margin, with a proposed price cut to $32.',
    hints: [
      'First compute current monthly gross profit: 1,000 units multiplied by current contribution margin.',
      'At the new $32 price, variable cost is still $24, so find the new contribution margin per mug.',
      'Divide current monthly gross profit by the new per-unit contribution margin.',
    ],
  },
];

/**
 * 50 reviewed scenario-based practice questions for Business Analytics (ba-p01 .. ba-p50).
 * Distribution: 10 per concept slug × 5 concepts; EXACTLY 15 easy, 20 medium, 15 hard.
 * Contains ZERO answer keys, rubric criteria, or explanations.
 */
export const BUSINESS_ANALYTICS_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= REVENUE & SALES (ba-p01 .. ba-p10): 3 easy, 4 medium, 3 hard =================
  {
    id: 'ba-p01',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Quarterly Revenue Growth Rate',
    scenario:
      'BrightLeaf Tea Co. generated $80,000 in Q1 wholesale revenue and $92,000 in Q2 wholesale revenue after adding three regional grocery accounts.',
    prompt: 'What was BrightLeaf\'s quarter-over-quarter (QoQ) revenue growth rate as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Wholesale Revenue by Quarter',
      xLabel: 'Quarter',
      yLabel: 'Revenue ($)',
      seriesLabel: 'Revenue',
      chartKind: 'bar',
      points: [
        { label: 'Q1', value: 80000 },
        { label: 'Q2', value: 92000, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart comparing Q1 wholesale revenue of $80,000 against Q2 revenue of $92,000.',
    hints: [
      'Subtract Q1 revenue from Q2 revenue to find the dollar increase.',
      'Divide the dollar increase by the baseline Q1 revenue, not Q2 revenue.',
      'Multiply by 100 to express the growth rate as a percentage.',
    ],
  },
  {
    id: 'ba-p02',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Online Bookstore Funnel Bottleneck',
    scenario:
      'An online bookstore tracks four funnel stages over one week: 10,000 homepage visits, 1,200 product page views, 300 cart additions, and 120 completed purchases.',
    prompt: 'Between which two consecutive stages did the bookstore lose the largest absolute number of visitors?',
    questionType: 'multiple_choice',
    options: [
      'Homepage visits → Product page views',
      'Product page views → Cart additions',
      'Cart additions → Completed purchases',
      'All three transitions lost the same number of visitors',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Weekly Checkout Funnel',
      xLabel: 'Stage',
      yLabel: 'Users',
      seriesLabel: 'Users',
      chartKind: 'bar',
      points: [
        { label: 'Visits', value: 10000 },
        { label: 'Views', value: 1200 },
        { label: 'Carts', value: 300 },
        { label: 'Orders', value: 120 },
      ],
    },
    accessibleDescription:
      'Bar chart of weekly e-commerce funnel users: 10,000 visits, 1,200 product views, 300 cart additions, and 120 orders.',
    hints: [
      'Distinguish absolute count drop (users lost) from percentage conversion rate.',
      'Compute the subtraction between each adjacent pair of funnel bars.',
      'Compare 10,000 minus 1,200 against the other two transitions.',
    ],
  },
  {
    id: 'ba-p03',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Product Mix Revenue Share',
    scenario:
      'A direct-to-consumer kitchenware shop tracks monthly sales across three flagship products in its analytics sheet.',
    prompt: 'What percentage of total monthly revenue came from Product B?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'monthly_product_sales',
          columns: ['Product', 'Units Sold', 'Unit Price ($)'],
          rows: [
            ['Product A', 200, 25],
            ['Product B', 100, 60],
            ['Product C', 50, 80],
          ],
        },
      ],
      note: 'Compute revenue per product (Units × Unit Price) before calculating share.',
    },
    accessibleDescription:
      'Table of three products: Product A sold 200 units at $25, Product B sold 100 units at $60, and Product C sold 50 units at $80.',
    hints: [
      'Multiply units sold by unit price for each of the three products.',
      'Sum all three product revenues to get total monthly revenue.',
      'Divide Product B revenue by total revenue and convert to a percentage.',
    ],
  },
  {
    id: 'ba-p04',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Paid Search Revenue Pipeline',
    scenario:
      'A home-office accessories brand bought 5,000 paid search clicks. Exactly 4% of clicks added an item to the cart, and 25% of those cart sessions completed checkout. The average order value was $64.',
    prompt: 'How much total revenue (in dollars) did this paid search campaign generate?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'paid_search_funnel',
          columns: ['Metric', 'Value'],
          rows: [
            ['Ad Clicks', 5000],
            ['Add-to-Cart Rate', '4%'],
            ['Checkout Completion Rate', '25%'],
            ['Average Order Value', '$64'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Summary table for a paid search campaign showing 5,000 clicks, 4% add-to-cart rate, 25% checkout completion rate, and $64 average order value.',
    hints: [
      'Calculate cart sessions first: 4% of 5,000 clicks.',
      'Multiply cart sessions by 25% to get completed orders.',
      'Multiply completed orders by the $64 average order value.',
    ],
  },
  {
    id: 'ba-p05',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Patio Furniture Spring Spike',
    scenario:
      'SunShade Patio saw May revenue jump +60% over February ($160k vs $100k). The VP credits April\'s new social-media campaign for "expanding demand by 60%." Historical data shows last year May ($155k) was also ~59.8% higher than February ($97k).',
    prompt: 'Which analytical conclusion is best supported by the data?',
    questionType: 'scenario_mcq',
    options: [
      'The social campaign clearly caused a 60% surge in core demand',
      'February should be dropped permanently from all annual revenue reporting',
      'Next February will reach $160k if social ad spend stays unchanged',
      'Seasonal demand explains nearly the entire jump; comparing YoY ($160k vs $155k, +3.2%) gives a fairer read on incremental lift',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'February vs May Revenue (This Year vs Last Year)',
      xLabel: 'Period',
      yLabel: 'Revenue ($k)',
      seriesLabel: 'Revenue ($k)',
      chartKind: 'bar',
      points: [
        { label: 'Last Feb', value: 97 },
        { label: 'Last May', value: 155 },
        { label: 'This Feb', value: 100 },
        { label: 'This May', value: 160, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart comparing last year ($97k Feb to $155k May) with this year ($100k Feb to $160k May), showing nearly identical spring seasonality.',
    hints: [
      'Check whether February-to-May jumped by a similar percentage last year without the new campaign.',
      'Compare the same seasonal month across years (May vs May) instead of winter vs late spring.',
      'Isolate how much of the $60k swing is normal outdoor-furniture seasonality.',
    ],
  },
  {
    id: 'ba-p06',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Flat Units, Higher Revenue',
    scenario:
      'Atlas Electronics grew quarterly revenue by +20% (from $500k to $600k), yet total units shipped stayed completely flat at 10,000 units.',
    prompt: 'Select ALL factors that could validly explain how revenue rose 20% with flat unit volume.',
    questionType: 'multi_select',
    options: [
      'Customers shifted their purchases toward higher-priced premium models (product mix shift)',
      'List prices increased or promotional discounting was reduced',
      'Higher accessory bundle attach rates lifted Average Order Value',
      'Homepage bounce rate doubled across every acquisition channel',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'quarterly_revenue_summary',
          columns: ['Metric', 'Prior Quarter', 'Current Quarter', 'Change'],
          rows: [
            ['Total Revenue', '$500,000', '$600,000', '+20%'],
            ['Units Shipped', '10,000', '10,000', '0%'],
            ['Revenue / Unit', '$50', '$60', '+20%'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Quarterly table showing revenue growing from $500k to $600k while units stayed flat at 10,000, implying revenue per unit rose from $50 to $60.',
    hints: [
      'Since units did not change, the entire 20% gain came from higher revenue per unit.',
      'Identify mechanisms that raise effective selling price or order value per shipment.',
      'Exclude metrics that reduce traffic engagement without lifting price or mix.',
    ],
  },
  {
    id: 'ba-p07',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Diagnosing an 18% Weekly Revenue Drop',
    scenario:
      'On Monday morning, your executive dashboard alerts that weekly e-commerce revenue fell 18% below forecast. Stakeholders are already speculating about competitor promos.',
    prompt: 'Order these four diagnostic steps from first to last to pinpoint the true root cause efficiently.',
    questionType: 'ordering',
    orderingItems: [
      'Correlate the timing of the lagging segment with product releases, stockouts, promos, or external events',
      'Verify tracking and data pipeline integrity to rule out missing order events or broken tags',
      'Segment the lagging component by acquisition channel, device type, and product line',
      'Decompose revenue into Traffic × Conversion Rate × Average Order Value to isolate which lever dropped',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Monday Incident Triage Workflow',
      horizonLabel: 'First 90 Minutes',
      items: [
        { label: 'Alert fires (-18% vs forecast)', window: '0–10 min', priority: 'critical', startPct: 0, spanPct: 12 },
        { label: 'Data & lever checks', window: '10–40 min', priority: 'high', startPct: 15, spanPct: 33 },
        { label: 'Segmentation & context', window: '40–90 min', priority: 'medium', startPct: 52, spanPct: 45 },
      ],
    },
    accessibleDescription:
      '90-minute incident triage timeline covering alert detection, data and lever checks, and segmentation.',
    hints: [
      'Never blame the business before confirming the numbers actually loaded properly.',
      'After verifying data quality, break the top-line metric into its three multiplicative drivers.',
      'Narrow down by segment before mapping the exact timeline to real-world causes.',
    ],
  },
  {
    id: 'ba-p08',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Compound Price–Volume Effect',
    scenario:
      'ClearSound Headphones raised its unit price by 20% (from $50 to $60). Following the price increase, monthly unit volume declined by 10% (from 1,000 units to 900 units).',
    prompt: 'What is the net percentage change in monthly revenue? (Enter the positive percentage value.)',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'price_volume_comparison',
          columns: ['Period', 'Unit Price ($)', 'Units Sold'],
          rows: [
            ['Prior Month', 50, 1000],
            ['Current Month', 60, 900],
          ],
        },
      ],
      note: 'Do not simply add +20% and −10%; price and volume multiply together.',
    },
    accessibleDescription:
      'Table comparing prior month (1,000 units at $50) with current month (900 units at $60).',
    hints: [
      'Compute actual revenue for both months: Price × Units.',
      'Avoid the common trap of subtracting 10% from 20% linearly.',
      'Divide the dollar revenue gain by the prior month\'s $50,000 revenue.',
    ],
  },
  {
    id: 'ba-p09',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Quarter-End Bookings Quality Check',
    scenario:
      'A B2B SaaS sales team celebrated hitting 105% of its Q4 bookings target. Digging into the CRM shows the team closed late deals by offering 40% first-year discounts and 90-day penalty-free opt-out clauses.',
    prompt: 'Which board-deck caveat should the analytics lead prioritize alongside headline bookings?',
    questionType: 'situational_judgment',
    options: [
      'Flag that headline bookings overstate realized revenue; report net effective price, discount depth, and revenue exposed to 90-day opt-outs separately',
      'Remove the discounted deals completely and restate bookings at 0% attainment',
      'Congratulate the team publicly and wait until Q3 next year to mention contract terms',
      'Average the 40% discount across older renewals to make the sales metric look smoother',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Q4 Enterprise Deal Terms Review',
      deadlineLabel: 'Board Packet Due Friday',
      tradeOffs: [
        { label: 'Headline Bookings', impact: '105% of quota achieved', risk: 'low' },
        { label: '40% Year-1 Discounts', impact: 'Compresses effective ARPU & margin', risk: 'high' },
        { label: '90-Day Opt-Out Clauses', impact: 'Delays true revenue certainty', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Board review trade-off board noting 105% quota attainment offset by high risk from 40% year-1 discounts and 90-day opt-out clauses.',
    hints: [
      'Bookings measure signed contract value, not guaranteed cash or margin.',
      'Transparent reporting shows the headline metric while exposing risk qualifiers clearly.',
      'Avoid hiding the terms or arbitrarily rewriting historical quota records to zero.',
    ],
  },
  {
    id: 'ba-p10',
    skillSlug: 'business-analytics',
    conceptSlug: 'revenue-sales',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Weighted Blended Conversion Rate',
    scenario:
      'An online course platform receives traffic from two channels: Organic Search brings 2,000 visits converting at 5%, while Paid Social brings 8,000 visits converting at 1%.',
    prompt: 'What is the platform\'s overall blended conversion rate as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Traffic Volume vs Conversion by Channel',
      xLabel: 'Channel',
      yLabel: 'Visits',
      seriesLabel: 'Visits',
      chartKind: 'bar',
      points: [
        { label: 'Organic (5% conv)', value: 2000 },
        { label: 'Paid Social (1% conv)', value: 8000, highlight: true },
      ],
      table: {
        headers: ['Channel', 'Visits', 'Conv Rate'],
        rows: [
          ['Organic Search', 2000, '5%'],
          ['Paid Social', 8000, '1%'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart showing 2,000 Organic visits at 5% conversion and 8,000 Paid Social visits at 1% conversion.',
    hints: [
      'Do not take the simple average of 5% and 1% because channel traffic sizes are unequal.',
      'Compute total conversions from each channel separately and add them together.',
      'Divide total conversions by 10,000 total visits and convert to a percentage.',
    ],
  },

  // ================= EXPENSES & PROFIT (ba-p11 .. ba-p20): 3 easy, 4 medium, 3 hard =================
  {
    id: 'ba-p11',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Apparel Gross Margin Check',
    scenario:
      'Coastline Apparel reported $120,000 in quarterly revenue and $72,000 in Cost of Goods Sold (fabric, manufacturing, and inbound freight).',
    prompt: 'What is Coastline Apparel\'s gross profit margin as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Quarterly Revenue',
      totalValue: 120000,
      unit: '$',
      segments: [
        { label: 'COGS', amountLabel: '$72,000', value: 72000, percent: 60, color: '#ef4444' },
        { label: 'Gross Profit', amountLabel: '?', color: '#10b981', isUnknown: true },
      ],
    },
    accessibleDescription:
      'Revenue bar of $120,000 split into $72,000 COGS and an unknown gross profit portion.',
    hints: [
      'Gross profit equals Revenue minus COGS.',
      'Ignore operating expenses because gross margin only deducts direct product costs.',
      'Divide gross profit ($48,000) by revenue ($120,000).',
    ],
  },
  {
    id: 'ba-p12',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Smart Lamp Contribution Margin',
    scenario:
      'LumenDesk sells a smart desk lamp for $75. Each lamp requires $30 in components and assembly plus $15 in direct shipping and payment fees.',
    prompt: 'What is the contribution margin per lamp in dollars?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Lamp Selling Price',
      totalValue: 75,
      unit: '$',
      segments: [
        { label: 'Components & Assembly', amountLabel: '$30', value: 30, percent: 40, color: '#ef4444' },
        { label: 'Shipping & Fees', amountLabel: '$15', value: 15, percent: 20, color: '#f59e0b' },
        { label: 'Contribution Margin', amountLabel: '?', color: '#10b981', isUnknown: true },
      ],
    },
    accessibleDescription:
      'Price breakdown of a $75 desk lamp: $30 components, $15 shipping and fees, and an unknown contribution margin.',
    hints: [
      'Contribution margin equals selling price minus all variable costs per unit.',
      'Add both variable components ($30 + $15) together first.',
      'Subtract total variable cost from the $75 selling price.',
    ],
  },
  {
    id: 'ba-p13',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Classifying Bakery Operating Costs',
    scenario:
      'A neighborhood bakery is building its first break-even worksheet and needs to separate fixed costs from variable costs over a normal operating month.',
    prompt: 'Which expense is best classified as a fixed cost in the short run?',
    questionType: 'multiple_choice',
    options: [
      'Bulk organic flour purchased per batch of loaves',
      'Biodegradable paper bags given to each customer',
      'Monthly storefront lease of $4,500',
      'Credit-card processing fee equal to 2.6% of each sale',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Monthly Cost Structure',
      totalValue: 15000,
      unit: '$',
      segments: [
        { label: 'Fixed Obligations', amountLabel: '$4,500+', value: 4500, percent: 30, color: '#6366f1' },
        { label: 'Ingredients & Packaging', amountLabel: 'Varies with volume', value: 8500, percent: 57, color: '#f59e0b' },
        { label: 'Card Fees', amountLabel: '2.6% per order', value: 2000, percent: 13, color: '#ef4444' },
      ],
    },
    accessibleDescription:
      'Cost structure chart separating a fixed lease obligation from ingredients, packaging, and percentage-based transaction fees that scale with sales.',
    hints: [
      'Fixed costs stay roughly constant regardless of whether you sell 100 or 2,000 loaves.',
      'Variable costs rise directly with each extra order or batch baked.',
      'Check which line item must be paid even if zero customers visit for a week.',
    ],
  },
  {
    id: 'ba-p14',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Monthly Break-Even Volume',
    scenario:
      'UrbanTrail Backpacks carries $24,000 per month in fixed overhead (lease, salaries, insurance). Each backpack sells for $80 and carries $50 in variable cost.',
    prompt: 'How many backpacks must UrbanTrail sell per month to break even?',
    questionType: 'numerical',
    numericUnit: 'units',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Monthly Fixed Overhead',
      totalValue: 24000,
      unit: '$',
      segments: [
        { label: 'Lease & Insurance', amountLabel: '$10,000', value: 10000, percent: 42, color: '#6366f1' },
        { label: 'Salaried Payroll', amountLabel: '$14,000', value: 14000, percent: 58, color: '#8b5cf6' },
      ],
      note: 'Selling price = $80/unit | Variable cost = $50/unit.',
    },
    accessibleDescription:
      'Fixed overhead bar totaling $24,000 ($10,000 lease/insurance and $14,000 payroll), with unit price $80 and variable cost $50.',
    hints: [
      'Find how much each unit contributes toward fixed costs: Price − Variable Cost.',
      'Divide total monthly fixed costs ($24,000) by contribution margin per unit.',
      'Do not divide fixed costs by the full $80 selling price.',
    ],
  },
  {
    id: 'ba-p15',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Operating Margin vs Net Margin',
    scenario:
      'PeakForm Fitness Gear generated $200,000 in quarterly revenue. Below is its condensed income statement separating core operations from interest and taxes.',
    prompt: 'What is PeakForm\'s operating profit margin (EBIT margin) as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'quarterly_pnl',
          columns: ['Line Item', 'Amount ($)'],
          rows: [
            ['Revenue', 200000],
            ['COGS', -110000],
            ['Salaries & Rent', -50000],
            ['Marketing', -16000],
            ['Interest & Taxes', -9000],
          ],
        },
      ],
      note: 'EBIT (operating profit) is calculated before interest and taxes.',
    },
    accessibleDescription:
      'Income statement table showing $200,000 revenue, $110,000 COGS, $50,000 salaries and rent, $16,000 marketing, and $9,000 interest and taxes.',
    hints: [
      'Subtract COGS, salaries & rent, and marketing from revenue to compute EBIT.',
      'Leave out interest and taxes — those sit below operating profit.',
      'Divide EBIT by $200,000 revenue and express as a percentage.',
    ],
  },
  {
    id: 'ba-p16',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'SaaS Gross Margin Compression',
    scenario:
      'A B2B AI SaaS startup saw its gross margin drop from 78% to 66% over two quarters, even though engineering headcount barely changed.',
    prompt: 'Select ALL expense items that belong inside COGS and could directly explain this gross margin decline.',
    questionType: 'multi_select',
    options: [
      'Third-party LLM API inference costs scaling with customer usage',
      'Production cloud hosting and managed database compute serving live accounts',
      'Customer support and onboarding labor dedicated to active paying tenants',
      'Sales commission bonuses paid for signing new annual logos',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Gross Margin Audit · Q1 to Q3',
      deadlineLabel: 'Audit review Thursday',
      tradeOffs: [
        { label: 'Q1 Gross Margin', impact: '78% of revenue', risk: 'low' },
        { label: 'Q3 Gross Margin', impact: '66% (−12 pts)', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Margin audit card highlighting a 12 percentage-point drop in gross margin from 78% in Q1 to 66% in Q3.',
    hints: [
      'COGS includes costs required to deliver the live product to existing paying customers.',
      'Separate delivery costs from Sales & Marketing costs used to acquire new customers.',
      'Three of the four options scale directly with serving active software accounts.',
    ],
  },
  {
    id: 'ba-p17',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Growing Revenue, Shrinking Profit',
    scenario:
      'A regional pharmacy chain grew annual revenue +25% YoY (from $400k to $500k), yet net profit declined −10% (from $50k to $45k). Analysts plotted gross profit alongside operating expenses.',
    prompt: 'Which conclusion accurately diagnoses why profit fell despite strong sales growth?',
    questionType: 'scenario_mcq',
    options: [
      'Gross margin collapsed to zero because supplier pricing doubled',
      'Unit volume must have fallen sharply during Q4 holiday weeks',
      'Revenue growth always reduces net profit due to compounding tax brackets',
      'Operating expenses grew faster (+36.7%) than gross profit (+25%), compressing bottom-line profit',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'YoY Profit Bridge ($k)',
      xLabel: 'Metric',
      yLabel: 'USD ($k)',
      seriesLabel: 'Amount ($k)',
      chartKind: 'bar',
      points: [
        { label: 'PY Gross Profit', value: 200 },
        { label: 'CY Gross Profit', value: 250 },
        { label: 'PY OpEx', value: 150 },
        { label: 'CY OpEx', value: 205, highlight: true },
      ],
      table: {
        headers: ['Metric', 'Prior Year', 'Current Year', 'YoY %'],
        rows: [
          ['Revenue', '$400k', '$500k', '+25%'],
          ['Gross Profit (50%)', '$200k', '$250k', '+25%'],
          ['Operating Expenses', '$150k', '$205k', '+36.7%'],
          ['Net Profit', '$50k', '$45k', '−10%'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table showing gross profit rising +25% ($200k to $250k) while operating expenses rose +36.7% ($150k to $205k), pushing net profit down from $50k to $45k.',
    hints: [
      'Check the YoY percentage row for Gross Profit vs Operating Expenses.',
      'Gross margin remained steady at 50% in both years.',
      'An extra $55k in operating expenses outweighed the extra $50k in gross profit.',
    ],
  },
  {
    id: 'ba-p18',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Operating Leverage Under Demand Growth',
    scenario:
      'Two competing manufacturers both sell gadgets at $60/unit and currently earn $20,000 in operating profit at 2,000 units sold. Company A uses automation (high fixed costs, low variable cost); Company B uses manual assembly (low fixed costs, high variable cost).',
    prompt: 'If unit sales increase 25% to 2,500 units, by what percentage does Company A\'s operating profit increase?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'cost_structures',
          columns: ['Company', 'Fixed Costs ($)', 'Variable Cost ($/unit)', 'Price ($/unit)', 'Current Units'],
          rows: [
            ['Company A (Automated)', 60000, 20, 60, 2000],
            ['Company B (Manual)', 20000, 40, 60, 2000],
          ],
        },
      ],
    },
    accessibleDescription:
      'Cost structure comparison showing Company A ($60k fixed, $20 variable) and Company B ($20k fixed, $40 variable), both selling at $60 and currently at 2,000 units.',
    hints: [
      'Verify Company A\'s current profit: 2,000 × ($60 − $20) − $60,000 = $20,000.',
      'Compute Company A\'s new profit at 2,500 units (fixed costs remain $60,000).',
      'Calculate percentage growth from $20,000 to the new profit level.',
    ],
  },
  {
    id: 'ba-p19',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Target Profit Sales Volume',
    scenario:
      'A specialty coffee roaster has $36,000 in fixed monthly expenses. Its wholesale bag sells for $90 with a variable cost of $45 per bag. Leadership sets a target monthly operating profit of $18,000.',
    prompt: 'How many bags must the roaster sell per month to hit its $18,000 operating profit target?',
    questionType: 'numerical',
    numericUnit: 'units',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Fixed Costs + Target Profit',
      totalValue: 54000,
      unit: '$',
      segments: [
        { label: 'Fixed Monthly Expenses', amountLabel: '$36,000', value: 36000, percent: 67, color: '#6366f1' },
        { label: 'Target Operating Profit', amountLabel: '$18,000', value: 18000, percent: 33, color: '#10b981' },
      ],
      note: 'Selling price = $90/bag | Variable cost = $45/bag.',
    },
    accessibleDescription:
      'Budget bar stacking $36,000 fixed expenses and $18,000 target profit ($54,000 total to cover) with $90 price and $45 variable cost per bag.',
    hints: [
      'Treat target operating profit as an extra fixed amount that contribution margin must cover.',
      'Add fixed costs ($36,000) and target profit ($18,000) together.',
      'Divide that sum by the per-bag contribution margin ($90 − $45).',
    ],
  },
  {
    id: 'ba-p20',
    skillSlug: 'business-analytics',
    conceptSlug: 'expenses-profit',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Should We Drop the "Unprofitable" SKU?',
    scenario:
      'A shoe store\'s accounting sheet allocates equal storefront rent across every SKU, making "Everyday Socks" look like a −$1.20/unit net loss. However, socks sell for $12 with a $7 variable cost, and 35% of sock buyers also buy high-margin running shoes on the same visit.',
    prompt: 'What is the strongest profit-maximizing recommendation?',
    questionType: 'situational_judgment',
    options: [
      'Discontinue the socks immediately to eliminate the −$1.20/unit loss',
      'Raise sock prices by 50% regardless of foot-traffic impact',
      'Keep the socks — they generate +$5/unit contribution toward unavoidable store rent and drive profitable shoe cross-sells',
      'Reallocate 100% of rent to shoes so socks look artificially profitable on paper',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'sku_profitability_view',
          columns: ['Metric', 'Everyday Socks'],
          rows: [
            ['Selling Price', '$12.00'],
            ['Variable Cost', '$7.00'],
            ['Contribution Margin', '+$5.00'],
            ['Allocated Fixed Rent', '−$6.20'],
            ['Reported Net Margin', '−$1.20'],
            ['Shoe Cross-Sell Rate', '35%'],
          ],
        },
      ],
    },
    accessibleDescription:
      'SKU profitability table for Everyday Socks showing $12 price, $7 variable cost, +$5 contribution margin, -$6.20 allocated rent, -$1.20 net margin, and 35% shoe cross-sell rate.',
    hints: [
      'Ask whether storefront rent disappears if the store stops stocking socks.',
      'Focus on incremental contribution margin (+$5/unit) rather than arbitrary rent allocation.',
      'Consider the basket halo effect of 35% of buyers also purchasing running shoes.',
    ],
  },

  // ================= CUSTOMER METRICS (ba-p21 .. ba-p30): 3 easy, 4 medium, 3 hard =================
  {
    id: 'ba-p21',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Monthly Customer Acquisition Cost',
    scenario:
      'In March, MealPrep Pro spent $18,000 on paid social ads and $6,000 on marketing contractor fees. Those efforts brought in 120 new paying subscribers.',
    prompt: 'What was MealPrep Pro\'s Customer Acquisition Cost (CAC) in dollars?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'March Acquisition Spend & Signups',
      groups: [
        { label: 'Paid Social Ads', count: 18000, color: '#3b82f6', rateLabel: '$18,000' },
        { label: 'Contractor Fees', count: 6000, color: '#f59e0b', rateLabel: '$6,000' },
        { label: 'New Customers', count: 120, color: '#10b981', rateLabel: '120 paid' },
      ],
    },
    accessibleDescription:
      'Ratio visual showing $18,000 paid social ads, $6,000 marketing contractor fees, and 120 new paying subscribers.',
    hints: [
      'Include ALL direct marketing acquisition costs — both ad spend and contractor fees.',
      'Sum $18,000 and $6,000 to get total acquisition spend.',
      'Divide total acquisition spend by 120 new paying subscribers.',
    ],
  },
  {
    id: 'ba-p22',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Monthly Logo Churn Rate',
    scenario:
      'CloudNotes began April with 800 active paying subscribers. During April, 48 subscribers canceled their plans while 70 brand-new subscribers joined (ending with 822 subscribers).',
    prompt: 'What was CloudNotes\' monthly logo churn rate for April as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'April Subscriber Roll-Forward',
      xLabel: 'Category',
      yLabel: 'Subscribers',
      seriesLabel: 'Count',
      chartKind: 'bar',
      points: [
        { label: 'Starting', value: 800 },
        { label: 'Churned', value: 48, highlight: true },
        { label: 'New Added', value: 70 },
        { label: 'Ending', value: 822 },
      ],
    },
    accessibleDescription:
      'Subscriber roll-forward bar chart: 800 starting, 48 churned, 70 new added, and 822 ending subscribers.',
    hints: [
      'Standard logo churn measures lost existing customers relative to the starting base.',
      'Do not include the 70 new subscribers or divide by the ending 822 count.',
      'Divide 48 churned subscribers by 800 starting subscribers.',
    ],
  },
  {
    id: 'ba-p23',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Defining ARPU Consistently',
    scenario:
      'A product analyst is building a SaaS executive dashboard and wants to add Average Revenue Per User (ARPU) alongside Monthly Recurring Revenue (MRR) and active paying accounts.',
    prompt: 'Which formula accurately calculates monthly ARPU?',
    questionType: 'multiple_choice',
    options: [
      'Total MRR ÷ Total active paying users in that month',
      'Total website visitors ÷ Total MRR',
      'Total marketing spend ÷ Total new free signups',
      'Ending MRR minus starting MRR ÷ Churned accounts',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Key Subscription Building Blocks',
      groups: [
        { label: 'MRR', count: 48000, color: '#10b981', rateLabel: 'Recurring Revenue' },
        { label: 'Paying Accounts', count: 600, color: '#6366f1', rateLabel: 'Active Base' },
      ],
    },
    accessibleDescription:
      'Ratio card contrasting recurring monthly revenue (MRR) against total active paying accounts.',
    hints: [
      'ARPU answers: how much recurring revenue does the typical paying customer generate per month?',
      'Revenue should be in the numerator and paying users in the denominator.',
      'Free website visitors or acquisition spend do not belong in the ARPU ratio.',
    ],
  },
  {
    id: 'ba-p24',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Steady-State Subscription LTV',
    scenario:
      'TaskPilot reports a monthly ARPU of $80, a gross margin of 75%, and a steady monthly logo churn rate of 5%.',
    prompt: 'Using the standard gross-margin-adjusted LTV formula, what is TaskPilot\'s estimated Customer Lifetime Value in dollars?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'SaaS LTV Inputs',
      groups: [
        { label: 'ARPU / Month', count: 80, color: '#3b82f6', rateLabel: '$80/mo' },
        { label: 'Gross Margin', count: 75, color: '#10b981', rateLabel: '75%' },
        { label: 'Monthly Churn', count: 5, color: '#ef4444', rateLabel: '5%' },
      ],
      note: 'Formula: LTV = (ARPU × Gross Margin) ÷ Monthly Churn Rate.',
    },
    accessibleDescription:
      'SaaS LTV inputs: $80 monthly ARPU, 75% gross margin, and 5% monthly churn rate.',
    hints: [
      'Compute monthly gross profit per customer first: $80 × 0.75.',
      'Average customer lifetime at 5% monthly churn is 1 ÷ 0.05 = 20 months.',
      'Multiply monthly gross profit by average lifetime in months.',
    ],
  },
  {
    id: 'ba-p25',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'CAC Payback Period',
    scenario:
      'GridSync spends $360 to acquire an average SMB customer. That customer pays $60/month in subscription fees, and GridSync earns a 50% gross margin on revenue.',
    prompt: 'How many months does it take GridSync to recover its $360 CAC from gross profit?',
    questionType: 'numerical',
    numericUnit: 'months',
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Payback Recovery Components',
      groups: [
        { label: 'Upfront CAC', count: 360, color: '#ef4444', rateLabel: '$360' },
        { label: 'Monthly ARPU', count: 60, color: '#3b82f6', rateLabel: '$60/mo' },
        { label: 'Gross Margin', count: 50, color: '#10b981', rateLabel: '50%' },
      ],
    },
    accessibleDescription:
      'Payback components showing $360 upfront CAC, $60 monthly ARPU, and 50% gross margin.',
    hints: [
      'Only gross profit — not full revenue — is available to pay back acquisition cost.',
      'Calculate monthly gross profit: 50% of $60.',
      'Divide the $360 CAC by monthly gross profit.',
    ],
  },
  {
    id: 'ba-p26',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cohort Retention Drop-Off',
    scenario:
      'Your retention team reviewed monthly customer cohorts from January through March. Overall active user count looks flat because new signups accelerated in March.',
    prompt: 'What key insight does this cohort table expose that headline active user counts hide?',
    questionType: 'scenario_mcq',
    options: [
      'Retention is steadily improving each month as the brand matures',
      'Users acquired in March churn far faster early on, pointing to a broken onboarding change or lower-intent acquisition channel',
      'January customers simply had more holidays during Month 1',
      'Month-6 retention should always equal Month-1 retention for healthy apps',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'monthly_cohort_retention',
          columns: ['Signup Cohort', 'Month 1', 'Month 3', 'Month 6'],
          rows: [
            ['Jan Cohort', '60%', '45%', '42%'],
            ['Feb Cohort', '58%', '44%', '41%'],
            ['Mar Cohort', '48%', '25%', '18%'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Cohort retention table: Jan retained 60%/45%/42% at M1/M3/M6; Feb retained 58%/44%/41%; Mar plunged to 48%/25%/18%.',
    hints: [
      'Compare Month 1, Month 3, and Month 6 down each column across cohorts.',
      'Jan and Feb behave almost identically, while Mar drops sharply at every stage.',
      'New signups can temporarily mask weakening retention in total active-user charts.',
    ],
  },
  {
    id: 'ba-p27',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Rising NPS, Falling Renewals',
    scenario:
      'A B2B HR software firm celebrated its Net Promoter Score (NPS) jumping from +32 to +54 in Q3. Yet annual contract renewal rate fell from 86% to 74% over the same period.',
    prompt: 'Select ALL valid analytical hypotheses that explain the gap between NPS and actual renewal behavior.',
    questionType: 'multi_select',
    options: [
      'Non-response bias: delighted users answered the survey while frustrated accounts ignored it',
      'Role mismatch: daily end users love the tool, while CFOs/economic buyers rejected renewal on budget',
      'Pricing changes or competitor discounts triggered churn despite solid product sentiment',
      'Higher NPS mathematically guarantees higher renewal rates in every customer segment',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Voice of Customer vs Renewal Reality',
      deadlineLabel: 'CS Ops review',
      tradeOffs: [
        { label: 'NPS Survey Score', impact: '+32 → +54 (+22 pts)', risk: 'low' },
        { label: 'Annual Renewal Rate', impact: '86% → 74% (−12 pts)', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Comparison board showing NPS rising from +32 to +54 while actual annual renewal rate dropped from 86% to 74%.',
    hints: [
      'Separate stated survey sentiment from observed renewal transactions.',
      'Consider who actually answers in-app surveys versus who signs the check.',
      'Reject any absolute claim that survey scores guarantee retention.',
    ],
  },
  {
    id: 'ba-p28',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Net Dollar Retention (NDR)',
    scenario:
      'A SaaS cohort began the year at $100,000 in Monthly Recurring Revenue (MRR). Over the next 12 months, that same cohort experienced expansion, downgrades, and churn while sales also closed $35,000 in brand-new logos.',
    prompt: 'What is the cohort\'s annual Net Dollar Retention (NDR) as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'mrr_bridge_annual',
          columns: ['MRR Component', 'Amount ($)'],
          rows: [
            ['Starting Existing Cohort MRR', 100000],
            ['Expansion MRR (upsells)', 24000],
            ['Contraction MRR (downgrades)', -6000],
            ['Churned MRR (cancellations)', -10000],
            ['New Logo MRR (brand-new customers)', 35000],
          ],
        },
      ],
    },
    accessibleDescription:
      'MRR bridge showing $100k starting cohort, +$24k expansion, -$6k contraction, -$10k churn, and +$35k new logo MRR.',
    hints: [
      'NDR measures retention strictly within the starting cohort — exclude new logos.',
      'Add expansion to starting MRR, then subtract contraction and churn.',
      'Divide the adjusted cohort MRR by the $100,000 starting MRR.',
    ],
  },
  {
    id: 'ba-p29',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Investigating a Rising Blended CAC',
    scenario:
      'Over two quarters, blended CAC rose from $140 to $215 (+54%). Finance wants an immediate 30% cut across all marketing channels, while Growth believes the spike reflects smarter targeting.',
    prompt: 'Order these four steps from first to last to diagnose the CAC jump before cutting budget.',
    questionType: 'ordering',
    orderingItems: [
      'Reallocate spend toward channels meeting payback and LTV:CAC targets while trimming underperformers',
      'Decompose blended CAC by channel (search, social, referral, outbound) to pinpoint where cost rose',
      'Check whether customer mix shifted toward higher-LTV enterprise accounts that justify higher CAC',
      'Separate auction inflation (CPC/CPM increases) from conversion-rate drops inside the spiking channel',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'CAC Spike Investigation Plan',
      horizonLabel: '48-Hour Sprint',
      items: [
        { label: 'Channel split & CPC audit', window: 'Day 1 AM', priority: 'critical', startPct: 0, spanPct: 30 },
        { label: 'Segment LTV mix check', window: 'Day 1 PM', priority: 'high', startPct: 34, spanPct: 32 },
        { label: 'Budget reallocation memo', window: 'Day 2', priority: 'medium', startPct: 70, spanPct: 28 },
      ],
    },
    accessibleDescription:
      '48-hour investigation timeline covering channel split and CPC audit, segment LTV mix check, and final budget reallocation memo.',
    hints: [
      'Start by breaking the blended average down by individual acquisition channel.',
      'Next isolate whether cost per click rose or conversion rate fell.',
      'Verify segment LTV mix before proposing any budget reallocation.',
    ],
  },
  {
    id: 'ba-p30',
    skillSlug: 'business-analytics',
    conceptSlug: 'customer-metrics',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Blended LTV:CAC Masking Segment Gaps',
    scenario:
      'A productivity app looks "healthy" overall with a blended LTV:CAC of 3.2:1. Breaking it out by segment reveals Starter plans deliver 2.3:1 while Team plans deliver 4.5:1. Marketing budget is flat for next quarter.',
    prompt: 'Which budget decision best maximizes long-term profit?',
    questionType: 'situational_judgment',
    options: [
      'Keep the exact 50/50 split because the blended 3.2:1 average already beats 3:1',
      'Double down on Starter ads because Starter has the lower $90 upfront CAC',
      'Shut down the Team plan because its $500 CAC looks expensive compared to Starter',
      'Shift incremental spend toward the Team segment (4.5:1 LTV:CAC) while testing lower-cost onboarding for Starter',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Segment Economics Comparison',
      groups: [
        { label: 'Starter (CAC $90 / LTV $210)', count: 23, color: '#f59e0b', rateLabel: '2.3 : 1' },
        { label: 'Team (CAC $500 / LTV $2,250)', count: 45, color: '#10b981', rateLabel: '4.5 : 1' },
        { label: 'Blended Average', count: 32, color: '#6366f1', rateLabel: '3.2 : 1' },
      ],
    },
    accessibleDescription:
      'Ratio chart showing Starter segment at 2.3:1 LTV:CAC, Team segment at 4.5:1 LTV:CAC, and blended average at 3.2:1.',
    hints: [
      'A lower absolute CAC does not beat a higher return per dollar invested.',
      'Compare how much lifetime gross profit each extra $1 of marketing buys in each segment.',
      'Blended averages hide major reallocation opportunities between segments.',
    ],
  },

  // ================= TRENDS & FORECASTING (ba-p31 .. ba-p40): 3 easy, 4 medium, 3 hard =================
  {
    id: 'ba-p31',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Three-Month Simple Moving Average',
    scenario:
      'A boutique bakery tracks monthly custom cake orders to smooth seasonal bumps: April had 110 orders, May had 125 orders, and June had 140 orders.',
    prompt: 'What is the 3-month simple moving average ending in June?',
    questionType: 'numerical',
    numericUnit: 'orders',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Monthly Custom Cake Orders',
      xLabel: 'Month',
      yLabel: 'Orders',
      seriesLabel: 'Orders',
      chartKind: 'line',
      points: [
        { label: 'April', value: 110 },
        { label: 'May', value: 125 },
        { label: 'June', value: 140, highlight: true },
      ],
    },
    accessibleDescription:
      'Line chart showing custom cake orders rising from 110 in April to 125 in May and 140 in June.',
    hints: [
      'A simple moving average gives equal weight to every month in the window.',
      'Sum the three monthly order counts: 110 + 125 + 140.',
      'Divide that total by 3.',
    ],
  },
  {
    id: 'ba-p32',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Choosing YoY Over MoM for Holiday Retail',
    scenario:
      'Every December, a gift retailer sells roughly 3× as much as in November. Executives want to judge whether this December\'s marketing strategy actually improved underlying performance.',
    prompt: 'Why is Year-over-Year (YoY) comparison preferred over Month-over-Month (MoM) comparison here?',
    questionType: 'multiple_choice',
    options: [
      'YoY always produces a larger headline growth percentage than MoM',
      'YoY compares December against last December, removing predictable holiday seasonality',
      'MoM cannot be computed when sales exceed last month\'s figure',
      'YoY ignores changes in total customer count and pricing',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Retail Seasonality Pattern ($k)',
      xLabel: 'Month',
      yLabel: 'Sales ($k)',
      seriesLabel: 'Sales ($k)',
      chartKind: 'bar',
      points: [
        { label: 'Nov PY', value: 100 },
        { label: 'Dec PY', value: 300 },
        { label: 'Nov CY', value: 105 },
        { label: 'Dec CY', value: 330, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart comparing November ($100k) to December ($300k) last year with November ($105k) to December ($330k) this year.',
    hints: [
      'Comparing December to November mostly measures the annual holiday spike.',
      'To judge true business momentum, compare like-for-like seasonal periods.',
      'December vs last December isolates the +10% real growth cleanly.',
    ],
  },
  {
    id: 'ba-p33',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Ice Cream Sales and Pool Incidents',
    scenario:
      'A municipal data chart shows ice cream shop sales and swimming-pool incidents rising and falling in lockstep across all 12 months. A blogger posts: "Banning ice cream would cut pool incidents!"',
    prompt: 'Which analytical fallacy is demonstrated in this claim?',
    questionType: 'scenario_mcq',
    options: [
      'Confusing correlation with causation while ignoring a confounding variable (summer weather)',
      'Survivorship bias from removing closed ice cream shops',
      'Data leakage between training and validation datasets',
      'Selection bias from excluding weekday transactions',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Seasonal Co-Movement (Normalized Index)',
      xLabel: 'Season',
      yLabel: 'Index',
      seriesLabel: 'Index',
      chartKind: 'line',
      points: [
        { label: 'Winter', value: 20 },
        { label: 'Spring', value: 55 },
        { label: 'Summer', value: 100, highlight: true },
        { label: 'Autumn', value: 45 },
      ],
    },
    accessibleDescription:
      'Seasonal line chart peaking at 100 in summer and dipping to 20 in winter, illustrating two metrics moved jointly by warm weather.',
    hints: [
      'Ask what single external factor drives both ice cream consumption and swimming frequency.',
      'Two metrics moving together in time does not prove one causes the other.',
      'Identify the classic fallacy involving a hidden confounding variable.',
    ],
  },
  {
    id: 'ba-p34',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Weighted Moving Average Forecast',
    scenario:
      'A warehouse team forecasts Month 4 demand using a 3-month weighted moving average that places more weight on recent activity: 0.5 on Month 3, 0.3 on Month 2, and 0.2 on Month 1.',
    prompt: 'Using the recent demand table, what is the forecasted unit demand for Month 4?',
    questionType: 'numerical',
    numericUnit: 'units',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Recent Monthly Demand',
      xLabel: 'Month',
      yLabel: 'Units',
      seriesLabel: 'Units',
      chartKind: 'bar',
      points: [
        { label: 'M1 (wt 0.2)', value: 120 },
        { label: 'M2 (wt 0.3)', value: 160 },
        { label: 'M3 (wt 0.5)', value: 200, highlight: true },
      ],
    },
    accessibleDescription:
      'Demand bars showing Month 1 = 120 units (weight 0.2), Month 2 = 160 units (weight 0.3), and Month 3 = 200 units (weight 0.5).',
    hints: [
      'Multiply each month\'s actual units by its assigned weight.',
      'Confirm the weights sum to 1.0 (0.5 + 0.3 + 0.2 = 1.0).',
      'Add the three weighted contributions together.',
    ],
  },
  {
    id: 'ba-p35',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'A/B Test Relative Conversion Lift',
    scenario:
      'In a checkout experiment with 10,000 users per variant, Control converted 400 users (4.0%) and Variant B converted 500 users (5.0%).',
    prompt: 'What is Variant B\'s relative conversion lift over Control as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'ab_test_summary',
          columns: ['Variant', 'Users', 'Conversions', 'Conv Rate'],
          rows: [
            ['Control', 10000, 400, '4.0%'],
            ['Variant B', 10000, 500, '5.0%'],
          ],
        },
      ],
      note: 'Relative lift compares the increase against the Control baseline rate.',
    },
    accessibleDescription:
      'A/B test table comparing Control (400 / 10,000 = 4.0%) against Variant B (500 / 10,000 = 5.0%).',
    hints: [
      'Absolute difference is 1.0 percentage point — relative lift asks how big that jump is versus Control.',
      'Compute (Variant Rate − Control Rate) ÷ Control Rate.',
      'Convert 0.25 into a percentage.',
    ],
  },
  {
    id: 'ba-p36',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Prematurely Stopping an Email A/B Test',
    scenario:
      'A marketer peeked at an email subject-line test just 18 hours after launch (150 recipients per arm). Variant B showed a 12% click rate vs 8% for Control, with a p-value of 0.24, and asked to ship Variant B immediately.',
    prompt: 'Select ALL valid statistical risks that make shipping Variant B premature.',
    questionType: 'multi_select',
    options: [
      'Small sample size produces low statistical power and wide uncertainty',
      'Peeking early and stopping on a favorable spike inflates false-positive error rates',
      'Running less than a full weekly cycle risks time-of-day and weekday skew',
      'A p-value of 0.24 proves Variant B is 76% guaranteed to outperform Control',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Email Test Readiness Gate',
      deadlineLabel: 'Review before ship',
      tradeOffs: [
        { label: 'Elapsed Runtime', impact: '18 hours (target: 7–14 days)', risk: 'high' },
        { label: 'Sample Size', impact: '150 / arm (underpowered)', risk: 'high' },
        { label: 'p-value', impact: '0.24 (not significant at α = 0.05)', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Test readiness board flagging three high risks: only 18 hours elapsed, 150 users per arm, and p = 0.24 (above 0.05).',
    hints: [
      'A p-value does NOT state the probability that a variant is the true winner.',
      'Check sample size, early stopping behavior, and weekly cycle coverage.',
      'Three options identify legitimate experimentation pitfalls.',
    ],
  },
  {
    id: 'ba-p37',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'The Always-Rising Cumulative Chart',
    scenario:
      'A pitch deck displays a smooth upward-sloping line of "Cumulative Total Signups" labeled "Unstoppable Growth." However, inspecting the monthly table shows new signups fell from 1,200 to 1,050 to 920 to 810 over the last four months.',
    prompt: 'Why is the cumulative chart misleading for forecasting momentum?',
    questionType: 'scenario_mcq',
    options: [
      'Cumulative totals are illegal to plot in SaaS board presentations',
      'Monthly bars should never be shown on charts with fewer than 50 months',
      'A cumulative line keeps climbing as long as new signups are above zero, disguising a decelerating acquisition rate',
      'Falling monthly signups automatically indicate negative total revenue',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Monthly New Signups (Actual Velocity)',
      xLabel: 'Month',
      yLabel: 'New Signups',
      seriesLabel: 'New Signups',
      chartKind: 'bar',
      points: [
        { label: 'M1', value: 1200 },
        { label: 'M2', value: 1050 },
        { label: 'M3', value: 920 },
        { label: 'M4', value: 810, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart revealing monthly new signups declining each month from 1,200 in M1 to 1,050 in M2, 920 in M3, and 810 in M4.',
    hints: [
      'Even adding 10 new users pushes a cumulative total higher than last month.',
      'Investors care about the rate of change (monthly velocity), not just past accumulation.',
      'Contrast the steadily dropping monthly bars against an upward cumulative curve.',
    ],
  },
  {
    id: 'ba-p38',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Measuring Forecast Accuracy (MAPE)',
    scenario:
      'An inventory planner compares actual monthly unit sales against her model\'s forecasts over Q1 to compute Mean Absolute Percentage Error (MAPE).',
    prompt: 'What is the MAPE across the three months as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'q1_forecast_accuracy',
          columns: ['Month', 'Actual Units', 'Forecast Units'],
          rows: [
            ['January', 100, 110],
            ['February', 200, 180],
            ['March', 100, 75],
          ],
        },
      ],
      note: 'MAPE averages |Actual − Forecast| ÷ Actual across all periods.',
    },
    accessibleDescription:
      'Forecast accuracy table: January actual 100 vs forecast 110; February actual 200 vs forecast 180; March actual 100 vs forecast 75.',
    hints: [
      'Compute the absolute percentage error |Actual − Forecast| ÷ Actual for each month individually.',
      'Remember to take the absolute value so over- and under-forecasts do not cancel out.',
      'Average the three monthly percentage errors equally.',
    ],
  },
  {
    id: 'ba-p39',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Franchise Site-Selection Blind Spot',
    scenario:
      'A café franchise analyzed its 40 longest-operating stores (open 5+ years) and noticed 80% occupy expensive corner storefronts. Management concluded "large corner leases guarantee $1M+ sales." However, 18 other large corner stores had shut down within their first 2 years and were omitted from the dataset.',
    prompt: 'What bias invalidates this forecast, and how should analysts fix it?',
    questionType: 'situational_judgment',
    options: [
      'Anchoring bias — fix it by dropping all stores opened after 2020',
      'Confirmation bias — run the same model only on stores exceeding $2M revenue',
      'No bias exists because 40 surviving stores is larger than 18 closed stores',
      'Survivorship bias — include all closed and failed locations so success rates and rent risks reflect the full historical population',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'store_location_history',
          columns: ['Dataset Status', 'Large Corner Leases', 'Avg Outcome'],
          rows: [
            ['Included (Open 5+ yrs)', 32, 'Profitable survivors'],
            ['Excluded (Closed < 2 yrs)', 18, 'Failed / high fixed rent'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Table showing 32 profitable large corner stores included in the study while 18 failed large corner stores that closed under 2 years were excluded.',
    hints: [
      'Look at which group of stores disappeared from the analysis sample.',
      'Studying only winners inflates apparent success odds dramatically.',
      'Reliable site-selection models must include every store opened, whether thriving or closed.',
    ],
  },
  {
    id: 'ba-p40',
    skillSlug: 'business-analytics',
    conceptSlug: 'trends-forecasting',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Designing a Trustworthy Pricing Experiment',
    scenario:
      'Before rolling out a new annual pricing layout across all regions, your growth team wants to run a clean, defensible A/B test.',
    prompt: 'Order these four experimentation steps from first to last.',
    questionType: 'ordering',
    orderingItems: [
      'Wait for the full scheduled runtime to complete, evaluate significance and business impact, then decide',
      'Calculate required sample size and lock a fixed test duration spanning full weekly cycles',
      'Define the primary metric, guardrail metrics (e.g., refund rate), and minimum detectable effect (MDE)',
      'Randomly assign users to control and variant while checking for sample ratio mismatch (SRM)',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'A/B Experiment Lifecycle',
      horizonLabel: '4-Phase Plan',
      items: [
        { label: 'Design & sizing', window: 'Pre-launch', priority: 'critical', startPct: 0, spanPct: 24 },
        { label: 'Randomization & QA', window: 'Day 1', priority: 'high', startPct: 27, spanPct: 18 },
        { label: 'Fixed test window', window: 'Weeks 1–2', priority: 'medium', startPct: 48, spanPct: 32 },
        { label: 'Readout & decision', window: 'Post-test', priority: 'low', startPct: 83, spanPct: 16 },
      ],
    },
    accessibleDescription:
      'Four-phase experiment timeline: design and sizing, randomization and QA, fixed two-week test window, and final readout and decision.',
    hints: [
      'You cannot calculate sample size until you define your target metric and minimum detectable effect.',
      'Lock the duration before assigning users and checking split balance.',
      'Never read out the winner before the fixed runtime finishes.',
    ],
  },

  // ================= BUSINESS DECISIONS (ba-p41 .. ba-p50): 3 easy, 4 medium, 3 hard =================
  {
    id: 'ba-p41',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Marketing Campaign Net ROI',
    scenario:
      'Springboard EdTech spent $8,000 on a targeted webinar campaign. The campaign generated $20,000 in net incremental gross profit (after deducting direct delivery costs).',
    prompt: 'What was the campaign\'s Return on Investment (ROI) as a percentage?',
    questionType: 'numerical',
    numericUnit: '%',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Incremental Gross Profit',
      totalValue: 20000,
      unit: '$',
      segments: [
        { label: 'Campaign Cost Recovered', amountLabel: '$8,000', value: 8000, percent: 40, color: '#6366f1' },
        { label: 'Net Gain Above Cost', amountLabel: '?', color: '#10b981', isUnknown: true },
      ],
    },
    accessibleDescription:
      'Budget visual dividing $20,000 incremental gross profit into $8,000 campaign cost recovered and an unknown net gain above cost.',
    hints: [
      'ROI compares net gain (Profit − Cost) against the original Cost.',
      'Subtract $8,000 from $20,000 first.',
      'Divide that $12,000 net gain by the $8,000 investment and convert to a percentage.',
    ],
  },
  {
    id: 'ba-p42',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cash-Constrained Initiative Choice',
    scenario:
      'A bootstrapped studio has $20,000 left in Q4 budget and only 5 months of cash runway. Option A promises $12,000 profit with high confidence and 2-month payback. Option B promises $15,000 profit with uncertain demand and 14-month payback.',
    prompt: 'Which rationale best justifies choosing Option A?',
    questionType: 'multiple_choice',
    options: [
      'Faster payback (2 months vs 14 months) and lower risk protect cash liquidity within a short runway',
      'Option A always has a higher lifetime profit dollar ceiling than Option B',
      'Higher confidence projects never require tracking actual results after launch',
      'A 14-month payback is mathematically impossible for software businesses',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Q4 Capital Allocation ($20k Remaining)',
      deadlineLabel: '5 months runway',
      tradeOffs: [
        { label: 'Option A: $12k expected profit', impact: '2-mo payback · High confidence', risk: 'low' },
        { label: 'Option B: $15k expected profit', impact: '14-mo payback · Uncertain demand', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Decision card comparing Option A ($12k profit, 2-month payback, low risk) against Option B ($15k profit, 14-month payback, high risk) under a 5-month runway.',
    hints: [
      'Look at the relationship between cash runway (5 months) and Option B\'s payback period (14 months).',
      'Expected dollar profit must be weighed alongside risk and timing of cash recovery.',
      'A slightly higher long-term payoff cannot help if the company runs out of cash first.',
    ],
  },
  {
    id: 'ba-p43',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'easy',
    isInitial: false,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Bestseller Stockout Revenue Impact',
    scenario:
      'A top-selling wireless charger averages 15 units sold per day at $40 each. A customs delay causes a 4-day stockout with no backorders allowed, sending shoppers to competitors.',
    prompt: 'How much gross revenue (in dollars) was lost during the 4-day stockout?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'stockout_parameters',
          columns: ['Parameter', 'Value'],
          rows: [
            ['Average Daily Demand', '15 units/day'],
            ['Unit Selling Price', '$40'],
            ['Stockout Duration', '4 days'],
            ['Backorders Allowed', 'No'],
          ],
        },
      ],
    },
    accessibleDescription:
      'Parameters table showing 15 units/day demand, $40 selling price, 4-day stockout duration, and no backorders.',
    hints: [
      'First compute total missed units: 15 units/day × 4 days.',
      'Multiply missed units by the $40 selling price.',
      'Double-check whether you calculated gross revenue (not profit margin).',
    ],
  },
  {
    id: 'ba-p44',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Maximizing Net Benefit Under a Fixed Budget',
    scenario:
      'Your operations team has a hard $50,000 capital budget and four independent improvement projects. Each project must be funded completely or skipped (no partial funding).',
    prompt: 'What is the maximum total net benefit (in dollars) achievable without exceeding $50,000?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'candidate_projects',
          columns: ['Project', 'Cost ($)', 'Net Benefit ($)'],
          rows: [
            ['P1: Checkout Speed', 20000, 44000],
            ['P2: Automated Returns', 30000, 54000],
            ['P3: Search Relevance', 25000, 45000],
            ['P4: SMS Reminders', 15000, 36000],
          ],
        },
      ],
      note: 'Budget cap = $50,000. Check feasible pairs instead of only ranking ratios.',
    },
    accessibleDescription:
      'Project table: P1 ($20k cost, $44k benefit), P2 ($30k cost, $54k benefit), P3 ($25k cost, $45k benefit), P4 ($15k cost, $36k benefit), under a $50k budget.',
    hints: [
      'Watch out for the greedy trap: picking P4 first ($15k) leaves unused cash that cannot fit P2 or P3 optimally with P1.',
      'List every combination whose total cost is $50,000 or less.',
      'Compare P1 + P2 ($50k cost) against P2 + P4 ($45k cost) and P1 + P4 ($35k cost).',
    ],
  },
  {
    id: 'ba-p45',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Evaluating a +20% Price Increase',
    scenario:
      'An annual software license currently sells at $100 with a $40 variable support cost, moving 1,000 licenses per year. Raising the price to $120 (+20%) is projected to lower sales by 10% (to 900 licenses).',
    prompt: 'Which summary accurately describes the financial impact of the price increase?',
    questionType: 'scenario_mcq',
    options: [
      'Revenue rises +20% and gross profit drops −10%',
      'Revenue rises +8% ($100k → $108k), and gross profit rises +20% ($60k → $72k)',
      'Revenue stays flat at $100k while gross profit drops to $54k',
      'Both revenue and gross profit decline because losing 100 customers hurts margin',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Before vs After Price Move',
      groups: [
        { label: 'Old Price ($100) × 1,000', count: 100, color: '#6366f1', rateLabel: '$40 var cost' },
        { label: 'New Price ($120) × 900', count: 108, color: '#10b981', rateLabel: '$40 var cost' },
      ],
    },
    accessibleDescription:
      'Comparison card showing old pricing (1,000 units at $100 with $40 variable cost) versus new pricing (900 units at $120 with $40 variable cost).',
    hints: [
      'Compute revenue for both plans: 1,000 × $100 vs 900 × $120.',
      'Compute gross profit per unit separately: ($100 − $40) = $60 vs ($120 − $40) = $80.',
      'Multiply each per-unit margin by its corresponding unit count.',
    ],
  },
  {
    id: 'ba-p46',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Approving a Sitewide Holiday Discount',
    scenario:
      'Merchandising wants executive sign-off for a 15% sitewide Black Friday discount, presenting only a forecast of "+35% headline revenue" for the weekend.',
    prompt: 'Select ALL additional metrics executives should evaluate before approving the discount.',
    questionType: 'multi_select',
    options: [
      'Incremental unit volume required just to match baseline gross profit',
      'Pull-forward / cannibalization of full-price purchases customers would have made in December',
      'Inventory limits and warehouse overtime costs needed to ship the surge',
      'Number of social-media followers the brand gained two years ago',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Black Friday 15% Promo Checklist',
      deadlineLabel: 'Approval deadline: Oct 15',
      tradeOffs: [
        { label: 'Forecasted Revenue', impact: '+35% top-line lift', risk: 'low' },
        { label: 'Margin & Pull-Forward', impact: 'Unmodeled so far', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Executive approval board noting +35% forecasted revenue lift alongside high risk from unmodeled margin and demand pull-forward.',
    hints: [
      'Top-line revenue ignores margin erosion, future demand shifts, and fulfillment strain.',
      'Check which options affect real incremental profit for this promotional weekend.',
      'Exclude historical vanity metrics unrelated to holiday economics.',
    ],
  },
  {
    id: 'ba-p47',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'medium',
    isInitial: false,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Evaluating Warehouse Automation CapEx',
    scenario:
      'Operations proposes spending $1.2M to automate order picking across its main fulfillment center.',
    prompt: 'Order these four decision steps from first to last for a disciplined investment review.',
    questionType: 'ordering',
    orderingItems: [
      'Approve a phased pilot with explicit go/no-go ROI gates before authorizing full-center rollout',
      'Quantify the current baseline: picking error rate, labor cost per order, and peak throughput limits',
      'Run sensitivity analysis testing downside order volume and implementation cost-overrun cases',
      'Model incremental cash flows including upfront capex, maintenance fees, and realistic ramp-up delay',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Capital Investment Gate Process',
      horizonLabel: '4 Review Stages',
      items: [
        { label: 'Baseline audit', window: 'Week 1', priority: 'critical', startPct: 0, spanPct: 22 },
        { label: 'Cash-flow model', window: 'Week 2', priority: 'high', startPct: 25, spanPct: 24 },
        { label: 'Sensitivity stress test', window: 'Week 3', priority: 'medium', startPct: 52, spanPct: 22 },
        { label: 'Phased pilot gate', window: 'Month 2+', priority: 'low', startPct: 77, spanPct: 22 },
      ],
    },
    accessibleDescription:
      'Four-stage capital review timeline progressing from baseline audit to cash-flow modeling, sensitivity stress testing, and a phased pilot gate.',
    hints: [
      'Always establish the real current baseline before projecting savings.',
      'Build the base-case financial model before stress-testing downside scenarios.',
      'De-risk large capex by gating rollout behind a smaller measurable pilot.',
    ],
  },
  {
    id: 'ba-p48',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Marginal Budget Reallocation',
    scenario:
      'Marketing currently spends $20,000 total across Paid Search and Display Ads. Analytics estimates the next $1,000 shifts profit differently depending on channel saturation.',
    prompt: 'If leadership shifts $5,000 from Display Ads into Paid Search, what is the expected net change in total profit (in dollars)?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'marginal_channel_returns',
          columns: ['Channel', 'Current Spend ($)', 'Marginal Profit per $1k Shifted'],
          rows: [
            ['Display Ads', 10000, '$1,200 profit per $1k'],
            ['Paid Search', 10000, '$2,600 profit per $1k'],
          ],
        },
      ],
      note: 'Assume marginal returns stay constant over this $5,000 reallocation.',
    },
    accessibleDescription:
      'Table showing Display Ads ($10k spend, $1,200 marginal profit per $1k) and Paid Search ($10k spend, $2,600 marginal profit per $1k).',
    hints: [
      'Calculate profit lost from removing $5,000 (five $1k blocks) from Display Ads.',
      'Calculate profit gained from adding $5,000 (five $1k blocks) to Paid Search.',
      'Subtract the lost profit from the gained profit.',
    ],
  },
  {
    id: 'ba-p49',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Build vs Buy After $400k Already Spent',
    scenario:
      'A company has already spent $400,000 building an internal analytics platform. It is six months late and needs another $250,000 to finish (for an estimated $180,000 in future business value). A vendor offers an equivalent live tool today for $90,000 all-in.',
    prompt: 'Which decision avoids the sunk-cost fallacy and creates the best financial outcome?',
    questionType: 'situational_judgment',
    options: [
      'Spend the extra $250,000 to finish the internal build so the earlier $400,000 is not "wasted"',
      'Refuse both options until the internal team recovers the original $400,000',
      'Adopt the $90,000 vendor tool today — the $400,000 is sunk, and choosing $90k over $250k saves $160,000 in future cash',
      'Pay $90,000 for the vendor tool AND continue spending $250,000 internally just in case',
    ],
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Forward-Looking Cash Outflow Comparison',
      groups: [
        { label: 'Sunk Spend (Irrecoverable)', count: 400, color: '#94a3b8', rateLabel: '$400k past' },
        { label: 'Finish Internal Build', count: 250, color: '#ef4444', rateLabel: '$250k future' },
        { label: 'Buy Vendor Tool', count: 90, color: '#10b981', rateLabel: '$90k future' },
      ],
    },
    accessibleDescription:
      'Comparison separating $400k sunk past spend from future cash choices: $250k to finish internal build versus $90k for equivalent vendor tool.',
    hints: [
      'Money already spent cannot be recovered regardless of what choice you make today.',
      'Compare only incremental future outflows required to reach the same capability.',
      'Check the difference between $250,000 and $90,000.',
    ],
  },
  {
    id: 'ba-p50',
    skillSlug: 'business-analytics',
    conceptSlug: 'business-decisions',
    difficulty: 'hard',
    isInitial: false,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Expected Profit Under Demand Uncertainty',
    scenario:
      'A merchandiser is deciding whether to order 100 or 150 limited-edition jackets for a one-day festival. Each jacket costs $20 and sells for $50; unsold jackets have zero salvage value afterward. Analysts estimate a 50% chance demand is 100 units and a 50% chance demand is 150 units.',
    prompt: 'What is the expected profit (in dollars) of ordering 150 jackets?',
    questionType: 'numerical',
    numericUnit: '$',
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'festival_demand_scenarios',
          columns: ['Demand Scenario', 'Probability', 'Units Ordered', 'Unit Cost / Price'],
          rows: [
            ['Low Demand (100 units)', '50%', 150, '$20 cost / $50 price'],
            ['High Demand (150 units)', '50%', 150, '$20 cost / $50 price'],
          ],
        },
      ],
      note: 'Unsold jackets have $0 salvage value after the festival.',
    },
    accessibleDescription:
      'Decision table for ordering 150 jackets ($20 cost, $50 price, $0 salvage): 50% probability of 100 demand and 50% probability of 150 demand.',
    hints: [
      'Remember you pay $20 × 150 = $3,000 upfront in both demand scenarios.',
      'Compute net profit in the Low Demand scenario (100 sold) and High Demand scenario (150 sold) separately.',
      'Take the probability-weighted average (50% each) of both scenario profits.',
    ],
  },
];
