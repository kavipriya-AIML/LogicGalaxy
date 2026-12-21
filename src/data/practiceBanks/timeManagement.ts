import type { PublicQuestion } from '../../types';

/**
 * 50 scenario-based practice questions for Time Management (tm-p01 .. tm-p50).
 * Separate from the 8 diagnostic questions in multiSkillQuestions.ts.
 * Contains NO answer keys or rubric keywords.
 */
export const TIME_MANAGEMENT_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= PRIORITIZATION (tm-p01 .. tm-p05: E, E, M, M, H) =================
  {
    id: 'tm-p01',
    skillSlug: 'time-management',
    conceptSlug: 'prioritization',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Veterinary Clinic Monday Triage',
    scenario:
      'You are the lead technician opening a small neighborhood veterinary clinic at 8:00 AM. Four tasks appear on the desk: an urgent walk-in dog showing swelling from a possible bee sting needs immediate intake prep, the 1:00 PM dental surgery suite needs its sterilization check by 11:30 AM, next month’s vaccine reminder postcards need addressing, and waiting-room pet-care brochures need restocking.',
    prompt: 'Order these four tasks from FIRST (top) to LAST (bottom) based on urgency and patient impact.',
    questionType: 'ordering',
    orderingItems: [
      'Restock waiting-room pet-care brochures',
      'Address next month’s vaccine reminder postcards',
      'Complete sterilization check for the 1:00 PM dental surgery suite',
      'Prepare intake room for the urgent walk-in dog with swelling',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Monday 8:00 AM Clinic Task Queue',
      items: [
        'Restock waiting-room pet-care brochures',
        'Address next month’s vaccine reminder postcards',
        'Complete sterilization check for the 1:00 PM dental surgery suite',
        'Prepare intake room for the urgent walk-in dog with swelling',
      ],
      constraints: [
        'Acute patient safety issues cannot wait for routine admin.',
        'The 1:00 PM dental surgery requires the room cleared by 11:30 AM.',
        'Monthly vaccine cards are mailed next week; brochures have no deadline.',
      ],
    },
    accessibleDescription:
      'Ordering board listing four Monday morning veterinary clinic tasks: restocking brochures, addressing next month vaccine cards, checking the 1:00 PM surgery suite, and prepping intake for an urgent walk-in dog.',
    hints: [
      'Start with the task that protects immediate health and safety.',
      'Next handle the item with a hard same-day operational cutoff.',
      'Outreach for next month comes before purely cosmetic brochure restocking.',
    ],
  },
  {
    id: 'tm-p02',
    skillSlug: 'time-management',
    conceptSlug: 'prioritization',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Bakery Wholesale Pickup Crunch',
    scenario:
      'It is 6:15 AM at an artisan bakery. The wholesale courier arrives at 6:35 AM for 40 sourdough loaves that still need bagging and invoicing, while two assistant bakers ask about next season’s pastry flavors, a flour delivery ticket awaits filing, and someone wants to film a short social clip.',
    prompt: 'Which action deserves your immediate focus right now?',
    questionType: 'scenario_mcq',
    options: [
      'Bag and invoice the 40 wholesale sourdough loaves before the 6:35 AM courier arrives',
      'Sit down for 15 minutes to sketch autumn pastry flavor ideas with the team',
      'Record a quick morning reel showcasing the cooling racks while loaves are warm',
      'File last Tuesday’s flour delivery receipt into the monthly binder',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: '6:15 AM Bakery Floor Snapshot',
      deadlineLabel: 'Courier Arrival: 6:35 AM',
      members: [
        { name: 'You', role: 'Shift Lead', workloadPct: 90, task: 'Wholesale order dispatch (40 loaves)', status: 'blocked', dependsOn: 'Bagging & invoice' },
        { name: 'Nadia', role: 'Baker', workloadPct: 60, task: 'Mixing afternoon focaccia', status: 'on-track' },
        { name: 'Ben', role: 'Helper', workloadPct: 45, task: 'Asking about autumn menu', status: 'available' },
      ],
    },
    accessibleDescription:
      'Bakery floor board at 6:15 AM showing wholesale dispatch blocked on bagging and invoicing before the 6:35 AM courier, Nadia mixing afternoon dough, and Ben available.',
    hints: [
      'Look at the hard external cutoff shown on the board.',
      'Seasonal brainstorming and filing can happen safely after the van leaves.',
      'Protecting a committed customer delivery takes top priority.',
    ],
  },
  {
    id: 'tm-p03',
    skillSlug: 'time-management',
    conceptSlug: 'prioritization',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Nonprofit Fundraiser High-Impact Channels',
    scenario:
      'Your community food bank has only 6 volunteer hours left this week to boost a winter fundraiser. You reviewed historical estimates comparing hours required against expected donations across four outreach options.',
    prompt: 'Select ALL choices that deliver strong donation return per hour invested.',
    questionType: 'multi_select',
    options: [
      'Call 15 repeat major donors using a tailored thank-you script (2 hrs, est. $2,400)',
      'Send a segmented email update to past monthly supporters (1 hr, est. $1,100)',
      'Manually redesign the website footer icons before tonight’s push (3 hrs, est. $50)',
      'Follow up on 4 warm local business matching pledges (2 hrs, est. $1,800)',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Estimated Donation Return by Outreach Effort',
      xLabel: 'Channel',
      yLabel: 'Expected USD',
      seriesLabel: 'Expected Donations ($)',
      points: [
        { label: 'Repeat Donors (2h)', value: 2400 },
        { label: 'Email Update (1h)', value: 1100 },
        { label: 'Footer Icons (3h)', value: 50 },
        { label: 'Biz Matches (2h)', value: 1800 },
      ],
      table: {
        headers: ['Channel', 'Hours', 'Expected $', '$/Hour'],
        rows: [
          ['Repeat Donors', 2, 2400, 1200],
          ['Email Update', 1, 1100, 1100],
          ['Footer Icons', 3, 50, 17],
          ['Biz Matches', 2, 1800, 900],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table comparing four fundraiser channels: repeat donors 2 hours for 2400 dollars, email update 1 hour for 1100 dollars, footer icons 3 hours for 50 dollars, and business matches 2 hours for 1800 dollars.',
    hints: [
      'Compare dollars expected per hour spent across all four rows.',
      'Check which three channels fit cleanly inside your 6-hour budget (2 + 1 + 2 = 5 hrs).',
      'Low-visibility polish with almost no impact belongs outside a tight crunch.',
    ],
  },
  {
    id: 'tm-p04',
    skillSlug: 'time-management',
    conceptSlug: 'prioritization',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Urgent Executive Chart vs. Outage Review',
    scenario:
      'A senior director drops into your chat asking for a styled summary slide on next quarter’s office seating ideas "if you have a moment." Meanwhile, you are finalizing root-cause notes for a checkout outage post-mortem starting in 40 minutes.',
    prompt: 'What is the most effective way to handle the director’s message?',
    questionType: 'situational_judgment',
    options: [
      'Drop the outage notes immediately and build a polished seating slide so leadership notices your responsiveness',
      'Ignore the director’s message completely until next week so you never appear distracted',
      'Reply briefly that you are wrapping the 40-minute outage review notes and offer to deliver the seating slide by 4:00 PM today—asking them to confirm if it is more urgent than the outage',
      'Try to edit the seating slide and the outage notes at the exact same time in split windows',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Competing Request Trade-Offs',
      deadlineLabel: 'Outage Review in 40 Min',
      tradeOffs: [
        { label: 'Checkout Outage Notes', impact: 'Blocks incident review with engineering & support leads', risk: 'high' },
        { label: 'Q3 Seating Ideas Slide', impact: 'Informational brainstorm requested without firm deadline', risk: 'low' },
      ],
    },
    accessibleDescription:
      'Trade-off board comparing high-risk checkout outage notes due in 40 minutes against a low-risk Q3 seating ideas slide with no firm deadline.',
    hints: [
      'Good prioritization communicates trade-offs politely instead of silently saying yes or no.',
      'Naming your current commitment plus a concrete delivery time respects both stakeholders.',
      'Inviting confirmation lets the director re-rank only if there is hidden urgency.',
    ],
  },
  {
    id: 'tm-p05',
    skillSlug: 'time-management',
    conceptSlug: 'prioritization',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'City Library Grant Final Four Hours',
    scenario:
      'You have exactly 4 hours before a municipal library technology grant locks. Four sections remain: Community Impact Metrics (45% of score, rough bullet draft only), Budget Justification (30% of score, half written with mismatched totals), Staff Training Plan (15% of score, complete draft needing light proofread), and Cover Page & Formatting (10% of score, template already filled).',
    prompt: 'Explain how you would allocate all 4 hours across the four sections and justify the trade-off using score weight and current readiness.',
    questionType: 'short_written',
    rubricCriteria: [
      'Allocates the largest time block to high-weight rough Community Impact section',
      'Gives substantial targeted time to Budget Justification to fix mismatched totals',
      'Protects minimal sanity-check time for Training Plan and Cover Page while summing to 4 hours',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Grant Section Weights vs. Current Readiness',
      xLabel: 'Section',
      yLabel: 'Score Weight (%)',
      seriesLabel: 'Weight (%)',
      points: [
        { label: 'Impact (rough)', value: 45 },
        { label: 'Budget (mismatch)', value: 30 },
        { label: 'Training (draft)', value: 15 },
        { label: 'Cover (ready)', value: 10 },
      ],
      table: {
        headers: ['Section', 'Weight', 'Current State'],
        rows: [
          ['Community Impact Metrics', '45%', 'Rough bullet draft'],
          ['Budget Justification', '30%', 'Half done, totals mismatch'],
          ['Staff Training Plan', '15%', 'Complete draft, unproofed'],
          ['Cover Page & Formatting', '10%', 'Template already filled'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table showing grant section score weights and status: Community Impact 45% rough draft, Budget 30% mismatched totals, Training 15% complete draft, Cover 10% template filled.',
    hints: [
      'Weight alone is not enough—combine each section’s rubric weight with how unfinished it is.',
      'Fixing mismatched budget totals protects credibility as well as 30% of the score.',
      'Verify that your planned minutes or hours add up strictly to 4 hours (240 minutes).',
    ],
  },

  // ================= ESTIMATION (tm-p06 .. tm-p10: E, E, M, M, H) =================
  {
    id: 'tm-p06',
    skillSlug: 'time-management',
    conceptSlug: 'estimation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Wedding Florist Prep Time Calibration',
    scenario:
      'A florist is quoting labor hours for a 12-centerpiece wedding setup. Her "best-day" guess is 3 hours, so she checks actual hours logged across her last four comparable weddings.',
    prompt: 'Based on her historical actuals, which estimate is most realistic for scheduling the prep crew?',
    questionType: 'scenario_mcq',
    options: [
      '3.0 hours because she wants to push the team to match her best guess',
      '4.5 hours to reflect the typical pace shown in her past four weddings',
      '1.5 hours by assuming fewer stems will be delivered',
      '10.0 hours so she never has to track actual labor again',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Actual Prep Hours — Last 4 Comparable Weddings',
      xLabel: 'Event',
      yLabel: 'Hours',
      seriesLabel: 'Actual Hours',
      points: [
        { label: 'Event A', value: 4.0 },
        { label: 'Event B', value: 4.5 },
        { label: 'Event C', value: 5.0 },
        { label: 'Event D', value: 4.5 },
      ],
    },
    accessibleDescription:
      'Bar chart of actual prep hours across four past weddings: Event A took 4.0 hours, Event B 4.5 hours, Event C 5.0 hours, and Event D 4.5 hours.',
    hints: [
      'Compare her optimistic 3-hour guess against every single past event.',
      'Look at the central value (median/average) across 4.0, 4.5, 5.0, and 4.5.',
      'Calibrating from actual history beats wishful thinking or extreme padding.',
    ],
  },
  {
    id: 'tm-p07',
    skillSlug: 'time-management',
    conceptSlug: 'estimation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cafe Catering Morning Prep Pool',
    scenario:
      'A neighborhood cafe has an 8-hour (480-minute) catering prep window before pickup. Baking pastries takes 180 minutes, assembling sandwich platters takes 120 minutes, and plating plus allergen labeling takes 90 minutes.',
    prompt: 'How many minutes remain for final quality checks and packing?',
    questionType: 'numerical',
    numericUnit: 'minutes',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Total Catering Prep Window',
      totalValue: 480,
      unit: 'minutes',
      segments: [
        { label: 'Pastry Baking', amountLabel: '180 min', value: 180, color: '#f59e0b' },
        { label: 'Sandwich Platters', amountLabel: '120 min', value: 120, color: '#22d3ee' },
        { label: 'Plating & Labels', amountLabel: '90 min', value: 90, color: '#a855f7' },
        { label: 'Checks & Packing', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
      note: 'Subtract all committed prep blocks from the 480-minute total.',
    },
    accessibleDescription:
      'Time budget bar of 480 minutes allocated into 180 minutes pastry baking, 120 minutes sandwiches, 90 minutes plating and labels, and unknown checks and packing.',
    hints: [
      'Add the three known blocks: 180 + 120 + 90.',
      'That gives 390 minutes already committed.',
      'Subtract 390 from 480 minutes.',
    ],
  },
  {
    id: 'tm-p08',
    skillSlug: 'time-management',
    conceptSlug: 'estimation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Translator Historical Overrun Adjustment',
    scenario:
      'A freelance medical translator logs both initial estimates and actual completion hours for her last four assignments. Her next client brief looks similar and carries an initial raw estimate of 8 hours.',
    prompt: 'Applying her overall historical overrun percentage, how many hours should she quote for the 8-hour project?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Past Estimated vs. Actual Translation Hours',
      xLabel: 'Project',
      yLabel: 'Hours',
      seriesLabel: 'Actual Hours',
      points: [
        { label: 'Doc 1 (est 4h)', value: 5 },
        { label: 'Doc 2 (est 6h)', value: 8 },
        { label: 'Doc 3 (est 10h)', value: 12 },
        { label: 'Doc 4 (est 4h)', value: 5 },
      ],
      table: {
        headers: ['Project', 'Estimated (h)', 'Actual (h)'],
        rows: [
          ['Doc 1', 4, 5],
          ['Doc 2', 6, 8],
          ['Doc 3', 10, 12],
          ['Doc 4', 4, 5],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table of four past translations: Doc 1 est 4h actual 5h, Doc 2 est 6h actual 8h, Doc 3 est 10h actual 12h, Doc 4 est 4h actual 5h.',
    hints: [
      'Sum all four estimated hours (4 + 6 + 10 + 4) and all four actual hours (5 + 8 + 12 + 5).',
      'Compute the overrun fraction: (30 − 24) ÷ 24 = 0.25 (25%).',
      'Increase the new 8-hour raw estimate by 25%.',
    ],
  },
  {
    id: 'tm-p09',
    skillSlug: 'time-management',
    conceptSlug: 'estimation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Podcast Remote Episode Planning Overruns',
    scenario:
      'A student podcast team keeps estimating 2 hours per episode, yet every episode stretches past 5 hours because guest mic checks fail, transcripts arrive messy, and intro pickups need re-recording.',
    prompt: 'Select ALL estimation practices that would make their future episode plans accurate.',
    questionType: 'multi_select',
    options: [
      'Break each episode into separate timed buckets: prep, tech check, recording, editing, and show notes',
      'Record actual minutes spent per stage on the next three episodes to calibrate future plans',
      'Keep writing "2 hours" on the board and tell editors to rush past audio noise checks',
      'Add a measured contingency allowance for remote guest audio issues and retakes',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Where Podcast Episodes Overrun',
      deadlineLabel: 'Weekly Publish: Fridays',
      members: [
        { name: 'Riya', role: 'Producer', workloadPct: 85, task: 'Guest prep & audio checks', status: 'overloaded' },
        { name: 'Caleb', role: 'Editor', workloadPct: 92, task: 'Noise cleanup & retakes', status: 'blocked', dependsOn: 'Clean raw audio' },
        { name: 'Tessa', role: 'Writer', workloadPct: 55, task: 'Show notes & links', status: 'pending', dependsOn: 'Final cut' },
      ],
    },
    accessibleDescription:
      'Podcast team board showing Riya overloaded on guest audio checks, Caleb blocked on noise cleanup and retakes, and Tessa waiting for the final cut.',
    hints: [
      'Hidden subtasks like tech checks and cleanup disappear inside giant single estimates.',
      'Tracking actuals turns guesses into reliable data.',
      'Three options directly reduce underestimation without hurting episode quality.',
    ],
  },
  {
    id: 'tm-p10',
    skillSlug: 'time-management',
    conceptSlug: 'estimation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Multi-Site Environmental Field Survey',
    scenario:
      'An ecology student group estimated 12 hours total to sample water quality across 5 creek sites based strictly on ideal dry-weather sampling time (2.4 hours per site). The plan omitted round-trip driving, meter calibration, mud/weather delays, and mandatory landowner check-ins.',
    prompt: 'Outline a practical re-estimation approach covering hidden work items, risk variance, and how to validate the revised plan before booking vans.',
    questionType: 'short_written',
    rubricCriteria: [
      'Breaks out omitted operational tasks such as travel, calibration, and landowner check-ins',
      'Incorporates uncertainty or weather buffer using ranges or contingency percentage',
      'Recommends piloting or validating timing on one site or past field logs before locking the full schedule',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Dry-Weather Sampling Estimate vs. Unaccounted Factors',
      xLabel: 'Site',
      yLabel: 'Sampling Hrs',
      seriesLabel: 'Sampling Only',
      points: [
        { label: 'Site 1', value: 2.4 },
        { label: 'Site 2', value: 2.4 },
        { label: 'Site 3', value: 2.4 },
        { label: 'Site 4', value: 2.4 },
        { label: 'Site 5', value: 2.4 },
      ],
      table: {
        headers: ['Site', 'Dry Sampling', 'Unestimated Items'],
        rows: [
          ['Sites 1–5', '2.4 hrs each', 'Drive time, meter calibration, weather, check-ins'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart showing five creek sites each estimated at 2.4 hours of dry-weather sampling only, with a note listing unestimated travel, calibration, weather, and landowner check-ins.',
    hints: [
      'List every activity required from depot departure to final return.',
      'Use a range (best/likely/worst) or contingency buffer for weather and site access variance.',
      'Testing on a first pilot site or checking prior survey logs prevents repeating bad math.',
    ],
  },

  // ================= SCHEDULING (tm-p11 .. tm-p15: E, M, M, H, H) =================
  {
    id: 'tm-p11',
    skillSlug: 'time-management',
    conceptSlug: 'scheduling',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Mobile Bike Mechanic Route Windows',
    scenario:
      'A mobile bike mechanic starts at 9:00 AM with four booked tune-ups across town. Eastside Cafe needs its delivery bike fixed before 10:00 AM, Oak Park School opens its gate strictly between 10:30 AM and 12:00 PM, River Apt is flexible all afternoon near Oak Park, and West Depot prefers late afternoon pickup at 4:00 PM.',
    prompt: 'Order the four stops from FIRST (top) to LAST (bottom) to satisfy every window with minimal backtracking.',
    questionType: 'ordering',
    orderingItems: [
      'West Depot (flexible, prefers 4:00 PM pickup)',
      'Oak Park School (gate open 10:30 AM–12:00 PM)',
      'Eastside Cafe (must finish before 10:00 AM)',
      'River Apt (flexible afternoon, next to Oak Park)',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Daily Bike Repair Stop Queue',
      items: [
        'West Depot (flexible, prefers 4:00 PM pickup)',
        'Oak Park School (gate open 10:30 AM–12:00 PM)',
        'Eastside Cafe (must finish before 10:00 AM)',
        'River Apt (flexible afternoon, next to Oak Park)',
      ],
      constraints: [
        'Hard morning cutoff: Eastside Cafe finishes before 10:00 AM.',
        'Strict gate window: Oak Park School is accessible only 10:30 AM–12:00 PM.',
        'Geographic pairing: River Apt sits right beside Oak Park; West Depot prefers 4:00 PM.',
      ],
    },
    accessibleDescription:
      'Ordering board with four bike mechanic stops showing time windows and neighborhood proximity across Eastside Cafe, Oak Park School, River Apt, and West Depot.',
    hints: [
      'Lock the tightest morning deadline first.',
      'Hit the strict midday gate window second.',
      'Group the adjacent apartment stop right after Oak Park before heading to West Depot.',
    ],
  },
  {
    id: 'tm-p12',
    skillSlug: 'time-management',
    conceptSlug: 'scheduling',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Dental Clinic Front-Desk Capacity',
    scenario:
      'A clinic coordinator works a 7.5-hour (450-minute) shift. Scheduled patient check-ins and check-outs occupy 180 minutes, insurance verification calls take 90 minutes, appointment reminder texts take 45 minutes, and lunch plus breaks require 45 minutes.',
    prompt: 'How many minutes remain open for walk-in triage and unexpected schedule changes?',
    questionType: 'numerical',
    numericUnit: 'minutes',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Daily Front-Desk Shift',
      totalValue: 450,
      unit: 'minutes',
      segments: [
        { label: 'Patient Check-In/Out', amountLabel: '180 min', value: 180, color: '#22d3ee' },
        { label: 'Insurance Calls', amountLabel: '90 min', value: 90, color: '#a855f7' },
        { label: 'Reminder Texts', amountLabel: '45 min', value: 45, color: '#34d399' },
        { label: 'Lunch & Breaks', amountLabel: '45 min', value: 45, color: '#f59e0b' },
        { label: 'Walk-In Buffer', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
      note: 'All shift blocks add up to 450 minutes (7.5 hours).',
    },
    accessibleDescription:
      'Budget bar of a 450-minute dental clinic shift divided into 180 min check-ins, 90 min insurance calls, 45 min reminders, 45 min lunch and breaks, and unknown walk-in buffer.',
    hints: [
      'Sum the four committed blocks: 180 + 90 + 45 + 45.',
      'Double-check the subtotal: 270 + 90 = 360 minutes.',
      'Subtract 360 from 450 minutes.',
    ],
  },
  {
    id: 'tm-p13',
    skillSlug: 'time-management',
    conceptSlug: 'scheduling',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Newsroom Swiss-Cheese Calendar Fix',
    scenario:
      'An investigative reporter needs one uninterrupted 90-minute block before 4:00 PM to fact-check a complex housing report. Her current afternoon calendar scatters three short 30-minute check-in calls evenly across the afternoon, leaving only awkward 20- to 30-minute slivers between them.',
    prompt: 'Which schedule adjustment creates the uninterrupted fact-checking block with minimal disruption?',
    questionType: 'scenario_mcq',
    options: [
      'Consolidate the three short check-in calls back-to-back right after lunch to open a clean 90-minute afternoon block',
      'Keep every call where it is and try to fact-check documents in 15-minute bursts',
      'Decline all three calls silently without proposing new times',
      'Start the fact-check at 3:45 PM right before the 4:00 PM print lock',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Current Afternoon Calendar (1:00 PM – 4:00 PM)',
      horizonLabel: '3 Hours Total',
      items: [
        { label: 'Photo Desk Sync', window: '1:20 – 1:50 PM', priority: 'medium', startPct: 11, spanPct: 17 },
        { label: 'Copy Editor Check', window: '2:15 – 2:45 PM', priority: 'medium', startPct: 42, spanPct: 17 },
        { label: 'Radio Promo Call', window: '3:10 – 3:40 PM', priority: 'low', startPct: 72, spanPct: 17 },
      ],
    },
    accessibleDescription:
      'Timeline of a 1:00 to 4:00 PM afternoon showing three 30-minute calls spaced at 1:20, 2:15, and 3:10 PM, fragmenting the entire afternoon into short gaps.',
    hints: [
      'Look at how much total time is taken by calls (90 min) versus total afternoon (180 min).',
      'Grouping short meetings together frees one contiguous deep-work window.',
      'Re-timing calls politely beats cancelling silently or cramming at 3:45 PM.',
    ],
  },
  {
    id: 'tm-p14',
    skillSlug: 'time-management',
    conceptSlug: 'scheduling',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Three-Region Design Critique Scheduling',
    scenario:
      'Product designers in Austin (UTC−5), Dublin (UTC+1), and Singapore (UTC+8) hold a weekly 45-minute live critique. Currently the meeting sits at 9:00 AM Austin / 3:00 PM Dublin / 10:00 PM Singapore every single week, and the Singapore designer is visibly burning out.',
    prompt: 'Which recurring scheduling policy is fairest and most sustainable?',
    questionType: 'situational_judgment',
    options: [
      'Keep Singapore at 10:00 PM permanently because Austin has the largest team headcount',
      'Cancel live collaboration forever and rely exclusively on unscheduled chat threads',
      'Alternate weekly between two workable overlap slots and pair every session with recorded walkthroughs and written async feedback',
      'Move the meeting to 3:00 AM Austin time every week so Singapore never feels inconvenienced',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Regional Workday Overlap (UTC Reference)',
      horizonLabel: '00:00 – 24:00 UTC',
      items: [
        { label: 'Singapore (9a–5p local)', window: '01:00 – 09:00 UTC', priority: 'high', startPct: 4, spanPct: 33 },
        { label: 'Dublin (9a–5p local)', window: '08:00 – 16:00 UTC', priority: 'medium', startPct: 33, spanPct: 33 },
        { label: 'Austin (9a–5p local)', window: '14:00 – 22:00 UTC', priority: 'medium', startPct: 58, spanPct: 33 },
      ],
    },
    accessibleDescription:
      'UTC timeline showing Singapore works 01:00 to 09:00 UTC, Dublin 08:00 to 16:00 UTC, and Austin 14:00 to 22:00 UTC with zero simultaneous standard-hour overlap.',
    hints: [
      'Notice no single hour falls inside all three standard 9-to-5 windows simultaneously.',
      'Sharing the inconvenience through rotation protects retention and morale.',
      'Recorded walkthroughs let off-peak teammates engage without mandatory late-night fatigue.',
    ],
  },
  {
    id: 'tm-p15',
    skillSlug: 'time-management',
    conceptSlug: 'scheduling',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Film Festival Screening Room Turnover',
    scenario:
      'You have 50 minutes between two sold-out festival screenings. Rules require: the auditorium must be empty before volunteers sweep trash and sanitize seats; the projection booth must confirm the new film file plays cleanly before doors open; the fire marshal must sign off on clear aisles before ticket holders enter; and guests may only enter once ushers receive the green light.',
    prompt: 'Order these five changeover tasks from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Open lobby doors for the next ticketed audience',
      'Fire marshal verifies clear exit aisles after cleaning',
      'Clear exiting guests completely from the auditorium',
      'Projectionist verifies audio and reel playback on the empty screen',
      'Volunteer crew sweeps rows and resets aisle seating',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: '50-Minute Auditorium Turnaround Rules',
      items: [
        'Open lobby doors for the next ticketed audience',
        'Fire marshal verifies clear exit aisles after cleaning',
        'Clear exiting guests completely from the auditorium',
        'Projectionist verifies audio and reel playback on the empty screen',
        'Volunteer crew sweeps rows and resets aisle seating',
      ],
      constraints: [
        'Cleaning begins only after exiting guests leave the room.',
        'Playback check runs in the empty room after rows are reset, before sign-off.',
        'Fire marshal aisle sign-off must occur before opening lobby doors.',
      ],
    },
    accessibleDescription:
      'Ordering board with five film festival turnover steps governed by empty-room cleaning, playback check, fire marshal inspection, and audience entry rules.',
    hints: [
      'You cannot sweep aisles or test the reel while the prior audience is exiting.',
      'Sweep and reset rows before checking playback and clearing aisles.',
      'Opening the lobby doors is strictly the final step after safety sign-off.',
    ],
  },

  // ================= DEADLINES (tm-p16 .. tm-p20: E, M, M, H, H) =================
  {
    id: 'tm-p16',
    skillSlug: 'time-management',
    conceptSlug: 'deadlines',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Community Theater Pre-Show Countdown',
    scenario:
      'Dress rehearsal begins promptly at 6:00 PM. Four sequential tasks must finish beforehand on the shared stage: lighting focus check (45 min), sound mic balance (30 min), final costume parade check (45 min), and stage sweep/prop reset (15 min).',
    prompt: 'Working backward from 6:00 PM, how many total minutes before curtain must sequential setup begin?',
    questionType: 'numerical',
    numericUnit: 'minutes',
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Sequential Pre-Show Task Durations (All Starting Point 0)',
      horizonLabel: 'Curtain Deadline: 6:00 PM',
      items: [
        { label: 'Lighting Focus Check', window: '45 min', priority: 'high', startPct: 0, spanPct: 45 },
        { label: 'Sound Mic Balance', window: '30 min', priority: 'medium', startPct: 0, spanPct: 30 },
        { label: 'Costume Parade Check', window: '45 min', priority: 'high', startPct: 0, spanPct: 45 },
        { label: 'Stage Sweep & Props', window: '15 min', priority: 'critical', startPct: 0, spanPct: 15 },
      ],
    },
    accessibleDescription:
      'Timeline comparing durations of four sequential theater tasks: lighting 45 min, sound 30 min, costume 45 min, and stage sweep 15 min before 6:00 PM curtain.',
    hints: [
      'Because all four tasks run strictly sequentially on one stage, add their durations.',
      'Combine 45 + 45 = 90 first for easy mental math.',
      'Add 30 + 15 = 45 to 90.',
    ],
  },
  {
    id: 'tm-p17',
    skillSlug: 'time-management',
    conceptSlug: 'deadlines',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Trade Show Packaging Vendor Slip',
    scenario:
      'Six days before an industry trade show, your custom box vendor calls to say delivery slipped by 3 days, leaving almost no margin for hand-packing 300 sample kits before the courier leaves.',
    prompt: 'Which response best protects the non-negotiable trade show deadline?',
    questionType: 'scenario_mcq',
    options: [
      'Wait passively for the vendor to arrive and hope two people can pack 300 kits overnight',
      'Immediately notify the event lead, confirm a fallback stock-box supplier, and pre-assemble the sample inserts so boxes only need fast sealing on arrival',
      'Cancel the trade show booth without exploring backup packaging',
      'Blame the courier publicly before checking whether rush air freight or stock boxes work',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Trade Show Kit Readiness Options',
      deadlineLabel: 'Courier Cutoff: Day 6',
      tradeOffs: [
        { label: 'Pre-assemble inserts + backup stock boxes', impact: 'Protects show date; minor visual difference vs custom print', risk: 'low' },
        { label: 'Wait on delayed custom print run', impact: 'Zero margin if vendor slips one extra day', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Trade-off board contrasting pre-assembled inserts with backup stock boxes (low risk) against waiting solely on the delayed custom vendor (high risk).',
    hints: [
      'Proactive risk mitigation separates everything you can do *before* boxes arrive.',
      'Alerting the event lead early opens approval for backup stock packaging.',
      'Never gamble a fixed external deadline on zero margin.',
    ],
  },
  {
    id: 'tm-p18',
    skillSlug: 'time-management',
    conceptSlug: 'deadlines',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Statutory Audit Filing Crunch',
    scenario:
      'Four workdays remain before a mandatory annual financial audit filing, and the lead reviewer suddenly takes unexpected medical leave. Unverified schedules and executive sign-off are still pending.',
    prompt: 'Select ALL responsible actions to protect compliance and the filing deadline.',
    questionType: 'multi_select',
    options: [
      'Map remaining required sign-off steps immediately and assign backups for the absent reviewer',
      'Cut cosmetic chart animations and freeze strictly on required compliance tables',
      'Submit unverified estimated numbers silently so the portal shows an on-time upload',
      'Alert leadership and the external auditor early if a narrow extension may be required for accuracy',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Four-Day Statutory Audit Countdown',
      horizonLabel: '4 Days to Filing Cutoff',
      items: [
        { label: 'Verify Source Schedules', window: 'Required · Reviewer out', priority: 'critical', startPct: 0, spanPct: 50 },
        { label: 'Cosmetic Deck Styling', window: 'Optional polish', priority: 'low', startPct: 25, spanPct: 25 },
        { label: 'Executive Sign-Off', window: 'Required gate', priority: 'critical', startPct: 55, spanPct: 30 },
        { label: 'Portal Submission', window: 'Hard deadline Day 4', priority: 'critical', startPct: 85, spanPct: 15 },
      ],
    },
    accessibleDescription:
      'Four-day audit timeline highlighting required schedule verification with absent reviewer, optional cosmetic styling, executive sign-off, and hard Day 4 portal submission.',
    hints: [
      'Compliance requires both timeliness *and* truthful verified figures.',
      'De-scoping optional polish and assigning backups immediately lowers schedule risk.',
      'One option violates ethics and audit integrity—exclude it.',
    ],
  },
  {
    id: 'tm-p19',
    skillSlug: 'time-management',
    conceptSlug: 'deadlines',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Two Clashing Regulatory Client Submissions',
    scenario:
      'On Tuesday afternoon you discover two separate client compliance reports share the exact same Thursday 5:00 PM deadline. After honest scoping, you can finish Client A completely (fixed government portal penalty for late filing) and only 65% of Client B (internal board review Friday morning) by Thursday evening.',
    prompt: 'What is the most professional course of action?',
    questionType: 'situational_judgment',
    options: [
      'Rush both carelessly and send incomplete unverified drafts to both clients at 4:59 PM',
      'Stay silent until Thursday at 4:30 PM, then tell Client B their report is delayed',
      'Reach out to Client B today with exact completed progress and request a focused delivery window before Friday’s board review, while locking full completion on Client A’s penalty-bearing filing',
      'Cancel Client A completely because Client B messaged you most recently',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Competing Thursday 5:00 PM Commitments',
      deadlineLabel: 'Clash Window: Thursday 5 PM',
      tradeOffs: [
        { label: 'Client A Filing (100% needed)', impact: 'Statutory portal penalty if submitted late', risk: 'high' },
        { label: 'Client B Report (65% feasible by Thu)', impact: 'Board review meets Friday morning', risk: 'medium' },
      ],
    },
    accessibleDescription:
      'Trade-off board comparing Client A statutory filing carrying late penalties against Client B report needed before Friday morning board review.',
    hints: [
      'Rank consequences objectively rather than by who emailed last.',
      '48 hours of advance notice gives Client B real options—4:30 PM Thursday gives none.',
      'Showing concrete completed progress builds trust during an extension request.',
    ],
  },
  {
    id: 'tm-p20',
    skillSlug: 'time-management',
    conceptSlug: 'deadlines',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Municipal Grant Writing Time Requirement',
    scenario:
      'A municipal grant proposal has four required sections totaling 20 pages. Your verified drafting rate is 2.5 pages per hour, and you add a 25% buffer strictly onto your drafting time for revisions. Beyond drafting, citations and attachments require 1.5 hours and supervisor review plus formatting require 1.5 hours.',
    prompt: 'What is the total number of hours required to complete the entire proposal?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Grant Proposal Page Count by Section',
      xLabel: 'Section',
      yLabel: 'Pages',
      seriesLabel: 'Pages Required',
      points: [
        { label: 'Exec Summary', value: 4 },
        { label: 'Program Plan', value: 6 },
        { label: 'Evaluation', value: 7 },
        { label: 'Budget Notes', value: 3 },
      ],
    },
    accessibleDescription:
      'Bar chart showing required page counts across four grant sections: Executive Summary 4 pages, Program Plan 6 pages, Evaluation 7 pages, and Budget Notes 3 pages.',
    hints: [
      'Total pages = 4 + 6 + 7 + 3 = 20 pages. Divide by 2.5 pages/hour for base drafting time (8 hours).',
      'Compute the 25% buffer strictly on those 8 drafting hours (0.25 × 8 = 2 hours).',
      'Add base drafting (8) + buffer (2) + citations (1.5) + review (1.5).',
    ],
  },

  // ================= FOCUS-BLOCKING (tm-p21 .. tm-p25: E, E, M, M, H) =================
  {
    id: 'tm-p21',
    skillSlug: 'time-management',
    conceptSlug: 'focus-blocking',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Architecture Studio Open-Floor Drafting',
    scenario:
      'Junior architects sit in an open studio where walk-up questions interrupt CAD detailing every 12 minutes. You need to preserve deep accuracy on stair-code measurements before Friday’s permit submittal.',
    prompt: 'Which focus-blocking habit best protects CAD accuracy without shutting teammates out?',
    questionType: 'scenario_mcq',
    options: [
      'Reserve 9:00–11:00 AM daily as posted silent drafting time with headphones, then hold open desk Q&A from 11:00–11:30 AM',
      'Wear noise-canceling headphones all week and refuse to answer teammates at any hour',
      'Work at your desk normally and double-check stairs only if the permit reviewer rejects them',
      'Check instant messages after every single dimension line you draw',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Typical Open-Studio Morning (Without Protection)',
      horizonLabel: '9:00 AM – 12:00 PM',
      items: [
        { label: 'CAD Stair Detailing', window: 'Target deep work', priority: 'critical', startPct: 0, spanPct: 65 },
        { label: 'Walk-Up Question', window: '9:14 AM', priority: 'low', startPct: 8, spanPct: 5 },
        { label: 'Walk-Up Question', window: '9:42 AM', priority: 'low', startPct: 24, spanPct: 5 },
        { label: 'Walk-Up Question', window: '10:15 AM', priority: 'low', startPct: 42, spanPct: 5 },
        { label: 'Walk-Up Question', window: '10:48 AM', priority: 'low', startPct: 60, spanPct: 5 },
      ],
    },
    accessibleDescription:
      'Morning studio timeline showing four walk-up interruptions breaking up a two-hour CAD stair detailing session.',
    hints: [
      'Teammates need predictable times when questions *are* welcome.',
      'Pairing a clear silent block with posted office hours protects both focus and teamwork.',
      'Catching errors after permit rejection costs far more time than protecting focus upfront.',
    ],
  },
  {
    id: 'tm-p22',
    skillSlug: 'time-management',
    conceptSlug: 'focus-blocking',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pharmacy Controlled-Stock Recount',
    scenario:
      'During a legally required controlled-medication recount, a coworker walks over twice to ask where promotional cold-tea boxes belong on the front display shelf.',
    prompt: 'What is the safest, most constructive way to protect your focus during the recount?',
    questionType: 'situational_judgment',
    options: [
      '"Sure, let me walk to the front aisle with you right now and leave the recount log halfway done."',
      '"I’m mid-recount on controlled stock for the next 15 minutes—please check the floor map or hold non-urgent questions until I sign off the ledger."',
      'Snap loudly at the coworker in front of waiting customers so they never ask questions again',
      'Keep tallying in your head while answering shelf-layout questions simultaneously',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Pharmacy Counter Priority Status',
      deadlineLabel: 'Audit Sign-Off: 15 Min',
      members: [
        { name: 'You', role: 'Lead Pharmacist', workloadPct: 90, task: 'Controlled-stock recount (zero-error task)', status: 'on-track' },
        { name: 'Devon', role: 'Clerk', workloadPct: 50, task: 'Front-aisle tea promo display', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Pharmacy board showing you completing a zero-error controlled-stock recount due in 15 minutes while clerk Devon arranges a front-aisle promo display.',
    hints: [
      'High-stakes accuracy tasks suffer sharply from multitasking.',
      'Polite boundary-setting names a clear return time and offers a self-serve fallback.',
      'Stay calm and professional without compromising compliance.',
    ],
  },
  {
    id: 'tm-p23',
    skillSlug: 'time-management',
    conceptSlug: 'focus-blocking',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Research Analyst Notification Interruption Cost',
    scenario:
      'A policy analyst tracks unscheduled ping interruptions over five workdays. Each interruption costs 20 minutes total (5 minutes replying plus 15 minutes regaining deep context). By muting alerts outside two check-in windows, she drops total weekly interruptions from 30 down to 6.',
    prompt: 'How many total HOURS of focus time does she reclaim per week?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Baseline Weekly Interruptions by Day (Total = 30)',
      xLabel: 'Day',
      yLabel: 'Interruptions',
      seriesLabel: 'Count',
      points: [
        { label: 'Mon', value: 6 },
        { label: 'Tue', value: 4 },
        { label: 'Wed', value: 8 },
        { label: 'Thu', value: 5 },
        { label: 'Fri', value: 7 },
      ],
    },
    accessibleDescription:
      'Bar chart of baseline daily interruptions: Monday 6, Tuesday 4, Wednesday 8, Thursday 5, Friday 7, totaling 30 interruptions per week.',
    hints: [
      'First find how many interruptions were eliminated: 30 − 6 = 24.',
      'Multiply 24 avoided interruptions by 20 minutes each (= 480 minutes).',
      'Convert minutes to hours by dividing by 60.',
    ],
  },
  {
    id: 'tm-p24',
    skillSlug: 'time-management',
    conceptSlug: 'focus-blocking',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Remote UX Synthesis Session Setup',
    scenario:
      'Before locking yourself into a 2-hour qualitative interview synthesis session, you want a clean start with no false alarms, no teammates guessing where you went, and an immediate re-entry cue once you pause.',
    prompt: 'Order these four focus-block preparation steps from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Write down the exact next takeaway sentence before ending the block',
      'Post your away window and emergency contact rule in team chat',
      'Define the single synthesis deliverable you must finish in the 2 hours',
      'Silence phone and desktop notifications and close unrelated tabs',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Focus-Block Workflow Phases',
      items: [
        'Write down the exact next takeaway sentence before ending the block',
        'Post your away window and emergency contact rule in team chat',
        'Define the single synthesis deliverable you must finish in the 2 hours',
        'Silence phone and desktop notifications and close unrelated tabs',
      ],
      constraints: [
        'You need a clear session goal before announcing your focus block or starting work.',
        'Notify teammates before silencing chat notifications.',
        'Capture your re-entry note at the very end of the block.',
      ],
    },
    accessibleDescription:
      'Ordering board with four focus-block setup and wrap-up steps: writing a re-entry note, posting away status, defining the goal, and silencing notifications.',
    hints: [
      'Start with clarity of outcome before muting tools.',
      'Tell teammates your return time *before* you turn chat notifications off.',
      'Leaving a breadcrumb note makes the *next* session start instantaneously.',
    ],
  },
  {
    id: 'tm-p25',
    skillSlug: 'time-management',
    conceptSlug: 'focus-blocking',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Product Manager Fragmented Meeting Week',
    scenario:
      'A product manager has 11 recurring 30-minute status meetings scattered arbitrarily across Monday through Friday, leaving zero uninterrupted 90-minute blocks for roadmap research. Stakeholders fear losing visibility if all syncs disappear.',
    prompt: 'Design a practical weekly focus-blocking restructuring plan that protects deep roadmap time while preserving team visibility.',
    questionType: 'short_written',
    rubricCriteria: [
      'Clusters or consolidates scattered meetings into designated sync windows or meeting days',
      'Explicitly protects recurring uninterrupted 90-minute (or longer) deep-work focus blocks',
      'Replaces unnecessary status syncs with lightweight asynchronous updates to preserve visibility',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Weekly Calendar Fragmentation Summary',
      horizonLabel: 'Mon – Fri (11 × 30-min Syncs)',
      items: [
        { label: 'Mon: 3 scattered syncs', window: 'No 90-min gap', priority: 'medium', startPct: 5, spanPct: 80 },
        { label: 'Tue: 2 scattered syncs', window: 'Max gap 60 min', priority: 'medium', startPct: 20, spanPct: 60 },
        { label: 'Wed: 2 scattered syncs', window: 'Midday split', priority: 'medium', startPct: 30, spanPct: 50 },
        { label: 'Thu: 2 scattered syncs', window: 'Max gap 55 min', priority: 'medium', startPct: 15, spanPct: 65 },
        { label: 'Fri: 2 scattered syncs', window: 'Afternoon fragmented', priority: 'medium', startPct: 25, spanPct: 60 },
      ],
    },
    accessibleDescription:
      'Weekly timeline showing 11 recurring 30-minute status meetings spread across all five weekdays leaving no 90-minute focus block.',
    hints: [
      'Consider pairing meeting clustering (e.g. Tuesday/Thursday afternoon) with protected morning deep blocks.',
      'Not every status check needs a live meeting—short written briefs preserve visibility.',
      'Specify how you communicate the new rhythm with stakeholders so nobody feels blindsided.',
    ],
  },

  // ================= BATCHING (tm-p26 .. tm-p30: E, E, M, M, H) =================
  {
    id: 'tm-p26',
    skillSlug: 'time-management',
    conceptSlug: 'batching',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'University Registrar Transcript Workflow',
    scenario:
      'An office assistant handles 40 paper transcript requests every afternoon. Right now she opens one email, walks to the embossing press, prints one envelope, walks back, logs one row, and repeats 40 separate times.',
    prompt: 'Which change removes the most wasted task-switching time?',
    questionType: 'scenario_mcq',
    options: [
      'Process all 40 in phases: verify & log all emails, print all transcripts together, emboss all seals together, then stuff and label envelopes together',
      'Walk slightly faster between the desk and embossing press for each individual request',
      'Alternate randomly between emails, envelopes, and social phone calls',
      'Leave half the transcripts unembossed to save footsteps',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Current 40-Request Afternoon (200 min)',
      totalValue: 200,
      unit: 'min',
      segments: [
        { label: 'Actual Verifying/Sealing', amountLabel: '110 min', value: 110, color: '#34d399' },
        { label: 'Walking & Tool Switching', amountLabel: '90 min', value: 90, color: '#f43f5e' },
      ],
      note: 'Nearly half the afternoon is lost switching stations and walking between tools.',
    },
    accessibleDescription:
      'Time budget bar of 200 minutes showing 110 minutes of actual transcript work and 90 minutes lost walking and switching between tools.',
    hints: [
      'Group identical actions together so tools and screens stay set up.',
      'Eliminating repeated desk-to-press trips saves minutes without cutting quality.',
      'Batching preserves every single required verification step.',
    ],
  },
  {
    id: 'tm-p27',
    skillSlug: 'time-management',
    conceptSlug: 'batching',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Catering Kitchen Prep Station Flow',
    scenario:
      'A caterer prepares vegetable trays, marinated chicken skewers, and roasted potatoes for 60 guests. To minimize knife resets, cross-contamination sanitization, and oven temperature swings, she batches kitchen work by station.',
    prompt: 'Order these four prep batches from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Sanitize station once and pack all sealed pans into coolers',
      'Roast potatoes and skewers together during the hot oven batch',
      'Wash and chop all raw produce on clean boards first',
      'Handle raw chicken trimming and skewering together before cooking',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Food-Safe Batched Prep Order',
      items: [
        'Sanitize station once and pack all sealed pans into coolers',
        'Roast potatoes and skewers together during the hot oven batch',
        'Wash and chop all raw produce on clean boards first',
        'Handle raw chicken trimming and skewering together before cooking',
      ],
      constraints: [
        'Clean produce is prepped before raw poultry touches boards.',
        'Raw poultry prep precedes cooking.',
        'Final station sanitization and cooler packing finish the batch.',
      ],
    },
    accessibleDescription:
      'Ordering board listing four batched catering prep steps: wash/chop produce, trim/skewer raw chicken, run the hot oven batch, and sanitize/pack coolers.',
    hints: [
      'Prep ready-to-eat vegetables before touching raw meat so you avoid double washing boards.',
      'Batch all raw poultry work in one round prior to oven roasting.',
      'Cleaning up and packing coolers closes out the kitchen flow.',
    ],
  },
  {
    id: 'tm-p28',
    skillSlug: 'time-management',
    conceptSlug: 'batching',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'HR Expense Claim Batch Savings',
    scenario:
      'An HR coordinator reviews 12 expense claims per cycle. Reviewing one claim at a time requires 4 minutes of login/context setup plus 6 minutes of review per claim. Switching to 2 batches of 6 claims requires only 6 minutes of setup per batch plus the same 6 minutes of review per claim.',
    prompt: 'How many total MINUTES are saved per cycle by reviewing in 2 batches of 6 instead of individually?',
    questionType: 'numerical',
    numericUnit: 'minutes',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Setup vs. Review Minutes per Claim Structure',
      xLabel: 'Component',
      yLabel: 'Minutes',
      seriesLabel: 'Minutes',
      points: [
        { label: 'Single Setup (×12)', value: 4 },
        { label: 'Batch Setup (×2)', value: 6 },
        { label: 'Review / Claim', value: 6 },
      ],
      table: {
        headers: ['Mode', 'Setups', 'Setup Min Each', 'Claims', 'Review Min Each'],
        rows: [
          ['One-by-one', 12, 4, 12, 6],
          ['2 Batches of 6', 2, 6, 12, 6],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table comparing expense review times: one-by-one mode has 12 setups of 4 minutes plus 12 reviews of 6 minutes; batched mode has 2 setups of 6 minutes plus 12 reviews of 6 minutes.',
    hints: [
      'Individual total: (12 × 4) setup + (12 × 6) review = 48 + 72 = 120 minutes.',
      'Batched total: (2 × 6) setup + (12 × 6) review = 12 + 72 = 84 minutes.',
      'Subtract 84 from 120 (or notice you only need to compare the setup totals: 48 − 12).',
    ],
  },
  {
    id: 'tm-p29',
    skillSlug: 'time-management',
    conceptSlug: 'batching',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'When Batching Hurts Operations',
    scenario:
      'A SaaS support team proposes checking the incoming support queue strictly twice a day (11:00 AM and 4:00 PM) to maximize deep documentation writing.',
    prompt: 'Select ALL ticket types that should bypass twice-a-day batching via an urgent lane.',
    questionType: 'multi_select',
    options: [
      'Live checkout outage preventing paying customers from completing orders',
      'Security report indicating an exposed customer password reset link',
      'General feature request asking for a darker blue theme next year',
      'Locked account blocking a hospital administrator during active patient scheduling',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Support Queue Triage Rules',
      deadlineLabel: 'Proposed Batch: 11 AM & 4 PM',
      tradeOffs: [
        { label: 'Low-severity requests', impact: 'Safe to queue for scheduled review batches', risk: 'low' },
        { label: 'Outage / Security / Access Block', impact: 'Waiting hours magnifies financial or safety harm', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Support triage board contrasting low-severity requests safe for scheduled batches against outages, security issues, and active access blocks.',
    hints: [
      'Batching works brilliantly for routine work—not emergencies or security exposure.',
      'Look for any item where a 4-hour wait compounds real harm.',
      'Three of the four options need immediate escalation.',
    ],
  },
  {
    id: 'tm-p30',
    skillSlug: 'time-management',
    conceptSlug: 'batching',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Editorial Newsdesk Daily Cadence',
    scenario:
      'A managing editor juggles story pitches, freelance invoice checks, source interviews, and long-form editing. Checking each randomly all day destroys editing quality, yet delaying pitches until Friday stalls reporters.',
    prompt: 'Which daily batching cadence best balances responsiveness with deep editing?',
    questionType: 'scenario_mcq',
    options: [
      'Triage urgent breaking pitches in two short windows (9:00 AM and 1:30 PM), protect 9:30–12:00 PM for deep editing, batch interviews in the early afternoon, and close admin invoices at 4:30 PM',
      'Answer every pitch, invoice, and interview request within 60 seconds all day',
      'Save all pitches, edits, and invoices for one 9-hour marathon on Friday',
      'Hold spontaneous all-hands stand-ups whenever one email arrives',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Four Distinct Work Modes Across One Day',
      horizonLabel: '9:00 AM – 5:00 PM',
      items: [
        { label: 'Pitch Triage (Reactive)', window: 'Needs same-day answer', priority: 'high', startPct: 0, spanPct: 20 },
        { label: 'Long-Form Editing (Deep)', window: 'Needs quiet focus', priority: 'critical', startPct: 0, spanPct: 45 },
        { label: 'Source Interviews (Social)', window: 'Best grouped together', priority: 'medium', startPct: 0, spanPct: 30 },
        { label: 'Invoice Admin (Routine)', window: 'Low cognitive load', priority: 'low', startPct: 0, spanPct: 15 },
      ],
    },
    accessibleDescription:
      'Timeline listing four editorial work modes (pitch triage, deep editing, source interviews, and invoice admin) without prescribing exact clock times.',
    hints: [
      'Match each batch to both urgency and cognitive mode.',
      'Two short pitch windows prevent reporters from stalling without shattering the morning.',
      'Routine low-load admin fits smoothly at day’s end.',
    ],
  },

  // ================= BUFFERS (tm-p31 .. tm-p35: E, M, M, H, H) =================
  {
    id: 'tm-p31',
    skillSlug: 'time-management',
    conceptSlug: 'buffers',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Architecture Firm Sprint Buffer',
    scenario:
      'An architectural designer has a 40-hour workweek. Committed client drafting takes 26 hours, internal coordination meetings take 6 hours, and routine email/admin takes 2 hours.',
    prompt: 'How many hours remain in the week as a contingency buffer for unexpected client markups?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Weekly Studio Capacity',
      totalValue: 40,
      unit: 'hours',
      segments: [
        { label: 'Client Drafting', amountLabel: '26 hrs', value: 26, color: '#22d3ee' },
        { label: 'Internal Meetings', amountLabel: '6 hrs', value: 6, color: '#a855f7' },
        { label: 'Email & Admin', amountLabel: '2 hrs', value: 2, color: '#f59e0b' },
        { label: 'Contingency Buffer', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
      note: 'All four allocations sum to 40 weekly hours.',
    },
    accessibleDescription:
      'Budget bar of a 40-hour studio week split into 26 hours client drafting, 6 hours meetings, 2 hours admin, and unknown contingency buffer.',
    hints: [
      'Add the three committed segments: 26 + 6 + 2.',
      'Subtract 34 from 40.',
      'Notice that 6 out of 40 hours represents a healthy 15% buffer.',
    ],
  },
  {
    id: 'tm-p32',
    skillSlug: 'time-management',
    conceptSlug: 'buffers',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Outdoor Botanical Gala Schedule Margin',
    scenario:
      'An event planner builds a run-of-show for an outdoor botanical garden fundraiser: tent rigging, AV soundcheck, floral staging, catering drop, and guest doors at 6:00 PM. Last year a brief rain shower pushed tent rigging 40 minutes late and cascaded delays onto every team.',
    prompt: 'Which schedule structure protects the 6:00 PM guest opening best?',
    questionType: 'scenario_mcq',
    options: [
      'Pack every vendor back-to-back with zero gap so the printed sheet looks tightly optimized',
      'Insert targeted transition buffers after outdoor weather-sensitive tasks (rigging & AV) and confirm indoor backup triggers before noon',
      'Ask guests to wait outside the locked gate for 45 minutes if rigging slips',
      'Skip the AV soundcheck entirely to free up 30 minutes',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Last Year’s Cascading Zero-Slack Gala Setup',
      horizonLabel: '1:00 PM – 6:00 PM',
      items: [
        { label: 'Tent Rigging (+40m rain)', window: '1:00 – 2:40 PM', priority: 'critical', startPct: 0, spanPct: 33 },
        { label: 'AV Soundcheck (pushed)', window: '2:40 – 3:40 PM', priority: 'high', startPct: 33, spanPct: 20 },
        { label: 'Floral & Catering (pushed)', window: '3:40 – 5:40 PM', priority: 'high', startPct: 53, spanPct: 40 },
        { label: 'Guest Doors (squeezed)', window: '6:00 PM hard open', priority: 'critical', startPct: 93, spanPct: 7 },
      ],
    },
    accessibleDescription:
      'Timeline illustrating last year’s zero-slack gala setup where a 40-minute rain delay in tent rigging pushed AV soundcheck and catering right up against 6:00 PM doors.',
    hints: [
      'Buffers belong specifically behind high-variance tasks like outdoor rigging.',
      'Pre-planned backup triggers prevent panic decisions mid-storm.',
      'Zero-slack plans collapse on the very first minor surprise.',
    ],
  },
  {
    id: 'tm-p33',
    skillSlug: 'time-management',
    conceptSlug: 'buffers',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Zero-Gap Executive Calendar Request',
    scenario:
      'A newly promoted director tells her assistant to book every single 30-minute slot from 8:00 AM to 6:00 PM back-to-back because "white space on my calendar looks unproductive." By Wednesday she arrives late to half her meetings and hasn’t read any decision memos.',
    prompt: 'How should the assistant counsel the director?',
    questionType: 'situational_judgment',
    options: [
      'Keep booking zero-gap days and quietly send apology notes whenever she runs 15 minutes late',
      'Propose holding two 15-minute transition buffers per half-day plus one protected 45-minute prep block labeled "Memo Review & Escalations" so time stays visibly purposeful',
      'Delete random client meetings without asking her permission',
      'Start scheduling double-booked overlaps so she gets even more done',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Back-to-Back Booking Consequences',
      deadlineLabel: 'Midweek Check: Wednesday',
      tradeOffs: [
        { label: 'Zero-gap calendar (100% booked)', impact: 'Late arrivals, unread memos, cascading reschedules', risk: 'high' },
        { label: 'Structured buffers & labeled prep', impact: 'On-time decisions, capacity for urgent issues', risk: 'low' },
      ],
    },
    accessibleDescription:
      'Trade-off board comparing a 100%-booked zero-gap calendar (high risk of cascading lateness) against structured buffers and labeled memo review blocks.',
    hints: [
      'Labeling buffer blocks with a real purpose addresses her concern about optics.',
      'A 100% booked schedule has zero shock absorbers for overrun meetings.',
      'Never cancel meetings behind a leader’s back.',
    ],
  },
  {
    id: 'tm-p34',
    skillSlug: 'time-management',
    conceptSlug: 'buffers',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Print Shop Press Overrun Reserve',
    scenario:
      'A commercial print shop runs one offset press for 50 available production hours each week. Scheduled book orders carry an estimated 32 hours of press time, historical ink/jam recalibrations add 25% extra time onto estimated print runs, and mandatory weekly roller maintenance requires 4 hours.',
    prompt: 'How many hours remain in the 50-hour week as an unscheduled rush-order buffer?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Weekly Offset Press Capacity',
      totalValue: 50,
      unit: 'hours',
      segments: [
        { label: 'Book Orders (Est.)', amountLabel: '32 hrs', value: 32, color: '#22d3ee' },
        { label: 'Historical Overrun (25% of 32)', amountLabel: '?', color: '#334155', isUnknown: true },
        { label: 'Roller Maintenance', amountLabel: '4 hrs', value: 4, color: '#f59e0b' },
        { label: 'Rush-Order Buffer', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
      note: 'Calculate the 25% overrun on the 32 estimated book hours before finding the leftover rush buffer.',
    },
    accessibleDescription:
      'Budget bar of a 50-hour print press week showing 32 hours book orders, unknown 25% historical overrun on 32 hours, 4 hours roller maintenance, and unknown rush-order buffer.',
    hints: [
      'First compute 25% of 32 estimated print hours: 0.25 × 32 = 8 hours.',
      'Add book orders (32) + overrun (8) + maintenance (4) = 44 hours committed.',
      'Subtract 44 from 50 hours available.',
    ],
  },
  {
    id: 'tm-p35',
    skillSlug: 'time-management',
    conceptSlug: 'buffers',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Shared Project Buffer vs. Hidden Task Padding',
    scenario:
      'A project team is debating two ways to protect a 10-week launch: either every sub-task owner secretly adds 50% extra padding to their own estimate, or the team uses realistic median estimates plus one visible shared buffer at the end of the critical chain.',
    prompt: 'Why does one visible shared buffer generally outperform hidden per-task padding?',
    questionType: 'scenario_mcq',
    options: [
      'Work tends to expand into hidden individual slack, and early finishes rarely pass saved time downstream—whereas a shared buffer pools protection visibly where real delays occur',
      'Shared buffers guarantee that no task will ever take longer than expected',
      'Hidden padding automatically forces everyone to finish two weeks ahead of schedule',
      'Using median estimates removes the need to track project progress altogether',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Illustrative Comparison: Individual Padding vs. Shared Pool',
      xLabel: 'Approach',
      yLabel: 'Visible Slack Days',
      seriesLabel: 'Tracked Buffer Days',
      points: [
        { label: 'Hidden per-task', value: 0 },
        { label: 'Shared project pool', value: 8 },
      ],
      table: {
        headers: ['Approach', 'Sub-task Target', 'Buffer Visibility'],
        rows: [
          ['Hidden Padding', 'Inflated worst-case', 'Hidden inside tasks'],
          ['Shared Buffer', 'Realistic median', 'Visible at milestone'],
        ],
      },
    },
    accessibleDescription:
      'Comparison chart and table contrasting hidden per-task padding (zero visible tracked buffer) against a shared project buffer (8 tracked visible buffer days).',
    hints: [
      'Think about Parkinson’s Law: work expands to fill the time made available.',
      'If Task 1 secretly holds slack and uses it all, downstream tasks get zero protection.',
      'A visible shared buffer lets the whole team monitor burn rate honestly.',
    ],
  },

  // ================= DEPENDENCIES (tm-p36 .. tm-p40: E, M, M, H, H) =================
  {
    id: 'tm-p36',
    skillSlug: 'time-management',
    conceptSlug: 'dependencies',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Charity 5K Permit Dependency Chain',
    scenario:
      'Before volunteers can rent barricades for a neighborhood 5K fun run, the city must issue the street-closure permit. The city will only review the permit after receiving a traffic-control plan, which cannot be drafted until organizers finalize the exact course route map.',
    prompt: 'Order these four tasks from FIRST prerequisite (top) to LAST action (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Order street barricades for race morning',
      'Draft traffic-control plan for intersections',
      'Receive official city street-closure permit',
      'Finalize the exact 5K course route map',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: '5K Race Approval Prerequisites',
      items: [
        'Order street barricades for race morning',
        'Draft traffic-control plan for intersections',
        'Receive official city street-closure permit',
        'Finalize the exact 5K course route map',
      ],
      constraints: [
        'Traffic plan requires a finalized course route map.',
        'City permit requires the submitted traffic-control plan.',
        'Barricade rental requires the approved street-closure permit.',
      ],
    },
    accessibleDescription:
      'Ordering board showing four charity 5K approval steps: order barricades, draft traffic plan, receive city permit, and finalize course route map.',
    hints: [
      'Start with the single task that requires no prior approval.',
      'Follow the chain: map → traffic plan → permit.',
      'Ordering barricades happens only once approval is secured.',
    ],
  },
  {
    id: 'tm-p37',
    skillSlug: 'time-management',
    conceptSlug: 'dependencies',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Museum Exhibit Opening Bottleneck',
    scenario:
      'Three days before a museum exhibit opens, two tasks report a 1-day slip: custom glass display cases (needed before artifacts can be mounted and inspected) and optional lobby tote bags (handed out after launch week begins).',
    prompt: 'Which delayed task threatens the opening-day launch, and why?',
    questionType: 'scenario_mcq',
    options: [
      'The glass display cases threaten opening day because artifact mounting and safety inspection depend strictly on them with zero slack',
      'The lobby tote bags threaten opening day because souvenirs have equal priority to exhibit safety',
      'Neither task matters because visitors will ignore empty cases',
      'Both tasks must delay the entire opening by one week immediately',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Exhibit Prep Dependencies (Opening: Day 3)',
      horizonLabel: '3 Days Remaining',
      items: [
        { label: 'Glass Display Cases (1d slip)', window: 'Blocks mounting & inspection', priority: 'critical', dependency: 'None', startPct: 0, spanPct: 45 },
        { label: 'Artifact Mounting & Inspection', window: 'Required before doors', priority: 'critical', dependency: 'Glass Display Cases', startPct: 45, spanPct: 45 },
        { label: 'Optional Lobby Tote Bags (1d slip)', window: 'Due launch week +2d', priority: 'low', dependency: 'None', startPct: 0, spanPct: 30 },
      ],
    },
    accessibleDescription:
      'Exhibit timeline showing glass display cases blocking artifact mounting and inspection before Day 3 opening, while optional lobby tote bags are not needed until after opening.',
    hints: [
      'Trace which downstream mandatory tasks are blocked by each slip.',
      'A task with slack outside opening day does not lie on the critical path.',
      'Focus recovery energy on the display-case chain first.',
    ],
  },
  {
    id: 'tm-p38',
    skillSlug: 'time-management',
    conceptSlug: 'dependencies',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Hospital Lab Analyzer Installation',
    scenario:
      'A clinic is installing a new blood-chemistry analyzer. Technicians must pass electrical safety inspection before powering on and calibrating the machine; floor leveling must finish before placing the heavy unit and running electrical hookups; calibration must pass before staff training; and staff training finishes before patient samples go live.',
    prompt: 'Order these five installation milestones from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Begin running live patient lab samples',
      'Complete bench leveling and place analyzer',
      'Pass electrical safety inspection',
      'Train clinic lab technicians on the calibrated unit',
      'Power on and run accuracy calibration',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Lab Analyzer Prerequisite Chain',
      items: [
        'Begin running live patient lab samples',
        'Complete bench leveling and place analyzer',
        'Pass electrical safety inspection',
        'Train clinic lab technicians on the calibrated unit',
        'Power on and run accuracy calibration',
      ],
      constraints: [
        'Leveling/placement precedes electrical safety inspection.',
        'Electrical inspection precedes powering on and calibration.',
        'Calibration precedes staff training, which precedes live patient samples.',
      ],
    },
    accessibleDescription:
      'Ordering board containing five hospital lab installation steps: live samples, leveling and placement, electrical inspection, staff training, and calibration.',
    hints: [
      'Physical placement comes before wiring and safety sign-off.',
      'Verify accurate calibration before training staff.',
      'Live patient samples are strictly the final go-live step.',
    ],
  },
  {
    id: 'tm-p39',
    skillSlug: 'time-management',
    conceptSlug: 'dependencies',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Product Release Critical Path Days',
    scenario:
      'A release coordinator maps six tasks for a new service launch: Requirements Freeze (2 days) must finish before Design Sign-Off (3 days). After Design Sign-Off, two parallel tracks run simultaneously: Track A QA Checklist (4 days) and Track B User Docs (2 days). Staging Dry-Run (2 days) cannot begin until BOTH Track A and Track B complete. Finally, Launch Readiness (1 day) follows Staging Dry-Run.',
    prompt: 'What is the MINIMUM total number of days required from start to launch readiness?',
    questionType: 'numerical',
    numericUnit: 'days',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Release Task Durations (Days — Not Sequenced)',
      xLabel: 'Task',
      yLabel: 'Days',
      seriesLabel: 'Duration (d)',
      points: [
        { label: 'Req Freeze', value: 2 },
        { label: 'Design Sign-Off', value: 3 },
        { label: 'Track A: QA', value: 4 },
        { label: 'Track B: Docs', value: 2 },
        { label: 'Staging Run', value: 2 },
        { label: 'Launch Ready', value: 1 },
      ],
    },
    accessibleDescription:
      'Bar chart listing individual durations of six release tasks: Req Freeze 2 days, Design Sign-Off 3 days, Track A QA 4 days, Track B Docs 2 days, Staging Run 2 days, Launch Ready 1 day.',
    hints: [
      'Because Track A and Track B run in parallel, only the *longer* track controls when Staging starts.',
      'Compare Track A (4 days) vs Track B (2 days): max(4, 2) = 4 days.',
      'Add 2 + 3 + 4 + 2 + 1 along the critical path.',
    ],
  },
  {
    id: 'tm-p40',
    skillSlug: 'time-management',
    conceptSlug: 'dependencies',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Untangling a Circular Handoff Deadlock',
    scenario:
      'Three teams are stalled in a circle: Legal refuses to release the signed NDA until Vendor sends final pricing tiers; Finance refuses to approve Vendor pricing tiers until Legal clears contract terms; and Vendor refuses to share final pricing tiers until the NDA is signed.',
    prompt: 'Select ALL actions that cleanly break this circular dependency without bypassing compliance.',
    questionType: 'multi_select',
    options: [
      'Separate the standard mutual NDA from commercial pricing so Legal can clear the NDA immediately',
      'Ask the Vendor for a preliminary non-binding pricing range right after NDA signature to unblock Finance review',
      'Bring Legal, Finance, and the Vendor into one 20-minute call to agree on the exact two-step sequencing',
      'Skip Legal review entirely and sign a purchase order silently using a personal card',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Circular Dependency Stalemate',
      deadlineLabel: 'Launch Slip Risk: High',
      members: [
        { name: 'Legal', role: 'Compliance', workloadPct: 60, task: 'NDA & contract review', status: 'blocked', dependsOn: 'Vendor pricing tiers' },
        { name: 'Finance', role: 'Budget', workloadPct: 50, task: 'Pricing approval', status: 'blocked', dependsOn: 'Legal contract clearance' },
        { name: 'Vendor', role: 'External', workloadPct: 45, task: 'Release pricing tiers', status: 'blocked', dependsOn: 'Signed NDA' },
      ],
    },
    accessibleDescription:
      'Team board showing Legal blocked on Vendor pricing, Finance blocked on Legal terms, and Vendor blocked on signed NDA in a circular wait.',
    hints: [
      'Decoupling bundled approvals breaks deadlocks legally.',
      'A short cross-team alignment call turns email ping-pong into agreed sequencing.',
      'Never bypass mandatory compliance controls.',
    ],
  },

  // ================= ENERGY-MANAGEMENT (tm-p41 .. tm-p45: E, E, M, M, H) =================
  {
    id: 'tm-p41',
    skillSlug: 'time-management',
    conceptSlug: 'energy-management',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Matching Tasks to Daily Focus Curve',
    scenario:
      'A financial analyst tracked her mental sharpness across the workday for two weeks. Her sharpest analytical focus consistently peaks between 9:00 AM and 11:00 AM, dips noticeably around 2:30–4:00 PM, and rebounds lightly late afternoon.',
    prompt: 'Which task fits best inside her 2:30–4:00 PM energy dip?',
    questionType: 'scenario_mcq',
    options: [
      'Standardizing invoice file names, updating expense folders, and clearing routine calendar invites',
      'Building a brand-new multi-year revenue forecast model from scratch',
      'Reviewing complex merger risk clauses for tomorrow’s executive sign-off',
      'Writing the high-stakes board narrative explaining a quarterly variance',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Two-Week Average Focus Score by Hour (1–10)',
      xLabel: 'Hour',
      yLabel: 'Focus Score',
      seriesLabel: 'Focus Rating',
      points: [
        { label: '9–10a', value: 9 },
        { label: '10–11a', value: 9 },
        { label: '1–2p', value: 6 },
        { label: '2:30–4p', value: 4, highlight: true },
        { label: '4–5p', value: 6 },
      ],
    },
    accessibleDescription:
      'Bar chart of average focus scores by hour showing peak 9/10 in the morning (9-11 AM), dipping to 4/10 from 2:30 to 4 PM, and rising to 6/10 from 4 to 5 PM.',
    hints: [
      'Save peak analytical power for high-judgment, complex work.',
      'Low-stakes mechanical housekeeping runs reliably even during a mid-afternoon dip.',
      'Look at the bar highlighted at 4/10.',
    ],
  },
  {
    id: 'tm-p42',
    skillSlug: 'time-management',
    conceptSlug: 'energy-management',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pre-Briefing Midday Fog Recovery',
    scenario:
      'It is 1:15 PM after four straight morning hours at your desk. You have skipped lunch, feel mentally foggy, and face a high-stakes client budget review at 2:00 PM.',
    prompt: 'Which 30-minute reset gives you the sharpest, steadier focus for the 2:00 PM review?',
    questionType: 'situational_judgment',
    options: [
      'Skip eating again, chug two energy shots, and scroll social feeds until 1:58 PM',
      'Eat a balanced quick lunch, drink water, take a brisk 10-minute walk away from screens, then spend 5 minutes reviewing your top three talking points',
      'Start answering difficult unrelated emails rapidly to force adrenaline up',
      'Stay slumped in front of spreadsheets hoping fog clears on its own',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: '45-Minute Pre-Review Window (1:15 PM – 2:00 PM)',
      horizonLabel: '45 Minutes Available',
      items: [
        { label: 'Current State: Foggy / No Lunch', window: '1:15 PM', priority: 'high', startPct: 0, spanPct: 15 },
        { label: 'Reset Window', window: '1:15 – 1:45 PM', priority: 'medium', startPct: 15, spanPct: 50 },
        { label: 'Prep & Join Review', window: '1:45 – 2:00 PM', priority: 'critical', startPct: 65, spanPct: 35 },
      ],
    },
    accessibleDescription:
      'Timeline of a 45-minute window from 1:15 PM to 2:00 PM showing foggy energy, a 30-minute reset window, and final prep before the client budget review.',
    hints: [
      'Physical fuel, hydration, and brief daylight movement restore cognitive clarity.',
      'Doom-scrolling increases mental fatigue rather than resting attention.',
      'Five calm minutes on core talking points beats anxious cramming.',
    ],
  },
  {
    id: 'tm-p43',
    skillSlug: 'time-management',
    conceptSlug: 'energy-management',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Clinic Nurse Day-Shift Pacing',
    scenario:
      'A charge nurse designs her 8-hour shift around energy sustainability. She handles: complex medication reconciliations (highest cognitive accuracy needed), a brisk 15-minute screen-free meal/walk break, standard supply-cabinet restock tallies (low cognitive load), and routine patient discharge checklist confirmations.',
    prompt: 'Order these four shift blocks from morning PEAK (top) to end-of-shift LOW LOAD (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Complete routine supply-cabinet restock tallies',
      'Perform complex medication reconciliations while freshest',
      'Take a brisk screen-free recharge break away from the desk',
      'Confirm standard discharge checklists after resetting energy',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Energy-Aligned Shift Sequence',
      items: [
        'Complete routine supply-cabinet restock tallies',
        'Perform complex medication reconciliations while freshest',
        'Take a brisk screen-free recharge break away from the desk',
        'Confirm standard discharge checklists after resetting energy',
      ],
      constraints: [
        'Highest-risk accuracy work goes in the freshest opening window.',
        'Insert a genuine recharge break before afternoon checklists.',
        'Mechanical restock counting fits the lowest-energy closing block.',
      ],
    },
    accessibleDescription:
      'Ordering board listing four nurse shift blocks: restock tallies, medication reconciliations, recharge break, and discharge checklists.',
    hints: [
      'Place the highest-stakes cognitive task first when alertness is highest.',
      'Schedule the recharge break before tackling afternoon checklist confirmations.',
      'Leave low-risk tallies for the tired end of the shift.',
    ],
  },
  {
    id: 'tm-p44',
    skillSlug: 'time-management',
    conceptSlug: 'energy-management',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'UX Wireframe Peak vs. Slump Savings',
    scenario:
      'A UX designer notices each analytical wireframe takes 60 minutes during her morning peak (9:00–11:00 AM) compared to 90 minutes during her post-lunch slump (2:00–4:00 PM). Over a 4-week sprint, she produces 8 such wireframes.',
    prompt: 'How many total HOURS does she save across the 4-week sprint by scheduling all 8 wireframes in her morning peak instead of her afternoon slump?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Minutes per Wireframe by Time Window',
      xLabel: 'Window',
      yLabel: 'Minutes',
      seriesLabel: 'Minutes / Wireframe',
      points: [
        { label: 'Morning Peak (9–11a)', value: 60 },
        { label: 'Afternoon Slump (2–4p)', value: 90, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart comparing minutes per wireframe: 60 minutes in morning peak (9-11 AM) versus 90 minutes in afternoon slump (2-4 PM).',
    hints: [
      'Calculate the savings per single wireframe: 90 − 60 = 30 minutes.',
      'Multiply 30 minutes saved × 8 wireframes = 240 minutes.',
      'Divide 240 minutes by 60 to express the answer in hours.',
    ],
  },
  {
    id: 'tm-p45',
    skillSlug: 'time-management',
    conceptSlug: 'energy-management',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Evening Shift Student Capstone Pacing',
    scenario:
      'A graduate student works three 6-hour hospital desk shifts (Mon/Wed/Fri evenings 5–11 PM) while finishing a heavy thesis capstone. Trying to push 8 hours of dense thesis writing every Tuesday and Saturday morning leaves her exhausted and slipping deadlines.',
    prompt: 'Design a sustainable weekly energy-management plan that balances recovery after evening shifts, protects deep thesis writing, and handles low-energy admin.',
    questionType: 'short_written',
    rubricCriteria: [
      'Protects sleep/recovery windows immediately following Mon/Wed/Fri late shifts',
      'Places dense thesis writing on rested non-shift days or peak morning windows',
      'Assigns light admin/formatting or short reviews to tired post-shift or lower-energy blocks',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Weekly Rested Energy Profile (Mon–Sun, 1–10)',
      xLabel: 'Day',
      yLabel: 'Morning Energy',
      seriesLabel: 'Readiness',
      points: [
        { label: 'Mon (shift PM)', value: 7 },
        { label: 'Tue (post-shift)', value: 4 },
        { label: 'Wed (shift PM)', value: 6 },
        { label: 'Thu (post-shift)', value: 4 },
        { label: 'Fri (shift PM)', value: 6 },
        { label: 'Sat (recovery)', value: 5 },
        { label: 'Sun (rested)', value: 8 },
      ],
    },
    accessibleDescription:
      'Bar chart of weekly morning energy ratings across Mon through Sun showing dips on Tue/Thu post-shift mornings (4/10) and stronger readiness on Mon/Wed/Sun.',
    hints: [
      'Notice the pattern: mornings *after* late shifts drop to 4/10 readiness.',
      'Avoid forcing marathon 8-hour writing blocks onto recovery mornings.',
      'Use shorter capped deep-work blocks on rested mornings and save citation formatting for low-energy blocks.',
    ],
  },

  // ================= DELEGATION (tm-p46 .. tm-p50: E, M, M, H, H) =================
  {
    id: 'tm-p46',
    skillSlug: 'time-management',
    conceptSlug: 'delegation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Sports Club Tournament Prep Bottleneck',
    scenario:
      'Two days before a campus badminton tournament, the club captain is overwhelmed buying water cups, printing score brackets, texting court rules, and confirming referee arrival times—while two dependable club members sit idle asking how to help.',
    prompt: 'Which action applies smart delegation best?',
    questionType: 'scenario_mcq',
    options: [
      'Assign bracket printing to one member and water-cup pickup to the other with exact quantities, deadlines, and a quick Friday check-in while you confirm referees',
      'Tell both volunteers to stay home because it feels faster to do everything alone',
      'Hand over the entire tournament budget card with no list or spending limit',
      'Ask both members to stand beside you watching while you finish every task yourself',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Tournament Committee Capacity',
      deadlineLabel: 'First Match: Saturday 8 AM',
      members: [
        { name: 'You', role: 'Captain', workloadPct: 98, task: 'Referees, brackets, cups, rules', status: 'overloaded' },
        { name: 'Sam', role: 'Member', workloadPct: 15, task: 'Waiting for task', status: 'available' },
        { name: 'Mina', role: 'Member', workloadPct: 15, task: 'Waiting for task', status: 'available' },
      ],
    },
    accessibleDescription:
      'Tournament team board showing the captain overloaded at 98% handling four tasks while Sam and Mina are available at 15%.',
    hints: [
      'Good delegation hands off bounded, concrete tasks—not vague authority without guardrails.',
      'Keep high-trust coordination (referee sign-off) while offloading routine errands.',
      'Explicit quantities and deadlines prevent surprises.',
    ],
  },
  {
    id: 'tm-p47',
    skillSlug: 'time-management',
    conceptSlug: 'delegation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Vendor Quote Comparison Handoff',
    scenario:
      'You want to delegate comparing three catering quotes for an office summit to a capable junior coordinator. Simply forwarding three PDFs and writing "Handle this" risks wrong criteria and wasted revisions.',
    prompt: 'Which delegation brief sets the coordinator up for success on the first pass?',
    questionType: 'situational_judgment',
    options: [
      'Forward the PDFs with "Pick the best one soon" and review it strictly the night before the event',
      'Provide the headcount, dietary constraints, budget ceiling, a 1-page comparison table goal, and a Wednesday 2:00 PM check-in before final sign-off',
      'Stay quiet until they guess the format, then redo the whole comparison yourself on Thursday',
      'Require them to message you for permission after reading every single email line',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Delegation Approach Comparison',
      deadlineLabel: 'Vendor Lock: Thursday',
      tradeOffs: [
        { label: 'Vague dump ("Handle this")', impact: 'High rework and misaligned budget choices', risk: 'high' },
        { label: 'Clear brief + decision boundary', impact: 'Coordinator builds ownership; clean first draft', risk: 'low' },
      ],
    },
    accessibleDescription:
      'Trade-off board contrasting a vague task dump (high rework risk) against a clear delegation brief with constraints, output format, and check-in.',
    hints: [
      'Strong delegation specifies: outcome, constraints, decision boundary, and check-in time.',
      'Avoid both extremes—neither abandoning them nor micromanaging every line.',
      'A mid-week check-in catches misalignments cheaply.',
    ],
  },
  {
    id: 'tm-p48',
    skillSlug: 'time-management',
    conceptSlug: 'delegation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Clinic Manager: Delegate vs. Retain',
    scenario:
      'A clinic manager is freeing 6 hours a week to mentor staff and improve patient flow. She reviews four recurring responsibilities to decide which can safely move to trained coordinators with clear checklists.',
    prompt: 'Select ALL responsibilities that are appropriate to delegate with checklists and periodic review.',
    questionType: 'multi_select',
    options: [
      'Ordering standard waiting-room paper supplies when stock drops below the reorder line',
      'Compiling weekly appointment no-show counts into a shared spreadsheet template',
      'Delivering confidential annual performance evaluations and compensation decisions',
      'Confirming standard room-booking setups for monthly community health talks',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Weekly Manager Tasks Reviewed (14 hrs)',
      totalValue: 14,
      unit: 'hours',
      segments: [
        { label: 'Paper Reorders', amountLabel: '1.5 hrs', value: 1.5, color: '#22d3ee' },
        { label: 'No-Show Spreadsheet', amountLabel: '2.5 hrs', value: 2.5, color: '#34d399' },
        { label: 'Staff Reviews & Pay', amountLabel: '6.0 hrs', value: 6, color: '#f43f5e' },
        { label: 'Room-Booking Checks', amountLabel: '4.0 hrs', value: 4, color: '#a855f7' },
      ],
      note: 'Evaluate sensitivity, legal confidentiality, and repeatability before delegating.',
    },
    accessibleDescription:
      'Budget bar showing 14 weekly manager hours split into paper reorders (1.5h), no-show spreadsheet (2.5h), staff reviews and pay (6h), and room-booking checks (4h).',
    hints: [
      'Repeatable checklist-driven operations are strong delegation candidates.',
      'Confidential personnel, disciplinary, and pay decisions stay with the manager.',
      'Three of the four tasks can be handed off cleanly.',
    ],
  },
  {
    id: 'tm-p49',
    skillSlug: 'time-management',
    conceptSlug: 'delegation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Legal Aid Intake Screening Handoff',
    scenario:
      'A senior legal aid attorney delegates initial tenant-rights intake screening to a trained paralegal while remaining accountable for case acceptance.',
    prompt: 'Order these five delegation steps from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Give specific feedback after the first batch and adjust screening criteria if needed',
      'Define the screening checklist, red-flag escalation rules, and weekly deadline',
      'Hold a quick first-batch spot-check review before accepting cases',
      'Walk through two sample intakes together to align expectations',
      'Choose a trained paralegal whose workload can absorb the screening block',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Accountable Delegation Lifecycle',
      items: [
        'Give specific feedback after the first batch and adjust screening criteria if needed',
        'Define the screening checklist, red-flag escalation rules, and weekly deadline',
        'Hold a quick first-batch spot-check review before accepting cases',
        'Walk through two sample intakes together to align expectations',
        'Choose a trained paralegal whose workload can absorb the screening block',
      ],
      constraints: [
        'Select the right person with capacity before aligning on checklist details.',
        'Written checklist and red-flag rules come before walking through sample intakes.',
        'Spot-check the first batch before closing the loop with coaching feedback.',
      ],
    },
    accessibleDescription:
      'Ordering board with five legal aid delegation steps: pick the right paralegal, define checklist and escalation rules, walk through sample intakes, spot-check first batch, and give feedback.',
    hints: [
      'Start with *who* has the skill and capacity.',
      'Set explicit boundaries and red-flag escalation rules before demonstrating samples.',
      'Always close delegation with a lightweight review and constructive feedback.',
    ],
  },
  {
    id: 'tm-p50',
    skillSlug: 'time-management',
    conceptSlug: 'delegation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Quarterly Rollout Net Time Reclaimed',
    scenario:
      'A rollout lead spends 20 hours each week across five tasks: strategy & risk planning (6 hrs), vendor approvals (4 hrs), weekly slide formatting (5 hrs), data entry cleanup (3 hrs), and stakeholder briefings (2 hrs). She delegates 100% of slide formatting and data entry cleanup to two coordinators, spending 1.5 hours total each week to brief them and review finished drafts.',
    prompt: 'How many NET hours does she reclaim each week after subtracting her briefing and review time?',
    questionType: 'numerical',
    numericUnit: 'hours',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Rollout Lead Weekly Time (20 hrs)',
      totalValue: 20,
      unit: 'hours',
      segments: [
        { label: 'Strategy & Risk', amountLabel: '6 hrs', value: 6, color: '#22d3ee' },
        { label: 'Vendor Approvals', amountLabel: '4 hrs', value: 4, color: '#a855f7' },
        { label: 'Slide Formatting (delegated)', amountLabel: '5 hrs', value: 5, color: '#34d399' },
        { label: 'Data Cleanup (delegated)', amountLabel: '3 hrs', value: 3, color: '#f59e0b' },
        { label: 'Stakeholder Briefings', amountLabel: '2 hrs', value: 2, color: '#64748b' },
      ],
      note: 'Remember to subtract her 1.5 hrs/week briefing and review overhead from delegated hours.',
    },
    accessibleDescription:
      'Budget bar of 20 weekly hours: 6 hrs strategy, 4 hrs vendor approvals, 5 hrs delegated slide formatting, 3 hrs delegated data cleanup, and 2 hrs stakeholder briefings.',
    hints: [
      'Sum the two delegated tasks: 5 + 3 = 8 gross hours handed off.',
      'Subtract her weekly briefing and review overhead: 8 − 1.5.',
      'Notice net time reclaimed accounts for real oversight cost.',
    ],
  },
];
