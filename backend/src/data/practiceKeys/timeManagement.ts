import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Time Management practice questions (tm-p01 .. tm-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const TIME_MANAGEMENT_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= PRIORITIZATION (tm-p01 .. tm-p05) =================
  'tm-p01': {
    questionId: 'tm-p01',
    questionType: 'ordering',
    correctOption: 'Urgent walk-in dog → Surgery sterilization check → Next month vaccine cards → Waiting-room brochures',
    correctOrder: [
      'Prepare intake room for the urgent walk-in dog with swelling',
      'Complete sterilization check for the 1:00 PM dental surgery suite',
      'Address next month’s vaccine reminder postcards',
      'Restock waiting-room pet-care brochures',
    ],
    explanation: 'Acute patient safety always takes top priority, followed by same-day operational cutoffs, scheduled future outreach, and optional low-impact restocking.',
    reasoningSteps: [
      'Place the urgent walk-in allergic-reaction prep first because safety cannot wait.',
      'Handle the 1:00 PM dental surgery suite check second to meet its 11:30 AM deadline.',
      'Address next month’s vaccine cards before undated brochure restocking.',
    ],
  },
  'tm-p02': {
    questionId: 'tm-p02',
    questionType: 'scenario_mcq',
    correctOption: 'Bag and invoice the 40 wholesale sourdough loaves before the 6:35 AM courier arrives',
    explanation: 'Protecting a committed customer delivery with an imminent 20-minute cutoff outweighs brainstorming, social clips, and routine filing.',
    reasoningSteps: [
      'Identify the only task with a hard, imminent external deadline (6:35 AM courier).',
      'Recognize brainstorming, social reels, and filing carry no immediate deadline penalty.',
      'Focus directly on clearing the blocked wholesale dispatch.',
    ],
    partialOptions: {
      'Sit down for 15 minutes to sketch autumn pastry flavor ideas with the team': 'Good long-term thinking, yet wrong moment with a wholesale courier arriving in 20 minutes.',
    },
  },
  'tm-p03': {
    questionId: 'tm-p03',
    questionType: 'multi_select',
    correctOption: 'Repeat donor calls, segmented email update, and business matching follow-ups',
    correctOptions: [
      'Call 15 repeat major donors using a tailored thank-you script (2 hrs, est. $2,400)',
      'Send a segmented email update to past monthly supporters (1 hr, est. $1,100)',
      'Follow up on 4 warm local business matching pledges (2 hrs, est. $1,800)',
    ],
    explanation: 'Those three channels deliver $900–$1,200 per hour and total 5 hours (fitting inside the 6-hour budget), whereas footer icon tweaks yield only $17 per hour.',
    reasoningSteps: [
      'Calculate $/hour for every channel using the table.',
      'Rank Repeat Donors ($1,200/hr), Email ($1,100/hr), and Business Matches ($900/hr) far above Footer Icons ($17/hr).',
      'Confirm the top three total 5 hours, fitting cleanly inside the 6-hour window with 1 hour of buffer.',
    ],
  },
  'tm-p04': {
    questionId: 'tm-p04',
    questionType: 'situational_judgment',
    correctOption: 'Reply briefly that you are wrapping the 40-minute outage review notes and offer to deliver the seating slide by 4:00 PM today—asking them to confirm if it is more urgent than the outage',
    explanation: 'Transparent trade-off communication protects the high-risk outage deadline while respecting leadership and leaving room to re-prioritize if needed.',
    reasoningSteps: [
      'Compare risk: checkout outage notes block an imminent review, while seating slides have no deadline.',
      'Rule out dropping high-stakes work silently, ignoring the director, or multitasking poorly.',
      'State your active commitment, propose a firm later delivery time, and invite confirmation.',
    ],
  },
  'tm-p05': {
    questionId: 'tm-p05',
    questionType: 'short_written',
    correctOption: 'Spend ~2 hrs on Community Impact (45%, rough draft), ~1 hr 15 min on Budget Justification (30%, fix mismatched totals), ~30 min proofreading Training Plan (15%, already drafted), and ~15 min checking Cover Page/formatting (10%, filled template), totaling 4 hours.',
    explanation: 'Strong triage multiplies rubric weight by remaining work gap rather than splitting time evenly across four uneven sections.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Allocates the largest time block to high-weight rough Community Impact section',
        keywords: ['impact', '45%', 'largest', 'most time', '2 hour', '2 hr', '120 min', '105 min', 'rough', 'bullet'],
        weight: 40,
      },
      {
        label: 'Gives substantial targeted time to Budget Justification to fix mismatched totals',
        keywords: ['budget', '30%', 'mismatch', 'total', 'fix', '1 hour', '75 min', '60 min', '90 min', '1.5'],
        weight: 35,
      },
      {
        label: 'Protects minimal sanity-check time for Training Plan and Cover Page while summing to 4 hours',
        keywords: ['training', 'cover', 'proof', '15 min', '20 min', '30 min', '4 hour', '240', 'weight', 'ready'],
        weight: 25,
      },
    ],
    reasoningSteps: [
      'Weight both rubric value AND completion gap for every section.',
      'Give the biggest share to rough 45% Community Impact and fix mismatched totals in 30% Budget.',
      'Use brief verification passes on complete/template sections and confirm total equals 4 hours.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks allocation priority, gap-versus-weight reasoning, and coverage of all four sections summing to 4 hours.',
  },

  // ================= ESTIMATION (tm-p06 .. tm-p10) =================
  'tm-p06': {
    questionId: 'tm-p06',
    questionType: 'scenario_mcq',
    correctOption: '4.5 hours to reflect the typical pace shown in her past four weddings',
    explanation: 'Historical actuals (4.0, 4.5, 5.0, 4.5 hrs) average exactly 4.5 hours—far more reliable than an optimistic 3-hour guess.',
    reasoningSteps: [
      'Average the four comparable actuals: (4.0 + 4.5 + 5.0 + 4.5) ÷ 4 = 4.5 hours.',
      'Compare against the optimistic 3.0-hour guess, which beat zero past weddings.',
      'Select the calibrated 4.5-hour estimate.',
    ],
  },
  'tm-p07': {
    questionId: 'tm-p07',
    questionType: 'numerical',
    correctOption: '90',
    numericAnswer: 90,
    numericTolerance: 0.01,
    numericUnit: 'minutes',
    explanation: 'Committed prep = 180 + 120 + 90 = 390 minutes. Remaining for quality checks and packing = 480 − 390 = 90 minutes.',
    reasoningSteps: [
      'Add known prep durations: 180 + 120 + 90 = 390 minutes.',
      'Subtract 390 from the 480-minute total window.',
      'Result: 90 minutes remain.',
    ],
  },
  'tm-p08': {
    questionId: 'tm-p08',
    questionType: 'numerical',
    correctOption: '10',
    numericAnswer: 10,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Total estimated = 4 + 6 + 10 + 4 = 24 hrs; total actual = 5 + 8 + 12 + 5 = 30 hrs. Historical overrun = (30 − 24) ÷ 24 = 25%. Adjusted estimate = 8 × 1.25 = 10 hours.',
    reasoningSteps: [
      'Sum past estimated hours: 4 + 6 + 10 + 4 = 24 hours.',
      'Sum past actual hours: 5 + 8 + 12 + 5 = 30 hours.',
      'Find overall multiplier: 30 ÷ 24 = 1.25 (+25% overrun).',
      'Multiply new 8-hour raw estimate by 1.25 = 10 hours.',
    ],
  },
  'tm-p09': {
    questionId: 'tm-p09',
    questionType: 'multi_select',
    correctOption: 'Decompose into stages, log actual minutes for 3 episodes, and add contingency for guest audio retakes',
    correctOptions: [
      'Break each episode into separate timed buckets: prep, tech check, recording, editing, and show notes',
      'Record actual minutes spent per stage on the next three episodes to calibrate future plans',
      'Add a measured contingency allowance for remote guest audio issues and retakes',
    ],
    explanation: 'Decomposing work, tracking actual durations, and buffering predictable tech friction convert optimistic guesses into reliable episode schedules.',
    reasoningSteps: [
      'Spot why single "2 hour" estimates failed: hidden setup, noise cleanup, and retakes were invisible.',
      'Keep every practice that improves visibility and historical accuracy.',
      'Exclude keeping the broken 2-hour label and rushing quality.',
    ],
  },
  'tm-p10': {
    questionId: 'tm-p10',
    questionType: 'short_written',
    correctOption: 'Add explicit lines for travel, meter calibration, and landowner check-ins; estimate ranges or a weather buffer across sites; and time-test one pilot site (or review past field logs) before booking vans.',
    explanation: 'Credible multi-site plans capture non-core logistics, include weather/access variance buffers, and validate assumptions on a pilot site.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Breaks out omitted operational tasks such as travel, calibration, and landowner check-ins',
        keywords: ['travel', 'drive', 'driving', 'calibration', 'calibrate', 'landowner', 'check-in', 'logistics', 'equipment', 'setup'],
        weight: 35,
      },
      {
        label: 'Incorporates uncertainty or weather buffer using ranges or contingency percentage',
        keywords: ['buffer', 'weather', 'rain', 'mud', 'range', 'contingency', 'worst', 'percent', '%', 'pad', 'margin'],
        weight: 35,
      },
      {
        label: 'Recommends piloting or validating timing on one site or past field logs before locking the full schedule',
        keywords: ['pilot', 'first site', 'test', 'actual', 'log', 'previous', 'past', 'validate', 'calibrate', 'track'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Enumerate every task omitted from dry-weather sampling only.',
      'Add realistic range or percentage buffers for weather and access delays.',
      'Validate revised estimates with a pilot run or historical logs before locking van rentals.',
    ],
    uncertaintyNote: 'Automated rubric feedback looks for omitted logistics, variance buffering, and pilot/historical validation.',
  },

  // ================= SCHEDULING (tm-p11 .. tm-p15) =================
  'tm-p11': {
    questionId: 'tm-p11',
    questionType: 'ordering',
    correctOption: 'Eastside Cafe → Oak Park School → River Apt → West Depot',
    correctOrder: [
      'Eastside Cafe (must finish before 10:00 AM)',
      'Oak Park School (gate open 10:30 AM–12:00 PM)',
      'River Apt (flexible afternoon, next to Oak Park)',
      'West Depot (flexible, prefers 4:00 PM pickup)',
    ],
    explanation: 'Sequencing by hard time windows first and grouping adjacent River Apt right after Oak Park minimizes both late risk and cross-town backtracking.',
    reasoningSteps: [
      'Complete Eastside Cafe first to beat its 10:00 AM deadline.',
      'Arrive at Oak Park School during its strict 10:30 AM–12:00 PM gate window.',
      'Batch neighboring River Apt immediately afterward, then finish at West Depot around 4:00 PM.',
    ],
  },
  'tm-p12': {
    questionId: 'tm-p12',
    questionType: 'numerical',
    correctOption: '90',
    numericAnswer: 90,
    numericTolerance: 0.01,
    numericUnit: 'minutes',
    explanation: 'Committed time = 180 + 90 + 45 + 45 = 360 minutes. Open walk-in triage buffer = 450 − 360 = 90 minutes.',
    reasoningSteps: [
      'Add the four scheduled blocks: 180 + 90 + 45 + 45 = 360 minutes.',
      'Subtract 360 from the 450-minute (7.5-hour) shift.',
      'Result: 90 minutes remain open.',
    ],
  },
  'tm-p13': {
    questionId: 'tm-p13',
    questionType: 'scenario_mcq',
    correctOption: 'Consolidate the three short check-in calls back-to-back right after lunch to open a clean 90-minute afternoon block',
    explanation: 'Clustering short calls eliminates swiss-cheese gaps and unlocks one uninterrupted 90-minute fact-checking window before print lock.',
    reasoningSteps: [
      'Recognize total call time is 90 minutes out of 180 afternoon minutes.',
      'Moving calls back-to-back preserves every conversation while freeing 90 contiguous minutes.',
      'Rule out fragmented 15-minute bursts, silent declines, and last-minute cramming.',
    ],
  },
  'tm-p14': {
    questionId: 'tm-p14',
    questionType: 'situational_judgment',
    correctOption: 'Alternate weekly between two workable overlap slots and pair every session with recorded walkthroughs and written async feedback',
    explanation: 'Rotating overlap slots shares time-zone inconvenience fairly across regions, while recorded walkthroughs keep collaboration inclusive without weekly late-night burnout.',
    reasoningSteps: [
      'Confirm from the UTC bars that no single hour lies inside all three 9–5 windows.',
      'Reject putting the entire burden permanently on Singapore (or Austin).',
      'Combine fair rotation with async recordings and written critique notes.',
    ],
  },
  'tm-p15': {
    questionId: 'tm-p15',
    questionType: 'ordering',
    correctOption: 'Clear exiting guests → Sweep & reset seating → Verify playback → Fire marshal aisle check → Open lobby doors',
    correctOrder: [
      'Clear exiting guests completely from the auditorium',
      'Volunteer crew sweeps rows and resets aisle seating',
      'Projectionist verifies audio and reel playback on the empty screen',
      'Fire marshal verifies clear exit aisles after cleaning',
      'Open lobby doors for the next ticketed audience',
    ],
    explanation: 'Each changeover gate depends on the previous one: exiting audience first, physical cleanup, technical check in the empty room, safety sign-off, and finally admitting new guests.',
    reasoningSteps: [
      'Clear departing guests before volunteers can safely clean rows.',
      'Reset aisles and verify new reel playback while the auditorium is empty.',
      'Secure fire marshal sign-off strictly before opening lobby doors.',
    ],
  },

  // ================= DEADLINES (tm-p16 .. tm-p20) =================
  'tm-p16': {
    questionId: 'tm-p16',
    questionType: 'numerical',
    correctOption: '135',
    numericAnswer: 135,
    numericTolerance: 0.01,
    numericUnit: 'minutes',
    explanation: 'Sequential setup = 45 (lighting) + 30 (sound) + 45 (costume) + 15 (stage sweep) = 135 minutes (2 hours 15 minutes before 6:00 PM).',
    reasoningSteps: [
      'Add the four sequential durations: 45 + 30 + 45 + 15.',
      'Pair 45 + 45 = 90 and 30 + 15 = 45.',
      'Sum 90 + 45 = 135 minutes.',
    ],
  },
  'tm-p17': {
    questionId: 'tm-p17',
    questionType: 'scenario_mcq',
    correctOption: 'Immediately notify the event lead, confirm a fallback stock-box supplier, and pre-assemble the sample inserts so boxes only need fast sealing on arrival',
    explanation: 'Parallel prep and an approved fallback stock-box supplier eliminate zero-margin dependence on the delayed vendor.',
    reasoningSteps: [
      'Identify the risk: waiting passively leaves zero margin for one more slip.',
      'Communicate early so leadership can approve stock boxes as backup.',
      'Pre-assemble inserts now to compress final packing time.',
    ],
  },
  'tm-p18': {
    questionId: 'tm-p18',
    questionType: 'multi_select',
    correctOption: 'Map remaining sign-offs with backups, cut cosmetic styling, and alert leadership/auditor early if needed',
    correctOptions: [
      'Map remaining required sign-off steps immediately and assign backups for the absent reviewer',
      'Cut cosmetic chart animations and freeze strictly on required compliance tables',
      'Alert leadership and the external auditor early if a narrow extension may be required for accuracy',
    ],
    explanation: 'Ethical deadline recovery relies on backups, scope triage, and early transparency—never submitting unverified figures.',
    reasoningSteps: [
      'Keep every option that reduces risk without sacrificing truthfulness.',
      'De-scope cosmetic polish to protect mandatory tables and sign-off.',
      'Exclude uploading unverified estimated numbers silently.',
    ],
  },
  'tm-p19': {
    questionId: 'tm-p19',
    questionType: 'situational_judgment',
    correctOption: 'Reach out to Client B today with exact completed progress and request a focused delivery window before Friday’s board review, while locking full completion on Client A’s penalty-bearing filing',
    explanation: 'Proactive 48-hour notice paired with concrete progress protects both credibility and Client A’s statutory deadline.',
    reasoningSteps: [
      'Weigh fixed late penalties (Client A) against Friday morning board review flexibility (Client B).',
      'Reject rushing careless drafts or surprising Client B at the last half hour.',
      'Negotiate an honest, achievable handoff window with completed work in hand.',
    ],
  },
  'tm-p20': {
    questionId: 'tm-p20',
    questionType: 'numerical',
    correctOption: '13',
    numericAnswer: 13,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Total pages = 4 + 6 + 7 + 3 = 20. Base drafting = 20 ÷ 2.5 = 8 hrs. Buffer (25% of 8) = 2 hrs. Citations = 1.5 hrs. Review = 1.5 hrs. Total = 8 + 2 + 1.5 + 1.5 = 13 hours.',
    reasoningSteps: [
      'Sum page counts: 4 + 6 + 7 + 3 = 20 pages.',
      'Divide by 2.5 pages/hour to get 8 base drafting hours.',
      'Add 25% buffer strictly on drafting: 0.25 × 8 = 2 hours.',
      'Add citations (1.5 hrs) and review/formatting (1.5 hrs): 8 + 2 + 1.5 + 1.5 = 13 hours.',
    ],
  },

  // ================= FOCUS-BLOCKING (tm-p21 .. tm-p25) =================
  'tm-p21': {
    questionId: 'tm-p21',
    questionType: 'scenario_mcq',
    correctOption: 'Reserve 9:00–11:00 AM daily as posted silent drafting time with headphones, then hold open desk Q&A from 11:00–11:30 AM',
    explanation: 'Pairing a predictable quiet block with scheduled Q&A time safeguards complex CAD accuracy while keeping teammates supported.',
    reasoningSteps: [
      'Notice interruptions occur roughly every 30 minutes across the drafting window.',
      'Offer teammates a clear alternative time rather than locking them out indefinitely.',
      'Choose the sustainable boundary plus office-hours pattern.',
    ],
  },
  'tm-p22': {
    questionId: 'tm-p22',
    questionType: 'situational_judgment',
    correctOption: '"I’m mid-recount on controlled stock for the next 15 minutes—please check the floor map or hold non-urgent questions until I sign off the ledger."',
    explanation: 'Calm, specific boundaries prevent costly compliance mistakes while directing the coworker to a self-serve resource.',
    reasoningSteps: [
      'Controlled-stock accuracy outweighs non-urgent retail shelf placement.',
      'Avoid snapping emotionally or multitasking during a recount.',
      'Give a clear return time (15 minutes) plus a helpful fallback (floor map).',
    ],
  },
  'tm-p23': {
    questionId: 'tm-p23',
    questionType: 'numerical',
    correctOption: '8',
    numericAnswer: 8,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Avoided interruptions = 30 − 6 = 24 per week. Minutes reclaimed = 24 × 20 = 480 minutes = 8 hours per week.',
    reasoningSteps: [
      'Check baseline weekly sum: 6 + 4 + 8 + 5 + 7 = 30 interruptions.',
      'Subtract remaining 6 interruptions: 30 − 6 = 24 avoided.',
      'Multiply 24 × 20 minutes = 480 minutes, then divide by 60 = 8 hours.',
    ],
  },
  'tm-p24': {
    questionId: 'tm-p24',
    questionType: 'ordering',
    correctOption: 'Define deliverable → Post away status → Silence notifications → Write re-entry sentence',
    correctOrder: [
      'Define the single synthesis deliverable you must finish in the 2 hours',
      'Post your away window and emergency contact rule in team chat',
      'Silence phone and desktop notifications and close unrelated tabs',
      'Write down the exact next takeaway sentence before ending the block',
    ],
    explanation: 'Clear intent first, teammate expectation-setting second, environment silence third, and a friction-free re-entry note last make focus blocks repeatable.',
    reasoningSteps: [
      'Clarify your exact output goal before blocking time.',
      'Notify teammates *before* silencing notifications so urgent rules are clear.',
      'Close the block by writing your next action breadcrumb.',
    ],
  },
  'tm-p25': {
    questionId: 'tm-p25',
    questionType: 'short_written',
    correctOption: 'Cluster recurring status syncs into two afternoon blocks (e.g., Tue/Thu), replace routine read-outs with short async written briefs, and lock recurring 90+ minute morning focus blocks for roadmap work.',
    explanation: 'Sustainable calendar redesign frees deep-work blocks while keeping stakeholders informed through predictable meeting clustering and lightweight async updates.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Clusters or consolidates scattered meetings into designated sync windows or meeting days',
        keywords: ['cluster', 'group', 'consolidate', 'batch', 'afternoon', 'tue', 'thu', 'meeting day', 'back-to-back', 'combine'],
        weight: 35,
      },
      {
        label: 'Explicitly protects recurring uninterrupted 90-minute (or longer) deep-work focus blocks',
        keywords: ['90', 'focus block', 'deep work', 'morning', 'uninterrupted', 'no-meeting', 'calendar hold', 'protect', '2 hour'],
        weight: 35,
      },
      {
        label: 'Replaces unnecessary status syncs with lightweight asynchronous updates to preserve visibility',
        keywords: ['async', 'asynchronous', 'written', 'summary', 'update', 'brief', 'status', 'visibility', 'slack', 'doc', 'memo'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Group live syncs onto designated days/windows to eliminate calendar fragmentation.',
      'Reserve explicit recurring 90+ minute blocks for deep roadmap work.',
      'Convert pure status readouts to short written async updates so visibility stays high.',
    ],
    uncertaintyNote: 'Automated rubric feedback looks for meeting clustering, protected 90+ minute deep blocks, and async visibility alternatives.',
  },

  // ================= BATCHING (tm-p26 .. tm-p30) =================
  'tm-p26': {
    questionId: 'tm-p26',
    questionType: 'scenario_mcq',
    correctOption: 'Process all 40 in phases: verify & log all emails, print all transcripts together, emboss all seals together, then stuff and label envelopes together',
    explanation: 'Batching identical operations eliminates repeated desk-to-press trips and tool switching while keeping every verification step intact.',
    reasoningSteps: [
      'Note 90 of 200 minutes (45%) go strictly to walking and tool switching.',
      'Grouping tasks by tool/station collapses 40 trips down to one sweep per stage.',
      'Never skip required embossing seals or verification.',
    ],
  },
  'tm-p27': {
    questionId: 'tm-p27',
    questionType: 'ordering',
    correctOption: 'Wash/chop produce → Trim/skewer raw chicken → Hot oven batch → Sanitize & pack coolers',
    correctOrder: [
      'Wash and chop all raw produce on clean boards first',
      'Handle raw chicken trimming and skewering together before cooking',
      'Roast potatoes and skewers together during the hot oven batch',
      'Sanitize station once and pack all sealed pans into coolers',
    ],
    explanation: 'Sequencing clean produce before raw poultry avoids duplicate board sanitizations while batching the hot oven saves setup swings.',
    reasoningSteps: [
      'Prep clean raw vegetables while boards and knives are fresh.',
      'Batch raw chicken prep afterward to limit cross-contamination resets.',
      'Run the single hot oven batch, then finish with one thorough cleanup and packing pass.',
    ],
  },
  'tm-p28': {
    questionId: 'tm-p28',
    questionType: 'numerical',
    correctOption: '36',
    numericAnswer: 36,
    numericTolerance: 0.01,
    numericUnit: 'minutes',
    explanation: 'Individual = 12 × (4 + 6) = 120 minutes. Batched = 2 × (6 + 36) = 84 minutes. Savings = 120 − 84 = 36 minutes (setup drops from 48 min to 12 min).',
    reasoningSteps: [
      'Individual total: (12 × 4 setup) + (12 × 6 review) = 48 + 72 = 120 minutes.',
      'Batched total: (2 × 6 setup) + (12 × 6 review) = 12 + 72 = 84 minutes.',
      'Subtract: 120 − 84 = 36 minutes saved.',
    ],
  },
  'tm-p29': {
    questionId: 'tm-p29',
    questionType: 'multi_select',
    correctOption: 'Live checkout outage, password reset security report, and hospital locked-account blocker',
    correctOptions: [
      'Live checkout outage preventing paying customers from completing orders',
      'Security report indicating an exposed customer password reset link',
      'Locked account blocking a hospital administrator during active patient scheduling',
    ],
    explanation: 'Severe outages, security exposures, and active healthcare access blocks require immediate triage rather than waiting hours in a batch queue.',
    reasoningSteps: [
      'Separate urgent high-harm incidents from routine feature ideas.',
      'Keep all three tickets where waiting until 11 AM or 4 PM worsens real impact.',
      'Exclude the low-urgency dark-blue theme request.',
    ],
  },
  'tm-p30': {
    questionId: 'tm-p30',
    questionType: 'scenario_mcq',
    correctOption: 'Triage urgent breaking pitches in two short windows (9:00 AM and 1:30 PM), protect 9:30–12:00 PM for deep editing, batch interviews in the early afternoon, and close admin invoices at 4:30 PM',
    explanation: 'Matching work modes to distinct daily blocks keeps breaking stories moving while shielding morning deep editing and clustering routine admin.',
    reasoningSteps: [
      'Check each mode’s needs: quick pitch checks twice daily, quiet long-form editing, grouped calls, end-of-day admin.',
      'Eliminate 60-second reactive interruption, Friday-only marathons, and ad-hoc meetings.',
      'Select the balanced daily cadence.',
    ],
  },

  // ================= BUFFERS (tm-p31 .. tm-p35) =================
  'tm-p31': {
    questionId: 'tm-p31',
    questionType: 'numerical',
    correctOption: '6',
    numericAnswer: 6,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Committed hours = 26 + 6 + 2 = 34 hours. Contingency buffer = 40 − 34 = 6 hours (15% of the week).',
    reasoningSteps: [
      'Sum committed hours: 26 + 6 + 2 = 34 hours.',
      'Subtract 34 from 40 total weekly hours.',
      'Result: 6 hours remain as buffer.',
    ],
  },
  'tm-p32': {
    questionId: 'tm-p32',
    questionType: 'scenario_mcq',
    correctOption: 'Insert targeted transition buffers after outdoor weather-sensitive tasks (rigging & AV) and confirm indoor backup triggers before noon',
    explanation: 'Targeted buffers behind high-variance outdoor tasks absorb rain delays before they cascade into fixed 6:00 PM guest opening.',
    reasoningSteps: [
      'See from last year’s timeline how zero-slack rigging pushed every downstream vendor.',
      'Place buffers specifically behind uncertain outdoor tasks.',
      'Pre-decide indoor backup triggers so decisions stay calm.',
    ],
  },
  'tm-p33': {
    questionId: 'tm-p33',
    questionType: 'situational_judgment',
    correctOption: 'Propose holding two 15-minute transition buffers per half-day plus one protected 45-minute prep block labeled "Memo Review & Escalations" so time stays visibly purposeful',
    explanation: 'Purposefully labeled buffers absorb overruns and protect preparation quality while addressing concerns about empty calendar optics.',
    reasoningSteps: [
      'Recognize why a 100%-booked schedule collapses: no transition or prep margin.',
      'Address her perception concern constructively by labeling prep blocks transparently.',
      'Never cancel meetings behind her back or double-book.',
    ],
  },
  'tm-p34': {
    questionId: 'tm-p34',
    questionType: 'numerical',
    correctOption: '6',
    numericAnswer: 6,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Historical overrun = 25% of 32 = 8 hours. Total committed = 32 + 8 + 4 = 44 hours. Rush-order buffer = 50 − 44 = 6 hours.',
    reasoningSteps: [
      'Compute 25% historical overrun on 32 estimated book hours: 0.25 × 32 = 8 hours.',
      'Sum committed press hours: 32 + 8 + 4 = 44 hours.',
      'Subtract from 50 available weekly hours: 50 − 44 = 6 hours.',
    ],
  },
  'tm-p35': {
    questionId: 'tm-p35',
    questionType: 'scenario_mcq',
    correctOption: 'Work tends to expand into hidden individual slack, and early finishes rarely pass saved time downstream—whereas a shared buffer pools protection visibly where real delays occur',
    explanation: 'By Parkinson’s Law and pooled-variance math, visible project-level buffers outperform hidden per-task padding that gets silently consumed.',
    reasoningSteps: [
      'Identify why hidden padding leaks: people pace to inflated targets and start late.',
      'Notice pooling slack at the end protects whichever task genuinely hits trouble.',
      'Keep transparency high so progress tracking remains honest.',
    ],
  },

  // ================= DEPENDENCIES (tm-p36 .. tm-p40) =================
  'tm-p36': {
    questionId: 'tm-p36',
    questionType: 'ordering',
    correctOption: 'Finalize route map → Draft traffic plan → Receive city permit → Order barricades',
    correctOrder: [
      'Finalize the exact 5K course route map',
      'Draft traffic-control plan for intersections',
      'Receive official city street-closure permit',
      'Order street barricades for race morning',
    ],
    explanation: 'Each prerequisite strictly unlocks the next step: course map → traffic plan → city permit → barricade order.',
    reasoningSteps: [
      'Start with the independent base step: finalizing the 5K route map.',
      'Draft the traffic-control plan based on that route, then submit for the permit.',
      'Order barricades only after permit approval arrives.',
    ],
  },
  'tm-p37': {
    questionId: 'tm-p37',
    questionType: 'scenario_mcq',
    correctOption: 'The glass display cases threaten opening day because artifact mounting and safety inspection depend strictly on them with zero slack',
    explanation: 'Only tasks on the zero-slack dependency chain to opening day shift the launch date; tote bags due after launch carry schedule slack.',
    reasoningSteps: [
      'Check downstream blockers: display cases directly gate mounting and safety inspection.',
      'Confirm tote bags are optional and needed only post-launch.',
      'Prioritize recovery efforts strictly on the critical display-case path.',
    ],
  },
  'tm-p38': {
    questionId: 'tm-p38',
    questionType: 'ordering',
    correctOption: 'Bench leveling & placement → Electrical inspection → Calibration → Staff training → Live patient samples',
    correctOrder: [
      'Complete bench leveling and place analyzer',
      'Pass electrical safety inspection',
      'Power on and run accuracy calibration',
      'Train clinic lab technicians on the calibrated unit',
      'Begin running live patient lab samples',
    ],
    explanation: 'Safe clinical commissioning proceeds strictly from physical placement to electrical safety, verified calibration, staff training, and live patient use.',
    reasoningSteps: [
      'Level the bench and place the heavy unit before wiring inspection.',
      'Clear electrical safety before powering on for calibration.',
      'Train staff on the calibrated analyzer strictly before running patient samples.',
    ],
  },
  'tm-p39': {
    questionId: 'tm-p39',
    questionType: 'numerical',
    correctOption: '12',
    numericAnswer: 12,
    numericTolerance: 0.01,
    numericUnit: 'days',
    explanation: 'Critical path = Req Freeze (2) + Design Sign-Off (3) + max(QA 4, Docs 2) + Staging Run (2) + Launch Ready (1) = 2 + 3 + 4 + 2 + 1 = 12 days.',
    reasoningSteps: [
      'Sum sequential prefix: 2 + 3 = 5 days.',
      'Take the longer parallel branch: max(4, 2) = 4 days (total 9 days).',
      'Add sequential tail: 9 + 2 + 1 = 12 days.',
    ],
  },
  'tm-p40': {
    questionId: 'tm-p40',
    questionType: 'multi_select',
    correctOption: 'Decouple standard NDA from pricing, share non-binding range after NDA, and hold a 20-minute alignment call',
    correctOptions: [
      'Separate the standard mutual NDA from commercial pricing so Legal can clear the NDA immediately',
      'Ask the Vendor for a preliminary non-binding pricing range right after NDA signature to unblock Finance review',
      'Bring Legal, Finance, and the Vendor into one 20-minute call to agree on the exact two-step sequencing',
    ],
    explanation: 'Decoupling bundled approvals and aligning all three parties on explicit sequencing breaks circular waits safely without bypassing Legal.',
    reasoningSteps: [
      'Identify the loop: Legal ↔ Vendor ↔ Finance are waiting on bundled artifacts.',
      'Select every action that unbundles or explicitly sequences approvals safely.',
      'Reject bypassing compliance with a silent personal-card order.',
    ],
  },

  // ================= ENERGY-MANAGEMENT (tm-p41 .. tm-p45) =================
  'tm-p41': {
    questionId: 'tm-p41',
    questionType: 'scenario_mcq',
    correctOption: 'Standardizing invoice file names, updating expense folders, and clearing routine calendar invites',
    explanation: 'Routine, low-judgment housekeeping matches a 4/10 afternoon energy dip cleanly while preserving 9/10 mornings for analytical modeling and risk review.',
    reasoningSteps: [
      'Locate the highlighted 2:30–4:00 PM dip (4/10 focus score).',
      'Eliminate complex modeling, legal risk clauses, and board narratives requiring peak focus.',
      'Match predictable administrative cleanup to the lower-energy window.',
    ],
  },
  'tm-p42': {
    questionId: 'tm-p42',
    questionType: 'situational_judgment',
    correctOption: 'Eat a balanced quick lunch, drink water, take a brisk 10-minute walk away from screens, then spend 5 minutes reviewing your top three talking points',
    explanation: 'Food, hydration, brief movement away from screens, and calm focused review restore steady attention far better than stimulants plus scrolling.',
    reasoningSteps: [
      'Spot the root causes of 1:15 PM fog: skipped meal and four continuous screen hours.',
      'Rule out skipping food, double energy shots, and doom-scrolling.',
      'Combine physiological recovery with a concise 5-minute briefing check.',
    ],
  },
  'tm-p43': {
    questionId: 'tm-p43',
    questionType: 'ordering',
    correctOption: 'Medication reconciliations → Brisk recharge break → Discharge checklists → Supply restock tallies',
    correctOrder: [
      'Perform complex medication reconciliations while freshest',
      'Take a brisk screen-free recharge break away from the desk',
      'Confirm standard discharge checklists after resetting energy',
      'Complete routine supply-cabinet restock tallies',
    ],
    explanation: 'Front-loading critical accuracy work, inserting a real break, handling standard checklists post-reset, and ending with low-stakes counting matches human alertness curves.',
    reasoningSteps: [
      'Assign highest-risk cognitive accuracy (medication reconciliations) to the fresh peak.',
      'Take a genuine screen-free reset before standard afternoon checklists.',
      'Finish with mechanical low-load restock counting.',
    ],
  },
  'tm-p44': {
    questionId: 'tm-p44',
    questionType: 'numerical',
    correctOption: '4',
    numericAnswer: 4,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Savings per wireframe = 90 − 60 = 30 minutes. Across 8 wireframes = 8 × 30 = 240 minutes = 4 hours saved.',
    reasoningSteps: [
      'Find time saved per task: 90 − 60 = 30 minutes.',
      'Multiply by 8 wireframes in the sprint: 240 minutes.',
      'Convert to hours: 240 ÷ 60 = 4 hours.',
    ],
  },
  'tm-p45': {
    questionId: 'tm-p45',
    questionType: 'short_written',
    correctOption: 'Protect recovery/sleep after Mon/Wed/Fri late shifts (light tasks only on Tue/Thu 4/10 mornings), schedule focused capped thesis writing blocks on rested peak days (e.g. Mon/Wed mornings and Sunday 8/10), and reserve citations/formatting for lower-energy hours.',
    explanation: 'Effective rotating-shift pacing matches task demand to real post-shift recovery curves rather than pushing unsustainable marathon sessions.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Protects sleep/recovery windows immediately following Mon/Wed/Fri late shifts',
        keywords: ['sleep', 'rest', 'recovery', 'post-shift', 'tue', 'thu', 'nap', 'after shift', 'late shift', 'exhaust'],
        weight: 35,
      },
      {
        label: 'Places dense thesis writing on rested non-shift days or peak morning windows',
        keywords: ['sun', 'sunday', 'mon', 'wed', 'peak', 'rested', 'writing', 'thesis', 'deep', 'short block', '2 hour', '90'],
        weight: 35,
      },
      {
        label: 'Assigns light admin/formatting or short reviews to tired post-shift or lower-energy blocks',
        keywords: ['light', 'admin', 'format', 'citation', 'outline', 'review', 'low-energy', 'low energy', 'easy', 'routine'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Use the weekly profile: Tue/Thu mornings drop to 4/10 after late evening shifts.',
      'Avoid 8-hour marathons; cap deep writing on rested higher-energy mornings (Mon, Wed, Sun).',
      'Shift formatting, citations, and simple admin into lower-energy slots.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for post-shift recovery protection, peak-day deep writing placement, and low-energy admin matching.',
  },

  // ================= DELEGATION (tm-p46 .. tm-p50) =================
  'tm-p46': {
    questionId: 'tm-p46',
    questionType: 'scenario_mcq',
    correctOption: 'Assign bracket printing to one member and water-cup pickup to the other with exact quantities, deadlines, and a quick Friday check-in while you confirm referees',
    explanation: 'Clear bounded tasks with specs and a check-in free the captain immediately while turning idle volunteers into reliable contributors.',
    reasoningSteps: [
      'Notice captain is at 98% while Sam and Mina sit idle at 15%.',
      'Exclude doing everything alone, handing out an unlimited card, or having members watch.',
      'Delegate concrete errands with exact quantities and a check-in.',
    ],
  },
  'tm-p47': {
    questionId: 'tm-p47',
    questionType: 'situational_judgment',
    correctOption: 'Provide the headcount, dietary constraints, budget ceiling, a 1-page comparison table goal, and a Wednesday 2:00 PM check-in before final sign-off',
    explanation: 'Great delegation transfers context, constraints, deliverable format, and a midpoint check-in rather than dumping vague instructions or micromanaging.',
    reasoningSteps: [
      'Distinguish dumping ("Pick the best one") from accountable delegation.',
      'Avoid both zero-guidance abandonment and line-by-line micromanagement.',
      'Include constraints, output shape, decision boundary, and review time.',
    ],
  },
  'tm-p48': {
    questionId: 'tm-p48',
    questionType: 'multi_select',
    correctOption: 'Paper reorders, no-show spreadsheet template, and standard room-booking setups',
    correctOptions: [
      'Ordering standard waiting-room paper supplies when stock drops below the reorder line',
      'Compiling weekly appointment no-show counts into a shared spreadsheet template',
      'Confirming standard room-booking setups for monthly community health talks',
    ],
    explanation: 'Repeatable checklist-driven tasks delegate cleanly with light oversight, while confidential staff evaluations and compensation decisions must stay with the manager.',
    reasoningSteps: [
      'Check confidentiality and judgment sensitivity for each task.',
      'Delegate the three repeatable checklist-based operations (saving up to 8 hrs/week).',
      'Retain confidential annual reviews and compensation decisions.',
    ],
  },
  'tm-p49': {
    questionId: 'tm-p49',
    questionType: 'ordering',
    correctOption: 'Select paralegal with capacity → Define checklist & rules → Walk through samples → Spot-check first batch → Give coaching feedback',
    correctOrder: [
      'Choose a trained paralegal whose workload can absorb the screening block',
      'Define the screening checklist, red-flag escalation rules, and weekly deadline',
      'Walk through two sample intakes together to align expectations',
      'Hold a quick first-batch spot-check review before accepting cases',
      'Give specific feedback after the first batch and adjust screening criteria if needed',
    ],
    explanation: 'Accountable delegation selects capable capacity first, documents clear guardrails, calibrates via sample work, spot-checks initial output, and closes with feedback.',
    reasoningSteps: [
      'Confirm skill and workload capacity before delegating.',
      'Document checklist, escalation rules, and deadline, then demonstrate two sample intakes.',
      'Verify quality on the first batch before giving targeted adjustment feedback.',
    ],
  },
  'tm-p50': {
    questionId: 'tm-p50',
    questionType: 'numerical',
    correctOption: '6.5',
    numericAnswer: 6.5,
    numericTolerance: 0.01,
    numericUnit: 'hours',
    explanation: 'Gross delegated = 5 (slide formatting) + 3 (data cleanup) = 8 hours. Subtract 1.5 hours for briefing/review overhead: 8 − 1.5 = 6.5 net hours reclaimed per week.',
    reasoningSteps: [
      'Sum the delegated task hours: 5 + 3 = 8 hours.',
      'Subtract weekly briefing and draft review overhead: 8 − 1.5.',
      'Result: 6.5 net hours reclaimed each week.',
    ],
  },
};
