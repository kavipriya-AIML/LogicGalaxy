import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Problem Solving practice questions (ps-p01 .. ps-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const PROBLEM_SOLVING_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= ROOT CAUSE (p01 .. p05) =================
  'ps-p01': {
    questionId: 'ps-p01',
    questionType: 'scenario_mcq',
    correctOption: 'Log van cabin temperature and door-open duration at each stop along the route',
    explanation: 'Because spoilage spikes only at Stop 4, the baking batch itself is unlikely to be the cause. Tracking temperature drift and door-open time tests the transit condition that changes between Stops 1 and 4.',
    reasoningSteps: [
      'Notice the fault is isolated to the final stop (18% vs. 2–3% earlier).',
      'Rule out batch-wide changes like oven temperature or box size that would impact all four cafés.',
      'Measure refrigeration stability and door-open duration along the route to gather direct evidence.',
    ],
    partialOptions: {
      'Lower the baking oven temperature across every recipe starting tomorrow': 'Changes all four stops without confirming a baking issue first.',
    },
  },
  'ps-p02': {
    questionId: 'ps-p02',
    questionType: 'multi_select',
    correctOption: 'Count trigger points, inspect scanner glass & receipt capacity, and compare oversized Saturday items',
    correctOptions: [
      'Count whether jams trigger mostly at receipt printing, barcode scanning, or the bagging scale',
      'Inspect barcode scanner glass and receipt-roll capacity during Saturday peak hours',
      'Compare Saturday checkout logs for oversized children\'s books or thicker return stacks',
    ],
    explanation: 'Good root-cause checks pinpoint which subsystem fails and what changes under Saturday load. Repainting walls improves appearance without explaining kiosk halts.',
    reasoningSteps: [
      'Break the kiosk into its three mechanical/sensor subsystems before fixing anything.',
      'Check Saturday-specific consumables and high-volume borrowing patterns.',
      'Exclude cosmetic lobby updates unrelated to kiosk operation.',
    ],
  },
  'ps-p03': {
    questionId: 'ps-p03',
    questionType: 'ordering',
    correctOption: 'Record symptom details → Confirm affected wings → Inspect branch valve & filter → Flush & schedule checks',
    correctOrder: [
      'Record symptom details: flow rate at emitters vs. main pump gauge reading',
      'Confirm whether the pressure drop is isolated to the East Wing or all wings',
      'Inspect the branch valve and inline filter feeding the East Wing line',
      'Flush clogged filter screens and schedule routine monthly sediment checks',
    ],
    explanation: 'Disciplined root-cause analysis quantifies the symptom first, narrows scope to the affected zone, locates the exact faulty component, and ends with both a fix and preventive maintenance.',
    reasoningSteps: [
      'Start by recording concrete emitter flow and main gauge readings.',
      'Check other wings next to prove whether the drop is local or system-wide.',
      'Inspect the East Wing branch valve and filter to locate the restriction.',
      'Clear the clog and add monthly checks so sediment does not recur.',
    ],
  },
  'ps-p04': {
    questionId: 'ps-p04',
    questionType: 'situational_judgment',
    correctOption: 'Observe check-in sessions by age group, offer a fast paper/staff-assist lane, and simplify confusing tablet steps',
    explanation: 'The chart shows the spike hits patients aged 65+ sharply (13 to 34 minutes). Adding an immediate assist/paper lane protects those patients while observation identifies the exact screen friction to fix.',
    reasoningSteps: [
      'Read the segmented data: younger adults barely slowed down, while 65+ check-in nearly tripled.',
      'Provide immediate relief via an optional paper or staff-assist lane.',
      'Observe real interactions to redesign confusing tablet steps instead of blaming users or scrapping everything blindly.',
    ],
    partialOptions: {
      'Remove the tablets permanently and discard the vendor subscription today': 'Relieves the immediate slowdown but throws away a tool that works smoothly for many younger patients before diagnosing fixable UI friction.',
    },
  },
  'ps-p05': {
    questionId: 'ps-p05',
    questionType: 'short_written',
    correctOption: 'Segment error logs by shift, SKU location, and error type; run a controlled single-change reversal on one lane while shipping continues; track whether error rate returns to baseline.',
    explanation: 'When three changes launch at once, separating logs and testing one isolated reversal on a single zone keeps operations running while proving which factor caused the surge.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Segments error data across overlapping changes',
        keywords: ['log', 'logs', 'shift', 'day', 'night', 'sku', 'rack', 'font', 'label', 'error type', 'segment', 'split', 'compare', 'timeline', 'monday', 'tuesday'],
        weight: 35,
      },
      {
        label: 'Tests one variable at a time without halting shipping',
        keywords: ['one at a time', 'single', 'revert', 'lane', 'pilot', 'subset', 'sample', 'control', 'isolate', 'without stopping', 'keep shipping', 'running'],
        weight: 35,
      },
      {
        label: 'Measures error rate against baseline to verify',
        keywords: ['measure', 'metric', 'baseline', 'rate', 'drop', 'return', 'verify', 'confirm', 'track', 'compare', 'before', 'after', 'percent'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Split error logs by shift (day vs. night), SKU rack location, and error type (scan mismatch vs. misread address).',
      'Revert or swap one suspect change at a time on a single packing lane so warehouse throughput continues.',
      'Track mis-ship percentage against pre-change baseline to confirm the true cause before rolling out the fix.',
    ],
    uncertaintyNote: 'Automated rubric checks look for data segmentation, isolated live testing, and baseline verification. Multiple structured troubleshooting plans can be valid.',
  },

  // ================= PRIORITIZATION (p06 .. p10) =================
  'ps-p06': {
    questionId: 'ps-p06',
    questionType: 'ordering',
    correctOption: 'Power strip for 6 employers → Volunteer badges → Second coffee urn → Crooked welcome poster',
    correctOrder: [
      'Replace a dead power strip blocking six employers from turning on demo laptops',
      'Print missing check-in badges for the 20 student volunteers arriving soon',
      'Restock a second coffee urn in the employer lounge',
      'Straighten a slightly crooked hallway welcome poster',
    ],
    explanation: 'Active blockers affecting setup and arriving volunteers come ahead of comfort extras and cosmetic fixes.',
    reasoningSteps: [
      'Six employers cannot run demos without power — highest immediate impact and blocker.',
      'Twenty volunteers need check-in badges before the T−30 briefing.',
      'A second coffee urn is a nice comfort backup, while a slightly crooked poster has minimal impact.',
    ],
  },
  'ps-p07': {
    questionId: 'ps-p07',
    questionType: 'scenario_mcq',
    correctOption: 'Replace a worn rear brake cable on a dock-ready commuter bike',
    explanation: 'Safety defects on bikes entering the 5 PM commuter rush carry the highest risk and urgency compared with paint, stickers, or next-week bell upgrades.',
    reasoningSteps: [
      'Check safety first: a failing brake cable puts active riders at risk of collision.',
      'Check urgency: commuter demand peaks at 5 PM, whereas the spare frame and reserved bike can wait.',
      'Prioritize the brake repair over cosmetic or preference tweaks.',
    ],
  },
  'ps-p08': {
    questionId: 'ps-p08',
    questionType: 'multi_select',
    correctOption: 'Perishability/spoilage, unmet family demand, and chilled temperature safety limits',
    correctOptions: [
      'Time sensitivity and spoilage risk (fresh produce and dairy vs. dry cans)',
      'Unmet family demand for staple items currently out of stock',
      'Food-safety temperature limits for chilled goods waiting on the loading dock',
    ],
    explanation: 'With chilled dairy at 18% stock and fresh produce at 25% stock, urgency and perishability point directly to chilled crates first. Cardboard brightness carries zero operational value.',
    reasoningSteps: [
      'Use shelf-stock data: dairy and produce are critically low compared with dry staples.',
      'Account for food-safety temperature limits on the loading dock.',
      'Ignore surface traits like bright crate labels.',
    ],
  },
  'ps-p09': {
    questionId: 'ps-p09',
    questionType: 'situational_judgment',
    correctOption: 'Clear the fire-exit sensor first for safety approval, recalibrate the touchscreen next, log the audio typo for patch, and defer brochure rack spacing',
    explanation: 'A fire-exit fault is a safety and compliance blocker that can halt opening entirely. Core interactive exhibits rank next, followed by minor copy patches and non-critical retail layout.',
    reasoningSteps: [
      'Place legal/life-safety blockers at the top regardless of how small the fix seems.',
      'Restore core visitor experience (interactive touchscreen) ahead of minor text corrections.',
      'Defer low-impact gift-shop adjustments until critical tasks clear.',
    ],
  },
  'ps-p10': {
    questionId: 'ps-p10',
    questionType: 'ordering',
    correctOption: 'Clear exit lane → Hospital bus safety → Commuter rail feeder → Lost-umbrella emails → Garage bay paint',
    correctOrder: [
      'Clear and salt the single depot exit lane blocking all buses from leaving',
      'Inspect brake and heater systems on buses serving the hospital route',
      'Restore the peak-hour commuter feeder line connecting to the rail station',
      'Reply to non-urgent lost-umbrella emails from two days ago',
      'Touch up faded bay-number paint inside the maintenance garage',
    ],
    explanation: 'First clear the shared exit bottleneck so any bus can leave. Next protect critical hospital access, then high-volume commuter transit, leaving admin messages and cosmetic bay paint for last.',
    reasoningSteps: [
      'Clearing the sole exit lane unblocks every downstream route simultaneously.',
      'Hospital shift access carries life-critical urgency before general rail commuters.',
      'Two-day-old lost-item emails outrank purely cosmetic bay-number painting.',
    ],
  },

  // ================= TRADE-OFFS (p11 .. p15) =================
  'ps-p11': {
    questionId: 'ps-p11',
    questionType: 'scenario_mcq',
    correctOption: 'A 3-item menu trades variety for faster throughput, fewer ingredients, and lower mistake rates',
    explanation: 'Under tight two-person peak demand, narrowing the menu speeds service (35s vs. 110s), cuts waste, and lowers errors — at the cost of offering fewer custom choices.',
    reasoningSteps: [
      'Identify both sides of the choice: what improves and what is given up.',
      'Compare order speed (35s vs. 110s) for 300 guests in a 3-hour window.',
      'Reject options claiming variety comes free or menu size does not affect speed.',
    ],
  },
  'ps-p12': {
    questionId: 'ps-p12',
    questionType: 'situational_judgment',
    correctOption: 'Pay to verify the two names tomorrow morning so permanent printed records stay accurate, and cut one optional color insert to stay on budget',
    explanation: 'Printed yearbooks are permanent, so misspelling student names carries high lasting harm. Offsetting the missed discount by trimming an optional insert preserves both accuracy and budget.',
    reasoningSteps: [
      'Weigh permanent reputational harm of wrong names against a one-time 12% discount.',
      'Check the timeline: verification finishes hours before standard print lock.',
      'Find a creative offset (cutting one optional insert) rather than accepting bad data or canceling the project.',
    ],
  },
  'ps-p13': {
    questionId: 'ps-p13',
    questionType: 'scenario_mcq',
    correctOption: 'Choose Bank B because 8 hours covers typical outages with a safety margin without starving funds for maintenance',
    explanation: 'Bank B exceeds the 6-hour average outage with a 2-hour buffer at a sustainable cost. Bank A fails mid-outage, and Bank C doubles spending unnecessarily.',
    reasoningSteps: [
      'Benchmark every option against the real operational requirement (6 hours average).',
      'Reject Bank A for leaving a dangerous 3.5-hour gap.',
      'Reject Bank C for overspending well past diminishing returns when clinic funds have competing needs.',
    ],
  },
  'ps-p14': {
    questionId: 'ps-p14',
    questionType: 'multi_select',
    correctOption: 'Schedule certainty vs. rental cost, natural ambience vs. control, and fatigue/moisture risk vs. setup hours',
    correctOptions: [
      'Guaranteed schedule certainty indoors vs. extra stage rental reducing post-production funds',
      'Authentic natural ambience outdoors vs. controlled lighting and audio indoors',
      'Lower crew fatigue and equipment moisture risk indoors vs. higher upfront setup hours',
    ],
    explanation: 'Every real production trade-off pairs tangible benefits with real costs across schedule, budget, craft, and crew safety. Award wins can never be guaranteed by renting a stage.',
    reasoningSteps: [
      'Check each option to verify it honestly weighs both an upside and a downside.',
      'Include budget/schedule, creative look/audio, and crew/equipment risk.',
      'Exclude exaggerated claims like guaranteed international awards.',
    ],
  },
  'ps-p15': {
    questionId: 'ps-p15',
    questionType: 'short_written',
    correctOption: 'Convert 1–2 peak runs to express instead of all 3 (or keep staggered local coverage), compare aggregate minutes saved against fairness to the 900 local riders, notify riders early, and review post-launch ridership data.',
    explanation: 'Strong trade-off recommendations weigh both aggregate benefit (4,200 × 14 = 58,800 min saved vs. 900 × 8 = 7,200 min lost) and fairness to smaller towns, then propose a compromise with transparent monitoring.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Weighs downtown time savings against local wait impact',
        keywords: ['4,200', '4200', '900', '14', '8', 'total', 'aggregate', 'downtown', 'intermediate', 'local', 'fair', 'equity', 'balance', 'trade-off', 'tradeoff', 'minutes'],
        weight: 35,
      },
      {
        label: 'Proposes a proportional compromise or mitigation',
        keywords: ['one', 'two', '1', '2', 'partial', 'stagger', 'hybrid', 'alternate', 'shuttle', 'keep', 'express', 'pilot', 'trial', 'compromise', 'soften'],
        weight: 35,
      },
      {
        label: 'Mentions rider communication or post-change review',
        keywords: ['communicate', 'notice', 'alert', 'schedule', 'explain', 'feedback', 'review', 'monitor', 'measure', 'data', 'ridership', 'adjust'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Quantify the asymmetry: 4,200 commuters saving 14 minutes vastly exceeds 900 riders losing 8 minutes, yet local riders still deserve fair access.',
      'Recommend a partial compromise (e.g., 1–2 express runs during peak rather than all 3) to capture most gains while limiting concentrated waits.',
      'Give clear advance notice and monitor real ridership and satisfaction after 30 days.',
    ],
    uncertaintyNote: 'Written trade-off answers are graded on balancing total impact with fairness, proposing mitigation, and planning follow-up review.',
  },

  // ================= RISK MITIGATION (p16 .. p20) =================
  'ps-p16': {
    questionId: 'ps-p16',
    questionType: 'scenario_mcq',
    correctOption: 'Hold a high-school auditorium backup reservation, set a clear noon decision cutoff, and alert ticket holders in advance',
    explanation: 'A low-cost venue hold plus a clear noon go/no-go rule protects delicate instruments and prevents last-minute chaos without prematurely canceling a mostly dry event.',
    reasoningSteps: [
      'Assess probability (35% is meaningful) and impact (water damages costly wooden instruments).',
      'Avoid ignoring the forecast or canceling over a 65% dry probability.',
      'Pair a concrete backup venue with an explicit decision deadline and guest notification.',
    ],
  },
  'ps-p17': {
    questionId: 'ps-p17',
    questionType: 'multi_select',
    correctOption: 'Safety perimeter, two-person pre-flight checklist, and tested backup igniter',
    correctOptions: [
      'Mark a clear safety perimeter and confirm it is empty before every countdown',
      'Walk through a written pre-flight checklist with a second teammate verifying each item',
      'Pack one tested backup igniter in case the first fails to fire cleanly',
    ],
    explanation: 'Physical clearance, peer-verified checklists, and cheap redundant ignition parts prevent severe hazards and aborted tests. Skipping wind checks relies on dangerous guesswork.',
    reasoningSteps: [
      'Separate active risk controls from complacency.',
      'Checklists catch human misses; perimeters protect bystanders; backup igniters remove a common single point of failure.',
      'Reject assuming prior calm weather repeats today.',
    ],
  },
  'ps-p18': {
    questionId: 'ps-p18',
    questionType: 'ordering',
    correctOption: 'Audit stock days → Split backup order → Review clinical alternatives → Add secondary distributor contract',
    correctOrder: [
      'Audit exact days-of-supply on hand and flag affected prescriptions this week',
      'Place a split backup order with an alternate wholesaler to cover the gap',
      'Review therapeutic alternatives with physicians in case deliveries slip past Day 7',
      'Add a secondary approved distributor contract so one vendor cannot stall stock again',
    ],
    explanation: 'Effective disruption response starts with accurate inventory visibility, acts immediately on short-term backup stock, aligns clinical contingencies, and finishes with long-term vendor diversification.',
    reasoningSteps: [
      'Confirm actual shelf supply before ordering blindly.',
      'Close the immediate Day 8–10 gap via alternate sourcing.',
      'Brief physicians on safe clinical backups if shipments slip further.',
      'Convert the emergency lesson into a permanent secondary contract.',
    ],
  },
  'ps-p19': {
    questionId: 'ps-p19',
    questionType: 'situational_judgment',
    correctOption: 'Move extra water pallets and electrolyte packets to stations at km 4 and km 7, add shade tents, and brief runners on heat pacing',
    explanation: 'Pre-staging added hydration, shade, and early heat guidance ahead of race morning addresses the sudden +7°C forecast proportionally and safely.',
    reasoningSteps: [
      'Recognize a 7°C jump dramatically raises dehydration and heat-illness risk.',
      'Combine supply readiness (extra pallets/electrolytes), physical relief (shade), and prevention (pacing alerts).',
      'Reject reactive waiting until runners collapse mid-course.',
    ],
  },
  'ps-p20': {
    questionId: 'ps-p20',
    questionType: 'scenario_mcq',
    correctOption: 'Split critical reserve stock with a partner clinic across town and add automated remote temperature alerts plus routine generator load tests',
    explanation: 'Geographic separation eliminates single-site dependence without building a second warehouse, while alerts and load tests catch cooling or generator failures before spoilage occurs.',
    reasoningSteps: [
      'Spot the shared failure mode: one room, one site, one generator.',
      'Reject a second room sharing the same generator or unvalidated kitchen fridges.',
      'Combine distributed reserves with early warning alerts and regular backup testing.',
    ],
  },

  // ================= DECOMPOSITION (p21 .. p25) =================
  'ps-p21': {
    questionId: 'ps-p21',
    questionType: 'scenario_mcq',
    correctOption: 'Divide into four tracks: Venue & Power, Team Registration & Schedule, Rules & Judging, and Hospitality/Safety',
    explanation: 'Grouping work into four clean, non-overlapping tracks lets sub-teams plan in parallel with clear ownership and zero duplicated chaos.',
    reasoningSteps: [
      'Break a large vague event into cohesive functional areas.',
      'Check that each track can progress mostly independently with clear boundaries.',
      'Avoid single-person overload or flat 50-item unsorted lists.',
    ],
  },
  'ps-p22': {
    questionId: 'ps-p22',
    questionType: 'ordering',
    correctOption: 'Site approval & budget → Bins & signage prep → 2-week volunteer pilot → Weekly steady tracking',
    correctOrder: [
      'Confirm host site approval, budget, and local waste-handling rules',
      'Procure sealed bins, post accepted-item guides, and assign drop-off hours',
      'Run a 2-week pilot with 15 volunteer households and adjust bin signage',
      'Track weekly bin weight and contamination notes during steady open access',
    ],
    explanation: 'Sequential decomposition clears approvals first, builds physical readiness next, validates with a small pilot, and then transitions to ongoing operational metrics.',
    reasoningSteps: [
      'Never buy bins before confirming site approval and local rules.',
      'Prepare hardware and signage before inviting pilot households.',
      'Use pilot feedback to refine instructions prior to open steady tracking.',
    ],
  },
  'ps-p23': {
    questionId: 'ps-p23',
    questionType: 'multi_select',
    correctOption: 'Waste audit, dietary-request interviews, and supplier dish costing',
    correctOptions: [
      'Audit the last 30 days of kitchen waste to list the top 5 spoiled ingredients',
      'Interview waitstaff to collect the 5 most frequent customer dietary requests',
      'Cost out 3 candidate seasonal dishes using suppliers already approved',
    ],
    explanation: 'Each selected sub-problem has a clear boundary, concrete deliverable, and independent owner. "Fix the entire restaurant business" is too vague to assign or verify.',
    reasoningSteps: [
      'Verify each task produces a measurable, concrete output by Friday.',
      'Check that teammates can execute them without waiting on each other first.',
      'Reject open-ended wishes lacking scope or completion criteria.',
    ],
  },
  'ps-p24': {
    questionId: 'ps-p24',
    questionType: 'scenario_mcq',
    correctOption: 'It exposes which exact handoff is stalled so team members can unblock bottlenecks instead of guessing',
    explanation: 'Breaking an opaque task into ordered milestones turns "still working on it" into visible status, exposing exactly whether scripting, recording, editing, or review is delayed.',
    reasoningSteps: [
      'Compare tracking one giant lump vs. five distinct stage checkpoints.',
      'Notice checkpoints do not eliminate real work — they reveal delays early.',
      'Choose the explanation centered on bottleneck visibility and handoffs.',
    ],
  },
  'ps-p25': {
    questionId: 'ps-p25',
    questionType: 'short_written',
    correctOption: 'Split recycling contamination into three tailored tracks: (1) Apartments (chute signage/bag rules, tracked by % bag rejection), (2) Schools (cafeteria sorting stations, tracked by daily contamination audits), and (3) Curbside homes (feedback tags on bins, tracked by route contamination %).',
    explanation: 'Each setting faces a different physical behavior barrier, so effective decomposition pairs distinct sub-problems with setting-specific metrics instead of one city-wide average.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Splits into 3 distinct sub-problems/settings',
        keywords: ['apartment', 'high-rise', 'chute', 'school', 'cafeteria', 'curbside', 'home', 'house', 'three', '1.', '2.', '3.', 'segment', 'track'],
        weight: 35,
      },
      {
        label: 'Names distinct barrier or lever per sub-problem',
        keywords: ['sign', 'label', 'bin', 'sort', 'education', 'feedback', 'tag', 'rush', 'lid', 'bag', 'audit', 'station', 'habit', 'wish-cycling', 'collection'],
        weight: 30,
      },
      {
        label: 'Assigns a measurable metric to each',
        keywords: ['metric', 'percent', '%', 'rate', 'rejection', 'weight', 'audit', 'score', 'count', 'weekly', 'monthly', 'track', 'contamination', 'measure'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Decompose the city-wide 29% average into apartments, schools, and curbside homes.',
      'Match each setting to its specific friction (shared chutes, lunch rush sorting, household wish-cycling).',
      'Attach one observable metric per stream so progress is visible independently.',
    ],
    uncertaintyNote: 'Responses may organize by setting or cross-cutting lever (signage, collection, feedback) as long as sub-problems are distinct and paired with metrics.',
  },

  // ================= EXPERIMENTATION (p26 .. p30) =================
  'ps-p26': {
    questionId: 'ps-p26',
    questionType: 'scenario_mcq',
    correctOption: 'Run the bestseller window for two matching weeks and the local-author window for the next two matching weeks while counting daily entries',
    explanation: 'Changing only the display across two matching day-of-week spans controls for weekday vs. weekend traffic swings and isolates the display\'s real impact.',
    reasoningSteps: [
      'Spot in the baseline chart that Fri–Sun traffic nearly doubles Mon–Tue.',
      'Isolate one variable: never bundle coupon sales or door repainting with the window test.',
      'Collect objective entry counts instead of relying on one customer\'s opinion.',
    ],
  },
  'ps-p27': {
    questionId: 'ps-p27',
    questionType: 'multi_select',
    correctOption: 'Before/after waste weights, satisfaction guardrail check, and comparable control dining hall',
    correctOptions: [
      'Weigh food waste per diner during a baseline week and again during the pilot week',
      'Include a quick one-question satisfaction check so you catch hidden downsides',
      'Track a second comparable dining hall keeping standard trays as a control',
    ],
    explanation: 'Objective measurement, a satisfaction guardrail, and a parallel control hall filter out external noise and catch unintended harm. Changing the menu simultaneously ruins causal clarity.',
    reasoningSteps: [
      'Pair the primary outcome (waste g/diner) with a guardrail (satisfaction).',
      'Add a control hall to separate tray effects from week-to-week menu or schedule shifts.',
      'Reject introducing confounding menu changes during the test week.',
    ],
  },
  'ps-p28': {
    questionId: 'ps-p28',
    questionType: 'ordering',
    correctOption: 'Form hypothesis → Random 2-week split test → Compare metrics → Decide rollout/iterate/revert',
    correctOrder: [
      'Form a clear hypothesis: 10-min alerts cut missed buses without spiking opt-outs',
      'Randomly split volunteer riders into 5-min control vs. 10-min test for two weeks',
      'Compare missed-bus taps and notification opt-out rates between both groups',
      'Decide whether to roll out 10-min alerts, iterate on timing, or revert to 5-min',
    ],
    explanation: 'A disciplined experiment defines the testable claim first, runs a fair controlled split test, analyzes both target and guardrail metrics, and decides based on results.',
    reasoningSteps: [
      'State the hypothesis and success/guardrail signals before launching.',
      'Run the randomized 5-min vs. 10-min test window.',
      'Compare both groups once data is complete, then choose rollout, tuning, or rollback.',
    ],
  },
  'ps-p29': {
    questionId: 'ps-p29',
    questionType: 'situational_judgment',
    correctOption: 'Combine cyclist counts, crash/near-miss logs, and delivery-zone usage data, then test a revised design adding one timed loading bay',
    explanation: 'Trials exist to surface real-world friction so designs improve iteratively. Pairing safety and usage evidence with a targeted loading-bay adjustment preserves cyclist gains while helping merchants.',
    reasoningSteps: [
      'Read all three indicators: strong bike lift (+22%), fewer near misses (−14%), and real loading squeeze (−20%).',
      'Avoid binary overreaction (cancel everything or ignore merchants completely).',
      'Iterate on the trial design to solve the loading constraint before permanent concrete work.',
    ],
  },
  'ps-p30': {
    questionId: 'ps-p30',
    questionType: 'short_written',
    correctOption: 'Hypothesis: 30-min drop-in slots serve more students per hour with shorter waits without lowering learning scores. Run 2-week pilot on half the slots vs. 60-min booked control. Track wait time, students served/hr, and post-session rating; adopt if wait drops ≥30% and rating stays ≥4.2/5.',
    explanation: 'A complete pilot plan connects a testable hypothesis, a fair control comparison, paired target + guardrail metrics, and a clear decision threshold set before launch.',
    minWords: 18,
    rubricCriteria: [
      {
        label: 'States testable hypothesis comparing 30-min vs. 60-min slots',
        keywords: ['hypothesis', 'if', 'predict', '30', '60', 'drop-in', 'booked', 'wait', 'faster', 'more students', 'reduce', 'increase', 'improve'],
        weight: 30,
      },
      {
        label: 'Defines control vs. pilot comparison structure',
        keywords: ['control', 'pilot', 'group', 'compare', 'half', 'split', 'two weeks', '2 weeks', '2-week', 'subject', 'course', 'baseline', 'keep'],
        weight: 35,
      },
      {
        label: 'Specifies metrics and concrete adoption threshold',
        keywords: ['metric', 'measure', 'rating', 'satisfaction', 'throughput', 'wait', 'threshold', 'adopt', 'roll out', 'stop', 'revert', '%', 'target', 'at least', 'if'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'State one crisp testable hypothesis predicting both upside and guardrail.',
      'Compare a pilot subset (30-min drop-in) against a matched control (60-min booked) over the 2-week window.',
      'Pre-commit to exact metrics and a numeric cutoff to adopt, adjust, or stop.',
    ],
    uncertaintyNote: 'Automated rubric checks verify hypothesis, control/pilot structure, and measurable decision criteria. Exact target thresholds depend on local baseline volume.',
  },

  // ================= DECISION MATRIX (p31 .. p35) =================
  'ps-p31': {
    questionId: 'ps-p31',
    questionType: 'scenario_mcq',
    correctOption: 'So members cannot secretly inflate weights afterward to favor a room they already picked',
    explanation: 'Agreeing on weights before scoring keeps priorities honest and prevents motivated reasoning once option scores appear.',
    reasoningSteps: [
      'Separate defining what matters (weights) from judging how options perform (scores).',
      'Locking weights first prevents shifting goalposts to justify a personal favorite.',
      'Weighting never guarantees equal totals or removes physical checks.',
    ],
  },
  'ps-p32': {
    questionId: 'ps-p32',
    questionType: 'scenario_mcq',
    correctOption: 'Pick Oven A because it leads on the heavily weighted morning throughput and still scores solidly on energy',
    explanation: 'Weighted totals: Oven A = 9(0.5) + 8(0.3) + 6.5(0.2) = 8.20; Oven B = 7(0.5) + 8(0.3) + 7.5(0.2) = 7.40; Oven C = 5(0.5) + 7(0.3) + 9.5(0.2) = 6.50. Oven A wins decisively under the stated priorities.',
    reasoningSteps: [
      'Apply weights 0.5, 0.3, and 0.2 to every oven\'s raw scores.',
      'Compute totals: Oven A = 8.2, Oven B = 7.4, Oven C = 6.5.',
      'Reject choosing solely on price (20% weight) or ignoring weights entirely.',
    ],
  },
  'ps-p33': {
    questionId: 'ps-p33',
    questionType: 'multi_select',
    correctOption: 'Clear 1–5 anchors, independent scoring first, and separating pass/fail requirements',
    correctOptions: [
      'Define clear 1–5 scoring anchors (what earns a 1 vs. a 5) before reviewing demos',
      'Have each reviewer score independently first, then compare large score gaps openly',
      'Document mandatory pass/fail requirements separately from weighted preference criteria',
    ],
    explanation: 'Explicit anchors, independent evaluation, and separate must-have gates keep matrix comparisons fair and defensible. Letting a vendor set weights destroys impartiality.',
    reasoningSteps: [
      'Filter out deal-breaking non-compliant vendors using pass/fail gates first.',
      'Standardize scoring scales with clear written anchors.',
      'Collect scores independently to reduce anchoring and groupthink, and exclude conflicts of interest.',
    ],
  },
  'ps-p34': {
    questionId: 'ps-p34',
    questionType: 'situational_judgment',
    correctOption: 'Surface the exact weight difference openly, tie weights back to measured room use (children\'s zone vs. silent reading hall), and consider split zones',
    explanation: 'When raw scores match, the disagreement is actually about context and priorities. Tying weights to distinct room purposes enables practical solutions like durable tile in busy zones and quiet cork in reading halls.',
    reasoningSteps: [
      'Recognize both members agree on the factual raw scores; only weights differ.',
      'Anchor weights to objective room function instead of arguing preferences in circles.',
      'Check whether split flooring zones satisfy both priorities better than a single compromise.',
    ],
  },
  'ps-p35': {
    questionId: 'ps-p35',
    questionType: 'scenario_mcq',
    correctOption: 'Run a sensitivity check and verify Site A\'s permit timeline with the city first, because a small estimate change flips the winner',
    explanation: 'Site A leads by just 0.2 points solely on an uncertain estimate. When a plausible drop (9 → 5) pushes Site A below Site B (7.0 vs. 7.6), verifying the assumption prevents an expensive lease mistake.',
    reasoningSteps: [
      'Inspect margin of victory (0.2 pts) relative to input uncertainty.',
      'Test the downside case: Site A falls to 7.0 while Site B holds steady at 7.6.',
      'Verify the uncertain permit fact with the city before committing to a 5-year lease.',
    ],
  },

  // ================= TROUBLESHOOTING (p36 .. p40) =================
  'ps-p36': {
    questionId: 'ps-p36',
    questionType: 'ordering',
    correctOption: 'Check handheld power/mute/battery → Check receiver signal bars → Check mixer channel fader/mute → Swap to wired backup',
    correctOrder: [
      'Check the mic power switch, mute button, and battery indicator on the handheld unit',
      'Verify the wireless mic receiver shows audio signal bars when someone speaks',
      'Confirm the specific mic channel fader and mute toggle on the mixing board',
      'Swap in the backup wired microphone connected to a spare mixer channel',
    ],
    explanation: 'Because background music plays fine, the speakers and main amp already work. Tracing the mic signal sequentially from transmitter → receiver → mixer isolates the dead link in seconds before executing the wired fallback.',
    reasoningSteps: [
      'Skip known-good main speakers/amp since background music already plays.',
      'Start at the signal source (handheld mic switch, mute, battery).',
      'Trace downstream to receiver RF/audio bars, then mixer channel fader/mute.',
      'Use the backup wired mic if those fast checks do not restore sound.',
    ],
  },
  'ps-p37': {
    questionId: 'ps-p37',
    questionType: 'scenario_mcq',
    correctOption: 'Check what electrical load switches on at midnight near Tank 2 and swap probes with Tank 1 to test if the spike follows the probe or the location',
    explanation: 'The manual strip confirms the water itself is pH 6.1, so the alarm is a false reading. Swapping probes alongside checking scheduled midnight relays separates a failing probe from local electrical interference.',
    reasoningSteps: [
      'Trust the independent strip test: do not add acid to safe 6.1 water.',
      'Use the exact midnight timestamp as a strong clue for scheduled relays or lights.',
      'Perform a probe-swap test to distinguish sensor fault from location/cable noise.',
    ],
  },
  'ps-p38': {
    questionId: 'ps-p38',
    questionType: 'multi_select',
    correctOption: 'Check belt tension/pulleys, print a small calibration cube, and test a known-good sliced file',
    correctOptions: [
      'Check X/Y belt tension and loose pulley set-screws for slipping under fast moves',
      'Print a small calibration cube and watch whether shifting occurs at a repeatable height',
      'Test a previously known-good sliced file to rule out a corrupted export',
    ],
    explanation: 'These three checks isolate mechanical slip, geometric repeatability, and file corruption separately. Changing speed, bed heat, and nozzle all together destroys diagnostic clarity.',
    reasoningSteps: [
      'Eliminate common physical motion faults first (belts and set-screws).',
      'Reproduce cheaply on a small calibration cube instead of wasting tall filament.',
      'Compare against a known-good file to rule out slicer bugs; never change 3 settings at once.',
    ],
  },
  'ps-p39': {
    questionId: 'ps-p39',
    questionType: 'situational_judgment',
    correctOption: 'Swap the two suspect readers with low-traffic lanes, keep a handheld tap backup ready, and log timestamps/network errors before rebooting',
    explanation: 'Lane-swapping determines whether the failure follows the device or the station port/cable, logging preserves critical diagnostic evidence before rebooting wipes it, and the handheld backup protects lunch revenue.',
    reasoningSteps: [
      'Stop blind reboots that erase clues every weekend.',
      'Keep sales flowing with a backup tap reader instead of halting all lanes at peak.',
      'Swap lanes + record exact error codes/timestamps to prove hardware vs. network/port fault.',
    ],
  },
  'ps-p40': {
    questionId: 'ps-p40',
    questionType: 'short_written',
    correctOption: 'Since the tank is 62°C and Floor 2 works, test hypotheses between the main riser and Floor 4: (1) stuck mixing valve/cold-water cross-flow or (2) weak circulation pump/airlock/pressure drop at peak hour. Measure pipe temperatures along the Floor 4 riser, valve outlet, and faucet during both quiet and 7 AM peak hours.',
    explanation: 'Using the working Floor 2 baseline immediately narrows the search window, letting targeted temperature and pressure measurements isolate valve, airlock, or pump issues without shutting off the whole hotel.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Names 2+ plausible hypotheses specific to Floor 4',
        keywords: ['valve', 'mixing', 'pump', 'circulation', 'recirculation', 'airlock', 'pressure', 'pipe', 'riser', 'insulation', 'cross-flow', 'leak', 'block', 'clog', 'thermostat'],
        weight: 35,
      },
      {
        label: 'Proposes step-by-step measurement along tank → Floor 4 path',
        keywords: ['measure', 'check', 'temp', 'temperature', 'inlet', 'outlet', 'riser', 'floor 4', 'faucet', 'gauge', 'compare', 'floor 2', 'trace', 'off-peak', 'peak'],
        weight: 35,
      },
      {
        label: 'Isolates cleanly without disrupting unaffected floors',
        keywords: ['isolate', 'one', 'test', 'before', 'without', 'floor 2', 'quiet', 'off-peak', 'guests', 'confirm', 'narrow', 'single'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Use known-good facts (roof tank 62°C, Floor 2 hot) to eliminate tank heating failure.',
      'Form at least two targeted hypotheses affecting only Floor 4 (mixing valve/cross-flow, weak circulation pump, airlock, or peak pressure drop).',
      'Measure temperatures step by step from riser inlet through mixing valve to faucet during peak vs. quiet demand.',
    ],
    uncertaintyNote: 'Plumbing diagnoses vary; grading checks for multiple targeted hypotheses, systematic path measurement, and minimal guest disruption.',
  },

  // ================= SYSTEMS THINKING (p41 .. p45) =================
  'ps-p41': {
    questionId: 'ps-p41',
    questionType: 'scenario_mcq',
    correctOption: 'Optimizing one upstream step merely moved the bottleneck downstream to a constrained exit ramp',
    explanation: 'Theory of constraints shows that speeding up one non-limiting stage shifts the queue directly to the next narrowest constraint unless end-to-end capacity improves.',
    reasoningSteps: [
      'Trace the full corridor as a connected chain rather than isolated pieces.',
      'Doubling toll throughput pushed vehicles faster into an unchanged downtown exit ramp.',
      'End-to-end improvement requires widening or managing the downstream constraint.',
    ],
  },
  'ps-p42': {
    questionId: 'ps-p42',
    questionType: 'multi_select',
    correctOption: 'ER hallway boarding, staff burnout from overflow, and discharge-driven length of stay',
    correctOptions: [
      'Admitted patients waiting in ER hallways because upstream beds remain full',
      'Staff burnout rising as ER nurses manage overflow beds alongside new arrivals',
      'Whether discharge delays quietly lengthen total stay time across the whole hospital',
    ],
    explanation: 'Speeding ER inflow without freeing inpatient outflow turns hallway boarding and nurse overload into predictable downstream bottlenecks. Ambulance wait times do not magically vanish when beds are full.',
    reasoningSteps: [
      'Compare inflow rate (ER triage) with outflow rate (discharge paperwork).',
      'Monitor both physical queue spillover (hallway beds) and human strain (burnout).',
      'Reject impossible claims ignoring bed capacity limits.',
    ],
  },
  'ps-p43': {
    questionId: 'ps-p43',
    questionType: 'scenario_mcq',
    correctOption: 'A single narrow metric encouraged rushing calls, shifting unresolved problems into costly repeat calls',
    explanation: 'When bonuses reward only call duration, agents optimize speed by ending calls prematurely — raising total work and hurting customers via repeat callbacks (14% → 31%).',
    reasoningSteps: [
      'Read both bars together: handle time improved (8 → 3 min), yet repeat calls surged (14% → 31%).',
      'Diagnose metric gaming / Goodhart\'s law caused by lacking a quality counterweight.',
      'Pair speed metrics with first-contact resolution and customer satisfaction.',
    ],
  },
  'ps-p44': {
    questionId: 'ps-p44',
    questionType: 'situational_judgment',
    correctOption: 'Spread rewards across off-peak minutes or base them on table clearance, add a second drop-off rack, and monitor total aisle flow',
    explanation: 'A narrow 15-minute coupon window synchronized everyone into a single chute bottleneck. De-synchronizing timing while expanding chute capacity solves the system jam at its source.',
    reasoningSteps: [
      'Identify why the incentive backfired: a narrow window concentrated arrivals onto one station.',
      'Notice doubling the coupon would worsen the exact queue jam.',
      'Combine staggered incentives with added drop-off capacity and measure total flow.',
    ],
  },
  'ps-p45': {
    questionId: 'ps-p45',
    questionType: 'ordering',
    correctOption: 'Tree removal & asphalt → Solar heat rises → Higher AC use → AC waste heat amplifies street warmth',
    correctOrder: [
      'City removes mature street trees and replaces planter strips with dark asphalt parking',
      'Lost shade and darker asphalt absorb more solar energy, raising street-level temperatures',
      'Higher indoor heat pushes residents and shops to run air conditioners longer and harder',
      'Extra waste heat from air-conditioning exhaust warms the street further and stresses power lines',
    ],
    explanation: 'A reinforcing feedback loop turns one land-use change into escalating outdoor warmth, higher indoor cooling load, and exhaust waste heat that feeds straight back into street temperature.',
    reasoningSteps: [
      'Start with the physical intervention: replacing shade trees with dark asphalt.',
      'Follow the direct thermal consequence: absorbed solar energy heats the street.',
      'Link rising heat to human behavior: heavier air-conditioning use.',
      'Close the loop with amplified exhaust heat stressing both streets and power lines.',
    ],
  },

  // ================= STAKEHOLDER CONSTRAINTS (p46 .. p50) =================
  'ps-p46': {
    questionId: 'ps-p46',
    questionType: 'scenario_mcq',
    correctOption: 'Pave one half-width lane at a time between 6:00 PM and 9:30 PM while keeping a flagged emergency lane clear',
    explanation: 'Phased half-width paving keeps an unobstructed lane for ambulances, while finishing heavy machinery by 9:30 PM honors the 10 PM noise ordinance with a clean 30-minute buffer.',
    reasoningSteps: [
      'Treat both EMS access and the 10 PM noise limit as hard non-negotiable constraints.',
      'Check how phasing half the lane solves daytime and live emergency access.',
      'Confirm the 6:00–9:30 PM window stops before the legal noise cutoff.',
    ],
  },
  'ps-p47': {
    questionId: 'ps-p47',
    questionType: 'multi_select',
    correctOption: 'Live captions/transcript, landline dial-in + replay link, and large-print library packet',
    correctOptions: [
      'Provide live human captions and post a downloadable transcript afterward',
      'Offer a landline dial-in audio option plus a replay link for evening commuters',
      'Place a printed large-type summary packet at the public library desk ahead of the meeting',
    ],
    explanation: 'Each selected option directly removes a real barrier for deaf residents, commuters, or older adults without smartphones. Mobile-only tiny images exclude those audiences.',
    reasoningSteps: [
      'Map every option back to the three stated stakeholder groups.',
      'Check for digital-only assumptions that leave seniors without smartphones behind.',
      'Confirm all three groups gain practical access to both the meeting and summary.',
    ],
  },
  'ps-p48': {
    questionId: 'ps-p48',
    questionType: 'situational_judgment',
    correctOption: 'Trim lower-impact décor and switch to a simpler plated menu to protect the promised scholarship share, briefing the board transparently',
    explanation: 'Donors gave expecting a promised share to fund scholarships. Cutting discretionary event frills and briefing the board transparently keeps mission integrity and donor trust intact.',
    reasoningSteps: [
      'Separate core mission promises (scholarship share) from discretionary event extras (décor, plated tier).',
      'Avoid hiding grant cuts or surprising paid guests with retroactive fees.',
      'Act quickly inside the 14-day window with board visibility.',
    ],
  },
  'ps-p49': {
    questionId: 'ps-p49',
    questionType: 'scenario_mcq',
    correctOption: 'Adopt rotating fixed 3-day core blocks published 4 weeks ahead, backed by a small cross-trained float pool for surges',
    explanation: 'Fixed advance core schedules give nurses predictable rest blocks, while a lean cross-trained float pool absorbs unpredictable peaks without expensive last-minute overtime or coverage gaps.',
    reasoningSteps: [
      'Check all three constraints: predictability for nurses, 24/7 safety coverage, and fixed overtime cap.',
      'Eliminate options that violate rest predictability or drop weekend emergency care.',
      'Notice how separating steady baseline shifts from surge coverage satisfies everyone.',
    ],
  },
  'ps-p50': {
    questionId: 'ps-p50',
    questionType: 'short_written',
    correctOption: 'Pilot a 6-week weekend plaza using removable bollards (keeps a clear 4m fire lane), reserve timed 15-minute pickup/delivery bays on adjacent side streets (supports shopkeepers), preserve car-free plaza hours for families/cyclists, and measure foot traffic, merchant sales, and pickup wait time before making it permanent.',
    explanation: 'Balanced civic proposals avoid ignoring any stakeholder: concrete concessions protect shopkeeper access and life-safety clearance while delivering safe car-free space, evaluated via a time-boxed trial with clear metrics.',
    minWords: 20,
    rubricCriteria: [
      {
        label: 'Gives practical concession for shopkeepers (pickup/delivery)',
        keywords: ['shopkeeper', 'merchant', 'business', 'store', 'pickup', 'delivery', 'drop-off', 'curb', 'parking', 'side street', 'timed', '15', 'loading', 'morning'],
        weight: 30,
      },
      {
        label: 'Protects fire-lane access AND family/cyclist plaza space',
        keywords: ['fire', 'emergency', 'bollard', 'removable', 'lane', 'clear', 'ambulance', 'family', 'families', 'cyclist', 'bike', 'pedestrian', 'car-free', 'plaza', 'safe'],
        weight: 35,
      },
      {
        label: 'Includes trial duration and measurable review metric',
        keywords: ['trial', 'pilot', 'week', 'month', 'metric', 'measure', 'sales', 'revenue', 'foot traffic', 'survey', 'wait', 'count', 'review', 'evaluate', 'feedback'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Address every stakeholder explicitly: shopkeepers (timed side-street pickup/loading), families/cyclists (safe car-free weekend window), fire department (removable bollards keeping a 4m lane clear).',
      'Frame the decision as a reversible trial rather than an all-or-nothing permanent fight.',
      'Name measurable review metrics (foot traffic, merchant sales, pickup wait times) to decide next steps objectively.',
    ],
    uncertaintyNote: 'Civic compromises have multiple strong designs; grading checks that all three stakeholder groups receive concrete concessions alongside a measurable trial.',
  },
};
