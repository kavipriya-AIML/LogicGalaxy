import type { PublicQuestion } from '../../types';

/**
 * 5 diagnostic questions for Strategic Prioritization (sp-q1 .. sp-q5).
 * Progresses from easy (q1, q2) -> medium (q3, q4) -> hard (q5).
 * Contains ZERO answer keys, explanations, or rubric keywords.
 */
export const STRATEGIC_PRIORITIZATION_DIAGNOSTIC_QUESTIONS: PublicQuestion[] = [
  {
    id: 'sp-q1',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 1,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Urgent-Care Check-In System Stall',
    scenario:
      'At 9:10 AM inside a busy regional urgent-care clinic, four requests land on the operations coordinator’s desk simultaneously. The patient check-in tablet queue just froze with 14 people waiting, a vendor sent a reminder to renew the breakroom coffee plan next month, a doctor wants the parking-map PDF font updated before quarter-end, and the clinic manager asks for a summary of last week’s supply orders by Friday.',
    prompt: 'Which task should you prioritize FIRST?',
    questionType: 'scenario_mcq',
    options: [
      'Restart and restore the frozen patient check-in tablet queue immediately',
      'Compile last week’s supply order summary so the manager gets it early',
      'Update the parking-map PDF font while the request is fresh in mind',
      'Renew the breakroom coffee subscription before next month’s billing cycle',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Clinic Operations Desk · 9:10 AM',
      deadlineLabel: 'Active Patient Queue: 14 waiting',
      members: [
        { name: 'Front Desk', role: 'Intake', workloadPct: 98, task: 'Manual paper sign-in fallback', status: 'blocked', dependsOn: 'Tablet queue recovery' },
        { name: 'Ops Lead', role: 'Coordinator', workloadPct: 70, task: 'Reviewing 4 incoming requests', status: 'available' },
        { name: 'Facilities', role: 'Vendor Admin', workloadPct: 30, task: 'Coffee plan & signage updates', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Operations board at 9:10 AM showing front desk intake blocked with 14 patients waiting on tablet recovery, coordinator available, and facilities updates pending.',
    hints: [
      'Compare which item hurts real people right now versus later this week or month.',
      'An active service outage compounds delays every minute it stays down.',
      'Pick the task that combines immediate urgency with high patient impact.',
    ],
  },
  {
    id: 'sp-q2',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 2,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pop-Up Museum Exhibit Launch Chain',
    scenario:
      'A science museum is opening a pop-up space exhibit in 10 days. Four core tasks must happen in strict dependency order so crews are not waiting around.',
    prompt: 'Order these four exhibit launch tasks from FIRST (top) to LAST (bottom) respecting real dependencies.',
    questionType: 'ordering',
    orderingItems: [
      'Print QR wall placards pointing to the final floor map and artifact numbers',
      'Open the exhibit doors for the Saturday member preview',
      'Finalize the artifact placement blueprint and safety clearances',
      'Install display pedestals and lighting rigs according to the blueprint',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Exhibit Launch Dependency Queue',
      items: [
        'Print QR wall placards pointing to the final floor map and artifact numbers',
        'Open the exhibit doors for the Saturday member preview',
        'Finalize the artifact placement blueprint and safety clearances',
        'Install display pedestals and lighting rigs according to the blueprint',
      ],
      constraints: [
        'Pedestals and lighting cannot be anchored until placement and safety clearances are approved.',
        'QR wall placards reference the installed locations and cannot be finalized before installation.',
        'Member preview opens only after physical setup and wayfinding placards are complete.',
      ],
    },
    accessibleDescription:
      'Ordering board listing four museum exhibit launch steps with dependency constraints for blueprint approval, installation, placard printing, and preview opening.',
    hints: [
      'Start with the decision document that unlocks every physical team.',
      'Follow what physically must stand on the floor before signage is accurate.',
      'The public-facing preview always comes last once prerequisites finish.',
    ],
  },
  {
    id: 'sp-q3',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 3,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: '100-Hour Platform Sprint Value Packing',
    scenario:
      'Your product squad has 100 engineering hours in the next sprint. Two commitments are non-negotiable: 25 hours for a mandatory compliance patch and 15 hours reserved as a production support buffer. With the remaining hours, you may pick whole features only (no partial builds): Alert Engine (20 hrs, $48k value), CSV Exporter (15 hrs, $30k value), Invoice Redesign (30 hrs, $45k value), and Audit Log Search (25 hrs, $55k value).',
    prompt: 'What is the maximum combined business value (in thousand dollars, e.g., enter 100 for $100k) you can deliver within the remaining sprint hours?',
    questionType: 'numerical',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Total Sprint Capacity',
      totalValue: 100,
      unit: 'hrs',
      segments: [
        { label: 'Compliance Patch (fixed)', amountLabel: '25 hrs', value: 25, color: '#ef4444' },
        { label: 'Support Buffer (fixed)', amountLabel: '15 hrs', value: 15, color: '#f59e0b' },
        { label: 'Available for Features', amountLabel: '? hrs', value: 60, color: '#38bdf8', isUnknown: true },
      ],
      note: 'Candidates: Alert Engine (20h, $48k) · CSV Exporter (15h, $30k) · Invoice Redesign (30h, $45k) · Audit Log Search (25h, $55k).',
    },
    accessibleDescription:
      'Sprint capacity bar showing 100 total hours split into 25 hours compliance patch, 15 hours support buffer, and remaining unknown feature allocation across four candidate features.',
    hints: [
      'Subtract both fixed commitments (compliance and buffer) from 100 first.',
      'Calculate value per hour for each candidate feature to guide your selection.',
      'Check whether three smaller high-yield features fit exactly into the remaining hours.',
    ],
  },
  {
    id: 'sp-q4',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 4,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pre-Holiday Baggage-App Release Checks',
    scenario:
      'A regional airline wants to ship a new checked-baggage tracking update 4 days before peak holiday travel. Engineering has time for extra safeguards, and the operations lead must avoid both irreversible outages and wasted polish.',
    prompt: 'Select ALL actions that best reduce launch risk before holiday peak traffic.',
    questionType: 'multi_select',
    options: [
      'Put the new tracking flow behind a feature flag so staff can revert to the previous view in under 2 minutes',
      'Run a 5% canary rollout on two low-traffic regional airports for 24 hours before full deployment',
      'Redesign the marketing splash illustration inside the app settings menu',
      'Rehearse the rollback runbook and verify alerting thresholds with the on-call desk',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Holiday Baggage-App Launch Readiness',
      deadlineLabel: 'Peak Travel Starts: 4 Days',
      members: [
        { name: 'Scanner Eng', role: 'Mobile/API', workloadPct: 85, task: 'Feature-flag & deploy prep', status: 'on-track' },
        { name: 'Airport Ops', role: '2 Regional Hubs', workloadPct: 60, task: 'Ready for staged testing', status: 'available' },
        { name: 'On-Call Desk', role: 'Reliability', workloadPct: 70, task: 'Runbook & alert review', status: 'pending' },
        { name: 'Brand Design', role: 'UI Polish', workloadPct: 45, task: 'Settings splash illustration', status: 'available' },
      ],
    },
    accessibleDescription:
      'Launch readiness board 4 days before peak travel showing Scanner Eng preparing feature flags, Airport Ops ready for staged testing, On-Call Desk reviewing alerts, and Brand Design available for settings art.',
    hints: [
      'Favor safeguards that make mistakes cheap and reversible.',
      'Detect failures on a small slice of real traffic before exposing peak travelers.',
      'Three actions directly reduce blast radius or speed recovery; one is purely cosmetic.',
    ],
  },
  {
    id: 'sp-q5',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'hard',
    isInitial: true,
    initialOrder: 5,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Biotech Launch-Week Stakeholder Deadlock',
    scenario:
      'Ten days before a diagnostic lab platform launch, three executives send conflicting demands for the single remaining senior systems engineer: the Regulatory Lead requires audit-trail timestamp encryption to pass Friday’s compliance sign-off, the Commercial VP wants a custom prospect dashboard demo before Thursday’s trade show, and the Lab Director asks for an automated plate-barcode retry that cuts technician clicks in half.',
    prompt: 'Which response aligns all three stakeholders around a defensible prioritization decision?',
    questionType: 'situational_judgment',
    options: [
      'Convene a 20-minute trade-off check confirming compliance is a hard launch gate, commit the engineer to audit encryption through Thursday, and offer a read-only static mockup for the trade show plus slot the barcode retry first in the post-launch sprint.',
      'Split the engineer evenly across all three tasks for three days each so every executive sees progress on their item simultaneously.',
      'Build the Commercial VP’s live dashboard first because visible trade-show revenue generates immediate excitement, and ask Regulatory to review encryption after launch.',
      'Forward all three emails to the CEO without a recommendation and pause the engineer until leadership replies.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Competing Launch Demands · 1 Engineer Available',
      nodes: [
        { id: 'reg', label: 'Regulatory: Audit Encryption', role: 'premise' },
        { id: 'vp', label: 'Commercial VP: Live Demo', role: 'option' },
        { id: 'lab', label: 'Lab Dir: Barcode Retry', role: 'option' },
        { id: 'gate', label: 'Friday Launch Approval', role: 'outcome' },
      ],
      edges: [
        { from: 'reg', to: 'gate', label: 'mandatory gate', kind: 'blocks' },
        { from: 'vp', to: 'gate', label: 'supports sales', kind: 'supports' },
        { from: 'lab', to: 'gate', label: 'workflow speed', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing three competing stakeholder requests around one engineer, with audit encryption blocking Friday launch approval while demo and barcode retry support sales and lab efficiency.',
    hints: [
      'Separate hard go/no-go gates from valuable items that can be staged or substituted.',
      'Splitting one engineer three ways creates context-switching losses and risks missing every deadline.',
      'The strongest leaders pair a clear recommendation with workable lightweight alternatives for deferred stakeholders.',
    ],
  },
];

/**
 * 50 distinct scenario-based practice questions for Strategic Prioritization (sp-p01 .. sp-p50).
 * Distribution: 10 per concept slug (3 easy, 4 medium, 3 hard each) => 15 easy, 20 medium, 15 hard total.
 * Contains ZERO answer keys, explanations, or rubric keywords.
 */
export const STRATEGIC_PRIORITIZATION_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= IMPACT vs. URGENCY TRIAGE (sp-p01 .. sp-p10: E, E, E, M, M, M, M, H, H, H) =================
  {
    id: 'sp-p01',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Boutique Hotel Keycard Encoder Failure',
    scenario:
      'At 3:05 PM during peak Friday check-in at a 90-room hotel, the front-desk keycard encoder stops issuing cards for incoming guests. At the same moment, the lounge manager asks to adjust next week’s lobby playlist, a vendor emails an invitation to a quarterly webinar, and housekeeping wants to reorder spare decorative pillows.',
    prompt: 'Which item belongs in the "Do Now" quadrant (high impact, high urgency)?',
    questionType: 'scenario_mcq',
    options: [
      'Escalate and reset the keycard encoder while issuing temporary escorted room access',
      'Adjust next week’s lobby music playlist for the autumn dinner theme',
      'Submit the spare decorative pillow purchase order to the textile vendor',
      'Register for the hospitality software vendor’s quarterly tips webinar',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Hotel Front Desk · 3:05 PM Friday',
      deadlineLabel: 'Peak Check-In Wave',
      members: [
        { name: 'Samira', role: 'Front Desk', workloadPct: 95, task: '11 arriving guests awaiting keys', status: 'blocked', dependsOn: 'Keycard encoder' },
        { name: 'Jonas', role: 'Lounge Mgr', workloadPct: 40, task: 'Next week playlist tweak', status: 'available' },
        { name: 'Tessa', role: 'Housekeeping', workloadPct: 55, task: 'Spare pillow reorder', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Hotel team board at 3:05 PM showing front desk blocked with 11 guests waiting on the keycard encoder, lounge playlist available, and pillow reorder pending.',
    hints: [
      'Check which request disrupts active guests right this minute.',
      'Next week’s theme and spare decor can wait until check-in clears.',
      'High urgency plus high guest impact defines the top quadrant.',
    ],
  },
  {
    id: 'sp-p02',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Community Food Bank Morning Intake',
    scenario:
      'A neighborhood food bank opens its distribution dock at 7:00 AM. Four tasks await the volunteer lead: moving a delivered pallet of chilled dairy into cold storage before it spoils in 25 minutes, updating the monthly newsletter template, sweeping the dry-goods storage aisle for an afternoon tour, and sorting extra tote bags for next month’s fundraiser.',
    prompt: 'Order these four tasks from FIRST (top) to LAST (bottom) by urgency and impact.',
    questionType: 'ordering',
    orderingItems: [
      'Sort extra tote bags for next month’s fundraiser',
      'Sweep the dry-goods aisle ahead of the 2:00 PM donor tour',
      'Move the chilled dairy pallet into cold storage before spoilage',
      'Refresh the layout of the monthly email newsletter template',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Food Bank 7:00 AM Dock Queue',
      items: [
        'Sort extra tote bags for next month’s fundraiser',
        'Sweep the dry-goods aisle ahead of the 2:00 PM donor tour',
        'Move the chilled dairy pallet into cold storage before spoilage',
        'Refresh the layout of the monthly email newsletter template',
      ],
      constraints: [
        'Perishable dairy loses food safety after 25 minutes on the warm dock.',
        'The donor tour arrives at 2:00 PM today.',
        'The newsletter goes out next Tuesday; the fundraiser is next month.',
      ],
    },
    accessibleDescription:
      'Ordering list of four food bank tasks with timing constraints covering chilled dairy spoilage, a 2:00 PM tour, next week newsletter, and next month fundraiser.',
    hints: [
      'Prevent irreversible loss first — spoiled food cannot be recovered.',
      'Place today’s 2:00 PM milestone ahead of next week’s communications.',
      'Next month’s prep always sits at the bottom when same-day work competes.',
    ],
  },
  {
    id: 'sp-p03',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Campus Career Fair Quick Wins',
    scenario:
      'Two hours before a university career fair opens, your committee wants high-impact, low-effort "quick wins" that help the 600 attending students navigate booths immediately. You have capacity for only the highest-value quick items.',
    prompt: 'Select ALL tasks that qualify as high-impact, low-effort quick wins before doors open.',
    questionType: 'multi_select',
    options: [
      'Tape clear directional arrows to the hall entry pointing toward employer clusters (10 min, ~500 students helped)',
      'Print and post a one-page QR booth map at the registration desk (15 min, ~550 students helped)',
      'Rebuild the club’s alumni sponsorship website from scratch (240 min, ~20 students helped)',
      'Reorganize last year’s binder of printed resume workshop flyers (60 min, ~15 students helped)',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Career Fair Prep · Estimated Students Helped',
      xLabel: 'Task',
      yLabel: 'Students Helped',
      seriesLabel: 'Reach',
      points: [
        { label: 'Entry Arrows (10m)', value: 500 },
        { label: 'QR Booth Map (15m)', value: 550 },
        { label: 'Site Rebuild (240m)', value: 20 },
        { label: 'Old Flyers (60m)', value: 15 },
      ],
    },
    accessibleDescription:
      'Bar chart comparing students helped and effort time: Entry Arrows 500 in 10 minutes, QR Booth Map 550 in 15 minutes, Site Rebuild 20 in 240 minutes, Old Flyers 15 in 60 minutes.',
    hints: [
      'Quick wins combine large audience reach with small time cost.',
      'Divide students helped by minutes required for a quick leverage check.',
      'Select only the tasks that realistically pay off before doors open in two hours.',
    ],
  },
  {
    id: 'sp-p04',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'VIP Color Tweak vs. Active Checkout Glitch',
    scenario:
      'You lead triage for a mid-size e-commerce support team. At 11:00 AM, a real-time payment validation bug is blocking 12% of mobile checkouts (~$4,800/hour at risk). Five minutes later, an executive tags you in chat marked "URGENT" asking you to change a button shade on the internal HR dashboard before their afternoon town hall.',
    prompt: 'What is the strongest way to handle both items?',
    questionType: 'situational_judgment',
    options: [
      'Keep the team focused on fixing the mobile checkout bug first, and reply briefly to the executive explaining the $4,800/hour impact and offering the button update right after checkout stabilizes (or at 3:30 PM).',
      'Drop the checkout bug for 25 minutes to finish the executive’s button update first so leadership stays happy.',
      'Ignore the executive’s message until tomorrow morning to avoid breaking engineering focus.',
      'Assign half the checkout responders to the HR button color so both "urgent" items move at once.',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: '11:00 AM Triage Window',
      horizonLabel: '11:00 AM – 4:00 PM',
      items: [
        { label: 'Mobile checkout bug (~$4.8k/hr)', window: 'Active now', startPct: 0, spanPct: 45 },
        { label: 'Executive town hall deck', window: '4:00 PM', startPct: 85, spanPct: 15 },
        { label: 'HR dashboard button shade', window: '15–25 min task', startPct: 48, spanPct: 12 },
      ],
    },
    accessibleDescription:
      'Timeline from 11:00 AM to 4:00 PM showing an active mobile checkout bug costing $4.8k per hour, a 15 to 25 minute HR button shade tweak, and the 4:00 PM town hall.',
    hints: [
      'Separate loudness or seniority ("URGENT" tag) from genuine business impact.',
      'Silence creates friction; transparent trade-offs build trust with executives.',
      'Check if the low-impact item can still finish safely after revenue stops leaking.',
    ],
  },
  {
    id: 'sp-p05',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Farm Co-op Sensor Battery Alert',
    scenario:
      'An agricultural cooperative manages four orchards with soil-moisture telemetry. Tonight brings a dry heatwave. Based on sensor health and crop risk data, which action delivers the highest impact against tonight’s heatwave?',
    prompt: 'Choose the single highest-priority orchard maintenance task for this afternoon.',
    questionType: 'scenario_mcq',
    options: [
      'Replace failing irrigation valve relays in Orchard B (young saplings, 60% crop-loss risk tonight)',
      'Clean dust off solar panels on Orchard A’s backup weather mast (92% battery remaining)',
      'Redesign the printable PDF weekly moisture summary table for winter board reviews',
      'Repaint wooden marker stakes along the Orchard D tractor lane',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Orchard Task Risk Score (0–100 Heatwave Exposure)',
      xLabel: 'Orchard Task',
      yLabel: 'Risk Score',
      seriesLabel: 'Exposure',
      points: [
        { label: 'Orchard B Relays', value: 92 },
        { label: 'Orchard A Panels', value: 18 },
        { label: 'PDF Summary', value: 5 },
        { label: 'Stake Repainting', value: 8 },
      ],
      table: {
        headers: ['Task', 'Deadline', 'Reversibility'],
        rows: [
          ['Orchard B Relays', 'Before sunset', 'Irreversible crop stress'],
          ['Orchard A Panels', 'Next 2 weeks', 'Easily delayed'],
          ['PDF Summary', 'Winter review', 'Easily delayed'],
          ['Stake Repainting', 'No deadline', 'Cosmetic'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and table comparing orchard heatwave risk scores: Orchard B relays 92 before sunset with irreversible crop stress, Orchard A panels 18, stake repainting 8, PDF summary 5.',
    hints: [
      'Look at both the exposure score and whether delay causes irreversible damage.',
      'Orchard A still carries 92% battery reserve, lowering immediate risk.',
      'Prioritize preventing high-probability loss before sunset.',
    ],
  },
  {
    id: 'sp-p06',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Hospital IT Weighted Ticket Score',
    scenario:
      'A hospital IT desk uses a transparent WSJF-inspired triage formula: `Priority Score = (Patient Impact + Time Criticality + Risk Reduction) ÷ Effort (hours)`. Four tickets are waiting. For the Radiology Label Sync fix: Patient Impact = 8, Time Criticality = 9, Risk Reduction = 7, and Effort = 4 hours.',
    prompt: 'What is the Priority Score for the Radiology Label Sync fix? (Enter a number representing points per hour.)',
    questionType: 'numerical',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Radiology Label Sync · Raw Score Components',
      xLabel: 'Component',
      yLabel: 'Rating (1–10)',
      seriesLabel: 'Input Score',
      points: [
        { label: 'Patient Impact', value: 8 },
        { label: 'Time Criticality', value: 9 },
        { label: 'Risk Reduction', value: 7 },
      ],
      table: {
        headers: ['Ticket', 'Effort (hrs)'],
        rows: [
          ['Radiology Label Sync', 4],
          ['Lobby Wi-Fi Banner', 2],
          ['Parking Pass Export', 6],
        ],
      },
    },
    accessibleDescription:
      'Bar chart displaying raw ratings for Radiology Label Sync (Patient Impact 8, Time Criticality 9, Risk Reduction 7) with a table noting 4 hours effort.',
    hints: [
      'Sum the three value/urgency ratings first before dividing by effort.',
      'Check the numerator: 8 + 9 + 7.',
      'Divide that total by 4 hours to get points per hour.',
    ],
  },
  {
    id: 'sp-p07',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Indie Publisher Errata vs. Promo Push',
    scenario:
      'An independent textbook publisher discovers two items 48 hours before shipping 3,000 digital study packs: an incorrect formula in Chapter 2’s exam answer key (affects all students preparing next week) and an optional social-media teaser reel requested by marketing. Your editor can only finish one before Friday’s freeze.',
    prompt: 'Write a 2–3 sentence explanation to marketing explaining why the answer-key fix comes first, stating the student impact and when marketing can expect the teaser reel.',
    questionType: 'short_written',
    rubricCriteria: [
      'Clearly prioritizes fixing the incorrect exam answer-key formula first',
      'Explains concrete student/trust impact of shipping wrong exam answers',
      'Offers a clear follow-up timeline or next step for the teaser reel',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Study Pack Freeze · 48 Hours Left',
      tradeOffs: [
        { label: 'Chapter 2 answer-key fix', impact: 'Affects 3,000 students studying for exams', risk: 'high' },
        { label: 'Social teaser reel', impact: 'Optional extra promo visibility', risk: 'low' },
      ],
    },
    accessibleDescription:
      'Trade-off board comparing the Chapter 2 answer-key fix affecting 3,000 students (high risk) against the optional social teaser reel (low risk).',
    hints: [
      'Lead clearly with the decision so marketing does not have to hunt for it.',
      'Anchor your rationale in student learning impact and refund/reputation risk.',
      'End with a realistic next slot for the deferred teaser reel.',
    ],
  },
  {
    id: 'sp-p08',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Disaster-Relief Hub Under Shifting Weather',
    scenario:
      'A coastal disaster-relief hub has two cargo helicopters leaving at 1:00 PM before a 10-hour storm grounds flights. Three towns need urgent supplies: Town North (clinic insulin runs out at 6:00 PM, road flooded), Town East (backup generator fuel runs out tomorrow at noon, road open to trucks until 5:00 PM), and Town South (300 blankets requested, shelter dry and heated).',
    prompt: 'Which dispatch plan applies impact-urgency triage most strategically?',
    questionType: 'situational_judgment',
    options: [
      'Send helicopter 1 with insulin to isolated Town North, send helicopter 2 with supplemental medical/water packs where road access is lost, and dispatch a ground truck to Town East before 5:00 PM while deferring Town South blankets until after the storm.',
      'Split both helicopters evenly across all three towns so every mayor receives an equal fraction of supplies before 1:00 PM.',
      'Use both helicopters for Town East’s generator fuel because heavy fuel drums are tedious to drive by truck.',
      'Send blankets to Town South first since 300 residents is the largest headcount listed on the request board.',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Pre-Storm Dispatch Window · Current Time 11:30 AM',
      horizonLabel: '11:30 AM – Tomorrow 12:00 PM',
      items: [
        { label: 'Helicopter launch cutoff', window: '1:00 PM', startPct: 0, spanPct: 12 },
        { label: 'Town North insulin empty (road flooded)', window: '6:00 PM', startPct: 18, spanPct: 20 },
        { label: 'Town East road closes to trucks', window: '5:00 PM', startPct: 12, spanPct: 22 },
        { label: 'Town East generator fuel empty', window: 'Tomorrow 12 PM', startPct: 75, spanPct: 25 },
      ],
    },
    accessibleDescription:
      'Pre-storm timeline showing 1:00 PM helicopter cutoff, Town North insulin depletion at 6:00 PM with flooded road, Town East road closing at 5:00 PM, and Town East fuel running out tomorrow noon.',
    hints: [
      'Match scarce modes of transport (helicopters) to destinations with zero ground alternatives.',
      'Check actual depletion times — not just raw headcounts or convenience.',
      'Avoid "fair equal splits" when one town faces a fatal clock and another has an open highway.',
    ],
  },
  {
    id: 'sp-p09',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Fintech Growth Team False-Urgency Audit',
    scenario:
      'On Monday morning, six tickets arrived tagged "P0 / ASAP" in the fintech growth backlog. To protect engineering focus for genuine emergencies, your lead asks you to separate FALSE urgency (loud, low true cost of waiting) from real P0 incidents.',
    prompt: 'Select ALL tickets that represent FALSE urgency and should be downgraded from P0.',
    questionType: 'multi_select',
    options: [
      'CEO wants the referral leaderboard’s bronze medal icon shifted 4 pixels right before a podcast interview',
      'Duplicate debit charges affecting 420 active cardholders over the past hour',
      'Sales rep wants a custom teal theme for a single prospect’s non-binding intro call next Tuesday',
      'Identity-verification webhook timing out for 100% of new EU signups',
      'Partner marketing wants an early draft of next quarter’s blog calendar "by noon just to look at"',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Tickets Tagged "P0 / ASAP" · Customers Impacted',
      xLabel: 'Ticket',
      yLabel: 'Users Impacted',
      seriesLabel: 'Immediate Impact',
      points: [
        { label: 'Icon Shift', value: 0 },
        { label: 'Dup Charges', value: 420 },
        { label: 'Teal Theme', value: 1 },
        { label: 'EU KYC Timeout', value: 680 },
        { label: 'Blog Calendar', value: 0 },
      ],
    },
    accessibleDescription:
      'Bar chart showing immediate users impacted for five tickets tagged P0: Icon Shift 0, Duplicate Charges 420, Teal Theme 1, EU KYC Timeout 680, Blog Calendar 0.',
    hints: [
      'Real P0 items involve active financial loss, blocked signups, or security/legal exposure.',
      'Check how many active users actually suffer if a ticket waits 48 hours.',
      'Three requests rely on status or artificial deadlines rather than user harm.',
    ],
  },
  {
    id: 'sp-p10',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'impact-urgency',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'EV Charging Network Multi-Layer Response',
    scenario:
      'An EV charging network operates 140 highway stations. Monday morning reveals four issues across operations, reliability, and planning. You must sequence immediate triage through long-term prevention so drivers stay moving and repeat outages stop.',
    prompt: 'Order these four actions from FIRST (top) to LAST (bottom) to balance immediate crisis recovery with strategic prevention.',
    questionType: 'ordering',
    orderingItems: [
      'Launch a quarterly preventive thermal-inspection schedule for high-load connectors',
      'Reroute drivers in-app away from 8 downed highway fast-chargers and dispatch field techs',
      'Audit firmware logs across the remaining 132 stations to patch the shared overheating bug',
      'Refresh the seasonal discount banner on the monthly membership rewards page',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'EV Outage Blast Radius & Prevention Chain',
      nodes: [
        { id: 'down', label: '8 Downed Chargers (stranded drivers)', role: 'outcome' },
        { id: 'bug', label: 'Shared Firmware Overheating Bug', role: 'factor' },
        { id: 'prev', label: 'Quarterly Thermal Inspections', role: 'option' },
        { id: 'banner', label: 'Rewards Page Banner', role: 'option' },
      ],
      edges: [
        { from: 'bug', to: 'down', label: 'triggers outage', kind: 'implies' },
        { from: 'prev', to: 'bug', label: 'detects early', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking a shared firmware overheating bug to 8 downed chargers, quarterly inspections supporting early detection, and an unrelated rewards banner.',
    hints: [
      'Stop immediate customer harm first (stranded drivers on highways).',
      'Next eliminate the root cause threatening the other 132 stations.',
      'Institutionalize systemic prevention before spending effort on promotional polish.',
    ],
  },

  // ================= DEPENDENCIES & CRITICAL PATH (sp-p11 .. sp-p20: E, E, M, E, M, M, M, H, H, H) =================
  {
    id: 'sp-p11',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Live Podcast Studio Setup Chain',
    scenario:
      'A university media club is recording its first live-audience podcast tonight at 7:00 PM. Four technical steps rely on one another in sequence.',
    prompt: 'Order these four studio setup steps from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Publish the final recording link to the campus newsletter after the show',
      'Connect guest microphones and headphones to the audio mixer board',
      'Position acoustic panels and place the stage table on taped floor marks',
      'Run a full gain/level soundcheck and record a 30-second test clip',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Podcast Setup Dependencies',
      items: [
        'Publish the final recording link to the campus newsletter after the show',
        'Connect guest microphones and headphones to the audio mixer board',
        'Position acoustic panels and place the stage table on taped floor marks',
        'Run a full gain/level soundcheck and record a 30-second test clip',
      ],
      constraints: [
        'Microphones cannot be routed neatly until the table and panels sit in place.',
        'Soundcheck requires connected mics and headphones.',
        'The final link can only be published after recording completes.',
      ],
    },
    accessibleDescription:
      'Ordering board showing four live podcast setup tasks constrained by physical staging, wiring, soundcheck, and post-show publishing.',
    hints: [
      'Physical furniture and acoustics go down before cables.',
      'Equipment must be plugged in before you can test audio levels.',
      'Distribution happens only after the episode exists.',
    ],
  },
  {
    id: 'sp-p12',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Coffee Roastery Subscription Blocker',
    scenario:
      'A local coffee roastery plans to launch its monthly bean subscription website this Friday. Three streams are in flight, and one unresolved item currently blocks two downstream teams from finishing.',
    prompt: 'Which task is the primary upstream blocker you should clear first?',
    questionType: 'scenario_mcq',
    options: [
      'Confirm final shipping box weights and regional postal rate tiers',
      'Proofread the FAQ page’s "Meet Our Roasters" bio paragraph',
      'Choose the pastel background color for the thank-you confirmation card',
      'Schedule a celebratory tasting reel for Instagram on Sunday',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Subscription Launch Dependency Map',
      nodes: [
        { id: 'rates', label: 'Box Weights & Postal Rates', role: 'factor' },
        { id: 'checkout', label: 'Checkout Tax/Shipping Calc', role: 'outcome' },
        { id: 'labels', label: 'Automated Packing Labels', role: 'outcome' },
        { id: 'faq', label: 'Roaster Bio FAQ', role: 'option' },
      ],
      edges: [
        { from: 'rates', to: 'checkout', label: 'blocks', kind: 'blocks' },
        { from: 'rates', to: 'labels', label: 'blocks', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Dependency diagram showing box weights and postal rates blocking both checkout calculations and automated packing labels, while the roaster bio FAQ stands alone.',
    hints: [
      'Follow the arrows outward to find which node blocks the most downstream work.',
      'Standalone polish tasks can run in parallel or slip slightly without halting launch.',
      'Removing a shared blocker immediately unlocks two stalled teams.',
    ],
  },
  {
    id: 'sp-p13',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Warehouse Robotics Critical Path Duration',
    scenario:
      'A fulfillment center maps six tasks for installing autonomous shelf robots. Task A (Floor mapping, 3 days) and Task B (Power conduit install, 5 days) start on Day 0 in parallel. Task C (Charging dock mount, 6 days) depends on B. Task D (Shelf barcode swap, 6 days) depends on A. Task E (Nav calibration, 2 days) cannot begin until BOTH C and D finish. Task F (Safety sign-off, 3 days) depends on E.',
    prompt: 'What is the shortest total duration (in days) required to complete the entire rollout?',
    questionType: 'numerical',
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Robotics Rollout Task Durations & Dependencies',
      horizonLabel: 'Parallel Paths to Safety Sign-Off',
      items: [
        { label: 'A: Floor mapping (3d)', window: 'Start Day 0', dependency: 'None', durationHours: 3, startPct: 0, spanPct: 20 },
        { label: 'D: Barcode swap (6d)', window: 'After A', dependency: 'A', durationHours: 6, startPct: 20, spanPct: 35 },
        { label: 'B: Power conduit (5d)', window: 'Start Day 0', dependency: 'None', durationHours: 5, startPct: 0, spanPct: 30 },
        { label: 'C: Charging docks (6d)', window: 'After B', dependency: 'B', durationHours: 6, startPct: 30, spanPct: 35 },
        { label: 'E: Nav calibration (2d)', window: 'After C & D', dependency: 'C, D', durationHours: 2, startPct: 65, spanPct: 15 },
        { label: 'F: Safety sign-off (3d)', window: 'After E', dependency: 'E', durationHours: 3, startPct: 80, spanPct: 20 },
      ],
    },
    accessibleDescription:
      'Timeline of six warehouse robotics tasks showing two parallel branches (A 3d then D 6d; B 5d then C 6d) converging into E 2d followed by F 3d.',
    hints: [
      'Sum each independent path from start to E separately.',
      'Remember E cannot begin until the SLOWER of the two upstream paths finishes.',
      'Add Task E and Task F to that longest path duration.',
    ],
  },
  {
    id: 'sp-p14',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'City Marathon Street-Closure Prerequisites',
    scenario:
      'A charity is finalizing plans for a 10K city marathon 12 weeks out. Police traffic barriers and transit detours cannot be posted until several mandatory prerequisites clear.',
    prompt: 'Select ALL tasks that are true hard prerequisites BEFORE police can finalize street-closure barricades.',
    questionType: 'multi_select',
    options: [
      'City council approval of the official course map and turn-by-turn street list',
      'Signed emergency-access route agreement with the municipal fire department',
      'Selecting the finisher T-shirt font color for runner swag bags',
      'Completed traffic-impact review covering hospital driveways and bus detours',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Marathon Road-Closure Gate Dependencies',
      nodes: [
        { id: 'map', label: 'Course Map Approval', role: 'premise' },
        { id: 'fire', label: 'Fire Access Agreement', role: 'premise' },
        { id: 'traffic', label: 'Hospital & Bus Review', role: 'premise' },
        { id: 'bar', label: 'Street Barricade Plan', role: 'outcome' },
        { id: 'shirt', label: 'T-Shirt Font Color', role: 'option' },
      ],
      edges: [
        { from: 'map', to: 'bar', label: 'required for', kind: 'blocks' },
        { from: 'fire', to: 'bar', label: 'required for', kind: 'blocks' },
        { from: 'traffic', to: 'bar', label: 'required for', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Relationship map showing course map approval, fire access agreement, and hospital/bus review feeding into the street barricade plan, while T-shirt font color is separate.',
    hints: [
      'Ask which items physically or legally alter where barricades sit.',
      'Runner swag design runs on an independent vendor track.',
      'Three prerequisites directly gate the municipal barricade plan.',
    ],
  },
  {
    id: 'sp-p15',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Clinical Trial Portal Bottleneck Reviewer',
    scenario:
      'A research software team has 6 tasks ready for its single Security Architect this week. Only 12 hours of architect time exist. Four engineers are already stalled waiting on one specific review, while two other reviews feed internal dashboards due next month.',
    prompt: 'Which review should the Security Architect execute first to maximize total team throughput?',
    questionType: 'scenario_mcq',
    options: [
      'Review the participant-consent API schema (3 hrs, unblocks 4 stalled engineers on the critical path)',
      'Audit the internal volunteer-hours CSV dashboard (2 hrs, due in 3 weeks, 0 engineers waiting)',
      'Review a future SSO integration draft still under vendor negotiation (4 hrs, no build started)',
      'Standardize comment formatting across last quarter’s architecture wiki pages (3 hrs, internal cleanup)',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Security Architect Queue · 12 Hours Available',
      deadlineLabel: '4 Engineers Blocked',
      members: [
        { name: 'Priya', role: 'Security Arch', workloadPct: 100, task: 'Single specialist bottleneck', status: 'overloaded' },
        { name: 'API Squad (4)', role: 'Backend/UI', workloadPct: 20, task: 'Waiting on consent schema', status: 'blocked', dependsOn: 'Consent API review' },
        { name: 'Ops Team', role: 'Internal BI', workloadPct: 65, task: 'Next-month dashboard', status: 'on-track' },
      ],
    },
    accessibleDescription:
      'Team board showing one overloaded Security Architect, four backend and UI engineers blocked waiting on the consent API review, and internal BI on track for next month.',
    hints: [
      'Protect the bottleneck resource by feeding it the item that unblocks the most idle people.',
      'Next-month internal dashboards have slack; critical-path API schemas do not.',
      'Unblocking four stalled engineers multiplies team output immediately.',
    ],
  },
  {
    id: 'sp-p16',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Theater Tech-Dress Rehearsal Sequence',
    scenario:
      'Before Friday’s opening night, a regional theater’s stage manager must sequence four technical handoffs so lighting, actors, and crew never step on unfinished work.',
    prompt: 'Order these four stage-prep milestones from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Run full costume-and-cue dress rehearsal with live orchestra timing',
      'Hang and focus overhead stage lighting instruments against the set layout',
      'Construct and bolt down the main rotating wooden stage set',
      'Program digital lighting and sound cues aligned to actors’ blocking marks',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Opening-Night Production Dependencies',
      items: [
        'Run full costume-and-cue dress rehearsal with live orchestra timing',
        'Hang and focus overhead stage lighting instruments against the set layout',
        'Construct and bolt down the main rotating wooden stage set',
        'Program digital lighting and sound cues aligned to actors’ blocking marks',
      ],
      constraints: [
        'Lights cannot be focused accurately until the physical set dimensions are bolted in place.',
        'Cue programming depends on focused lights and finalized blocking.',
        'Full dress rehearsal integrates programmed cues with live performers.',
      ],
    },
    accessibleDescription:
      'Ordering board showing four theater preparation milestones linked by carpentry, lighting focus, cue programming, and dress rehearsal.',
    hints: [
      'Heavy carpentry and physical structures always finish before fine light focusing.',
      'Console cues can only be recorded after lights point at the right spots.',
      'The integrated dress rehearsal verifies every earlier step together.',
    ],
  },
  {
    id: 'sp-p17',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Breaking an External Vendor API Dependency',
    scenario:
      'Your mobile banking team is building a bill-pay scheduler due in 3 weeks, but the external clearinghouse vendor will not deliver its sandbox API credentials for another 12 days. Right now, both frontend and QA teams think they have to sit idle until credentials arrive.',
    prompt: 'In 2–3 sentences, explain how you would restructure work to decouple your team from the vendor delay and protect the launch schedule.',
    questionType: 'short_written',
    rubricCriteria: [
      'Proposes a mock, stub, or simulated API contract so internal work proceeds in parallel',
      'Specifies concrete tasks to complete before real credentials arrive (UI, validation, tests)',
      'Plans an integration/verification checkpoint once real sandbox credentials land',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'External Clearinghouse Bottleneck',
      nodes: [
        { id: 'vendor', label: 'Vendor Sandbox Keys (12d wait)', role: 'factor' },
        { id: 'fe', label: 'Bill-Pay Mobile UI', role: 'entity' },
        { id: 'qa', label: 'Automated Edge-Case Tests', role: 'entity' },
        { id: 'launch', label: '3-Week Launch Target', role: 'outcome' },
      ],
      edges: [
        { from: 'vendor', to: 'fe', label: 'currently blocks', kind: 'blocks' },
        { from: 'fe', to: 'qa', label: 'feeds', kind: 'implies' },
        { from: 'qa', to: 'launch', label: 'gates', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Dependency graph showing a 12-day external vendor wait blocking mobile UI, automated tests, and the 3-week launch target.',
    hints: [
      'Ask what substitute interface lets frontend and QA keep building immediately.',
      'Mention agreeing on the expected JSON contract/schema while mocking responses.',
      'Include a short real-credential verification step when Day 12 arrives.',
    ],
  },
  {
    id: 'sp-p18',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Coastal Ferry Terminal Total Float',
    scenario:
      'A ferry terminal upgrade has six phases starting at Week 0. Survey (A) takes 2 weeks. After A, two branches run in parallel: marine branch Permit Filing (B, 6 wks) → Dock Piling Reinforcement (C, 8 wks); and digital branch Kiosk UI Design (D, 3 wks) → Kiosk Hardware Wiring (E, 2 wks). Final Integration & Launch (F, 2 wks) requires BOTH C and E.',
    prompt: 'How many weeks of total float (slack) does Task E (Kiosk Hardware Wiring) have without delaying Final Launch?',
    questionType: 'numerical',
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Ferry Terminal Upgrade · Parallel Branches',
      horizonLabel: 'Weeks 0 to Launch',
      items: [
        { label: 'A: Survey (2w)', window: 'Wks 0–2', durationHours: 2, startPct: 0, spanPct: 11 },
        { label: 'B: Permits (6w)', window: 'After A', dependency: 'A', durationHours: 6, startPct: 11, spanPct: 33 },
        { label: 'C: Dock Piling (8w)', window: 'After B', dependency: 'B', durationHours: 8, startPct: 44, spanPct: 44 },
        { label: 'D: Kiosk UI (3w)', window: 'After A', dependency: 'A', durationHours: 3, startPct: 11, spanPct: 17 },
        { label: 'E: Kiosk Wiring (2w)', window: 'After D', dependency: 'D', durationHours: 2, startPct: 28, spanPct: 11 },
        { label: 'F: Launch (2w)', window: 'After C & E', dependency: 'C, E', durationHours: 2, startPct: 88, spanPct: 12 },
      ],
    },
    accessibleDescription:
      'Timeline showing survey A (2w) feeding two parallel paths: marine B (6w) plus C (8w), and digital D (3w) plus E (2w), converging into final launch F (2w).',
    hints: [
      'Find when Task C finishes — that sets the earliest week Task F can begin.',
      'Find the earliest week Task E finishes (A + D + E).',
      'Subtract E’s earliest finish from F’s earliest start to get total float.',
    ],
  },
  {
    id: 'sp-p19',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Crashing vs. Fast-Tracking a Chip Test Rig',
    scenario:
      'A semiconductor lab is 10 days behind on a critical-path wafer qualification test. Two options are proposed: Option 1 (crashing) adds a second certified test engineer to the non-critical documentation task at $6,000 extra; Option 2 (fast-tracking) starts initial firmware stress-testing in parallel using simulated wafer data, or adding an overnight shift specifically to the critical-path burn-in chamber (cutting 6 days for $9,000).',
    prompt: 'Which scheduling intervention actually compresses the delayed final delivery date?',
    questionType: 'situational_judgment',
    options: [
      'Add the overnight shift directly to the critical-path burn-in chamber (cutting 6 days) and run initial firmware stress-testing in parallel on simulated data, while leaving non-critical documentation alone.',
      'Hire the extra engineer for the non-critical documentation task since it costs $3,000 less than the overnight burn-in shift.',
      'Ask every sub-team to work 2 hours of overtime per day regardless of whether their task sits on the critical path.',
      'Skip final wafer qualification checks entirely to pull the delivery date forward by 10 days.',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Wafer Qualification · Critical Path Recovery',
      deadlineLabel: 'Currently 10 Days Behind',
      members: [
        { name: 'Burn-In Rig', role: 'Critical Path', workloadPct: 100, task: 'Single-shift bottleneck', status: 'blocked', dependsOn: '24/7 capacity' },
        { name: 'Firmware Team', role: 'Dependent', workloadPct: 60, task: 'Can test on simulated data', status: 'available' },
        { name: 'Docs Team', role: 'Non-Critical (+14d float)', workloadPct: 50, task: 'Manual formatting', status: 'on-track' },
      ],
    },
    accessibleDescription:
      'Chip lab board showing the burn-in rig bottleneck on the critical path, firmware able to run parallel tests on simulated data, and documentation carrying 14 days of float.',
    hints: [
      'Adding resources to a task with 14 days of float never pulls the final deadline forward.',
      'Only accelerating or overlapping critical-path activities shortens project duration.',
      'Never sacrifice mandatory qualification checks to hit an arbitrary date.',
    ],
  },
  {
    id: 'sp-p20',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'dependencies',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Renewable Microgrid Zero-Downtime Cutover',
    scenario:
      'A rural hospital is migrating from diesel backup generators to a solar-plus-battery microgrid. Zero power interruption is allowed during ICU surgery hours. Several dependency gates must pass before switching the live bus.',
    prompt: 'Select ALL dependency gates that MUST be verified BEFORE cutting live hospital circuits onto the new microgrid.',
    questionType: 'multi_select',
    options: [
      '72-hour isolated dummy-load bank test confirming battery inverters handle peak ICU surges',
      'Automated failover drill proving diesel backup kicks in within 10 milliseconds if solar drops',
      'Installing decorative engraved plaques near the visitor courtyard solar garden',
      'Signed utility-interconnection relay synchronization certificate from the grid inspector',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Hospital Microgrid Cutover Gates',
      nodes: [
        { id: 'load', label: '72h Load-Bank Test', role: 'premise' },
        { id: 'fail', label: '10ms Diesel Failover Drill', role: 'premise' },
        { id: 'grid', label: 'Relay Sync Certificate', role: 'premise' },
        { id: 'plaque', label: 'Courtyard Plaques', role: 'option' },
        { id: 'cut', label: 'Live ICU Bus Cutover', role: 'outcome' },
      ],
      edges: [
        { from: 'load', to: 'cut', label: 'verifies capacity', kind: 'blocks' },
        { from: 'fail', to: 'cut', label: 'verifies safety', kind: 'blocks' },
        { from: 'grid', to: 'cut', label: 'legal gate', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Cutover dependency diagram connecting 72-hour load test, 10ms failover drill, and relay sync certificate to live ICU bus cutover, with courtyard plaques detached.',
    hints: [
      'Distinguish life-safety and regulatory gates from ceremonial PR details.',
      'Confirm both steady-state capacity and instant failure recovery before switching live.',
      'Three technical/legal gates strictly precede the cutover switch.',
    ],
  },

  // ================= RESOURCE ALLOCATION & CAPACITY TRADE-OFFS (sp-p21 .. sp-p30: E, E, E, M, M, M, M, H, H, H) =================
  {
    id: 'sp-p21',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Neighborhood Cinema Upgrade Budget',
    scenario:
      'An independent 2-screen cinema received a $20,000 community improvement grant. It cannot fund every wish-list item this year. Screen 1’s projector bulb housing is failing (risking 50% of ticket revenue), while lobby carpet replacement ($16,000), a new marquee font ($7,000), and extra candy bins ($2,500) are nice-to-haves.',
    prompt: 'Which allocation makes the strongest strategic use of the $20,000 grant?',
    questionType: 'scenario_mcq',
    options: [
      'Fund the Screen 1 projector repair ($14,000) to protect revenue, reserve $3,500 as emergency maintenance buffer, and add candy bins ($2,500)',
      'Replace the lobby carpet ($16,000) first because every guest walks on it before entering the auditoriums',
      'Split $10,000 on partial carpet patching and $10,000 on half of a marquee upgrade',
      'Spend $19,500 on a high-end concession display case and hope the projector lasts another year',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Community Improvement Grant',
      totalValue: 20000,
      unit: 'USD',
      segments: [
        { label: 'Core Projection Reliability', amountLabel: 'Required ($14k)', value: 14000, color: '#38bdf8' },
        { label: 'Remaining Choice Space', amountLabel: '$6k left', value: 6000, color: '#a855f7', isUnknown: true },
      ],
      note: 'Wish-list: Lobby carpet ($16k) · Marquee font ($7k) · Candy bins ($2.5k) · Buffer reserve ($3.5k).',
    },
    accessibleDescription:
      'Budget bar showing $20,000 grant with $14,000 needed for projector reliability and $6,000 remaining against wish-list items.',
    hints: [
      'Protect core revenue-generating capacity before aesthetic upgrades.',
      'Avoid half-finished upgrades that solve neither problem fully.',
      'Keeping a small maintenance buffer guards against surprise breakdowns.',
    ],
  },
  {
    id: 'sp-p22',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Community Solar Panel Kit Capacity',
    scenario:
      'A community solar nonprofit has an $80,000 quarterly grant. Policy requires holding 20% ($16,000) as a contingency reserve and paying $22,000 in fixed inverter maintenance. Each rooftop panel kit costs $3,500.',
    prompt: 'What is the maximum number of complete rooftop panel kits the nonprofit can purchase this quarter?',
    questionType: 'numerical',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Quarterly Solar Grant',
      totalValue: 80000,
      unit: 'USD',
      segments: [
        { label: 'Contingency Reserve (20%)', amountLabel: '$16,000', value: 16000, color: '#f59e0b' },
        { label: 'Inverter Maintenance', amountLabel: '$22,000', value: 22000, color: '#ef4444' },
        { label: 'Panel Kits ($3,500 ea)', amountLabel: '? kits', value: 42000, color: '#10b981', isUnknown: true },
      ],
    },
    accessibleDescription:
      'Budget breakdown of an $80,000 grant: $16,000 contingency reserve, $22,000 inverter maintenance, and remaining unknown number of $3,500 panel kits.',
    hints: [
      'Subtract both the contingency reserve and fixed maintenance from $80,000.',
      'Check the remaining funds available strictly for panel kits.',
      'Divide remaining funds by $3,500 per kit.',
    ],
  },
  {
    id: 'sp-p23',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'High-Leverage Intern Assignments',
    scenario:
      'A small architecture studio welcomes two summer interns for 80 hours total. The firm’s senior architects are overwhelmed with client zoning reviews. Which assignments best match intern capacity to free senior time?',
    prompt: 'Select ALL assignments that offer high leverage without exposing clients to unreviewed risk.',
    questionType: 'multi_select',
    options: [
      'Standardize CAD layer naming templates used across 14 active projects (saves senior drafters 6 hrs/week)',
      'Digitize and tag the physical material sample library so teams find finishes in seconds',
      'Independently sign off on final structural load-bearing blueprints before municipal filing',
      'Prepare baseline site-photo contact sheets and sun-path sketches prior to senior design critiques',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Candidate Intern Tasks · Senior Hours Saved / Month',
      xLabel: 'Task',
      yLabel: 'Hours Saved',
      seriesLabel: 'Senior Time Freed',
      points: [
        { label: 'CAD Templates', value: 24 },
        { label: 'Sample Library', value: 14 },
        { label: 'Structural Sign-Off', value: 0 },
        { label: 'Site-Photo Prep', value: 18 },
      ],
    },
    accessibleDescription:
      'Bar chart showing monthly senior hours saved by intern tasks: CAD templates 24, sample library 14, structural sign-off 0 (compliance risk), site-photo prep 18.',
    hints: [
      'Leverage comes from repeatable prep and standards that multiply senior speed.',
      'Legal or licensed sign-offs must never be delegated to unlicensed interns.',
      'Three tasks safely free 14 to 24 senior hours every month.',
    ],
  },
  {
    id: 'sp-p24',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Protecting a Senior Accessibility Specialist',
    scenario:
      'Your design agency has only one certified accessibility auditor, and three client projects need WCAG sign-off before Friday. Meanwhile, an account manager asks the auditor to format slide decks and rename Figma folders for a routine pitch.',
    prompt: 'How should the project lead respond to protect firm capacity?',
    questionType: 'situational_judgment',
    options: [
      'Keep the specialist strictly on the three client WCAG audits, reassign slide formatting and folder cleanup to an available coordinator or intern, and explain the bottleneck trade-off to the account manager.',
      'Let the specialist spend half a day formatting slides so the pitch deck looks polished for the client.',
      'Tell the specialist to work all weekend so they can finish both the audits and the pitch formatting.',
      'Cancel one of the paying client WCAG audits to make room for internal folder cleanup.',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Agency Capacity Snapshot · Wednesday',
      deadlineLabel: '3 Client Audits Due Friday',
      members: [
        { name: 'Elena', role: 'Accessibility Specialist', workloadPct: 95, task: '3 WCAG client audits', status: 'overloaded' },
        { name: 'Marco', role: 'Project Coordinator', workloadPct: 45, task: 'Light admin queue', status: 'available' },
        { name: 'Sonia', role: 'Design Intern', workloadPct: 50, task: 'Asset labeling', status: 'available' },
      ],
    },
    accessibleDescription:
      'Agency board showing specialist Elena overloaded at 95% with three client audits, while coordinator Marco (45%) and intern Sonia (50%) have available capacity.',
    hints: [
      'Never spend a scarce specialist’s hours on tasks generalists can finish cleanly.',
      'Look directly at who has slack capacity on the team board.',
      'Protecting constrained expertise preserves both client deadlines and team health.',
    ],
  },
  {
    id: 'sp-p25',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Parks Crew Return-per-Crew-Day Ranking',
    scenario:
      'A city parks department allocates limited weekend crew-days across four maintenance requests. Rank them purely by **resident visits improved per crew-day** (highest ratio first).',
    prompt: 'Order these four park projects from HIGHEST impact per crew-day (top) to LOWEST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Repave scenic overlook spur (10 crew-days, 600 weekend visits improved)',
      'Clear fallen branches blocking main loop trail (2 crew-days, 1,200 weekend visits improved)',
      'Replace broken fountain pump at central plaza (4 crew-days, 1,000 weekend visits improved)',
      'Repair dugout bench at quiet east ballfield (3 crew-days, 450 weekend visits improved)',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Parks Projects · Raw Weekend Visits Improved',
      xLabel: 'Project',
      yLabel: 'Weekend Visits',
      seriesLabel: 'Total Visits',
      points: [
        { label: 'Main Trail (2d)', value: 1200 },
        { label: 'Fountain Pump (4d)', value: 1000 },
        { label: 'Overlook Spur (10d)', value: 600 },
        { label: 'Ballfield Bench (3d)', value: 450 },
      ],
    },
    accessibleDescription:
      'Bar chart comparing raw weekend visits improved alongside crew-days: Main Trail 1200 (2d), Fountain Pump 1000 (4d), Overlook Spur 600 (10d), Ballfield Bench 450 (3d).',
    hints: [
      'Do not rank by total visits alone — divide visits by crew-days for every project.',
      'Compare the two smallest projects’ per-day return against the 10-day repaving project.',
      'Small effort tasks with broad reach beat expensive low-traffic repaving.',
    ],
  },
  {
    id: 'sp-p26',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Library Digital Team Weekly Hour Allocation',
    scenario:
      'A municipal library’s digital team has 40 net developer hours this week. Four whole-item backlog candidates compete (no partial builds allowed): Audio player speed control (12 hrs, 180 monthly users helped), Large-print search filter (16 hrs, 288 users), Auto-renewal SMS alert (20 hrs, 320 users), and Staff export button (8 hrs, 80 users).',
    prompt: 'What is the maximum total number of monthly users helped by selecting a combination fitting inside 40 hours?',
    questionType: 'numerical',
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Weekly Net Capacity',
      totalValue: 40,
      unit: 'hrs',
      segments: [
        { label: 'Unallocated Dev Hours', amountLabel: '40 hrs max', value: 40, color: '#38bdf8', isUnknown: true },
        { label: 'Fixed Support Overhead', amountLabel: 'Already deducted', value: 0, color: '#64748b' },
      ],
      note: 'Audio speed: 12h / 180u · Large-print: 16h / 288u · SMS alert: 20h / 320u · Staff export: 8h / 80u.',
    },
    accessibleDescription:
      'Capacity bar showing 40 net developer hours available to pack whole features among four candidates with given hour costs and monthly users helped.',
    hints: [
      'Compute users helped per hour for each feature (18, 16, 15, and 10).',
      'Compare combinations like 16+20 hrs vs. 12+20+8 hrs vs. 12+16+8 hrs.',
      'Verify your total hours never exceed 40 before reporting total users.',
    ],
  },
  {
    id: 'sp-p27',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Defending a 15% Maintenance Reserve',
    scenario:
      'Your EdTech startup’s board asks why you do not schedule 100% of engineering hours onto new revenue features next quarter. You want to preserve a 15% reserve strictly for bug fixes, dependency upgrades, and surprise school-district onboarding spikes.',
    prompt: 'Write 2–3 sentences justifying why reserving 15% buffer capacity delivers faster long-term feature delivery than running at 100% utilization.',
    questionType: 'short_written',
    rubricCriteria: [
      'Explains that 100% utilization causes surprise bugs/incidents to derail committed feature dates',
      'Connects maintenance/upgrades to preventing compounding technical debt or slower velocity later',
      'Frames the buffer as protecting predictability and customer trust (not wasted idle time)',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Proposed Quarterly Capacity Plan',
      totalValue: 100,
      unit: '%',
      segments: [
        { label: 'New Revenue Features', amountLabel: '75%', value: 75, color: '#38bdf8' },
        { label: 'Reliability & Tech Debt', amountLabel: '10%', value: 10, color: '#a855f7' },
        { label: 'Proposed Buffer Reserve', amountLabel: '15%', value: 15, color: '#f59e0b' },
      ],
    },
    accessibleDescription:
      'Quarterly capacity allocation bar: 75% new revenue features, 10% reliability and tech debt, and 15% proposed buffer reserve.',
    hints: [
      'Contrast predictable plans against cascading delays when unbuffered teams hit production bugs.',
      'Point out how ignored maintenance quietly slows future sprints.',
      'Frame the 15% as schedule insurance that keeps school launches reliable.',
    ],
  },
  {
    id: 'sp-p28',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Hospital Pharmacy Night-Shift Balancing',
    scenario:
      'A 24-hour hospital pharmacy faces a sudden 2-pharmacist shortage on night shifts this week while inpatient chemotherapy prep remains mandatory. You must reallocate workload safely without triggering medication errors or burnout.',
    prompt: 'Select ALL capacity decisions that responsibly balance patient safety and sustainable staffing.',
    questionType: 'multi_select',
    options: [
      'Defer routine non-urgent outpatient refill batches to the fully staffed morning shift',
      'Cross-assign a float technician to handle barcode stocking so licensed pharmacists focus solely on sterile compounding and checks',
      'Keep full outpatient refill targets unchanged on nights and simply ask remaining pharmacists to skip verification double-checks',
      'Cap consecutive 12-hour night shifts and bring in PRN (as-needed) relief pharmacists for Friday–Sunday peaks',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Night-Shift Pharmacy Load Balancing',
      deadlineLabel: 'Shortage: -2 Pharmacists This Week',
      members: [
        { name: 'Night Pharmacists', role: 'Sterile Prep', workloadPct: 120, task: 'Chemo + ER + refills', status: 'overloaded' },
        { name: 'Day Shift Team', role: 'Full Staff', workloadPct: 72, task: 'Outpatient & inventory', status: 'on-track' },
        { name: 'Float Techs', role: 'Support', workloadPct: 55, task: 'Stocking & intake', status: 'available' },
      ],
    },
    accessibleDescription:
      'Hospital pharmacy staffing board showing night pharmacists overloaded at 120%, day shift at 72%, and float techs available at 55%.',
    hints: [
      'Shift non-urgent work to teams with spare capacity rather than cutting safety checks.',
      'Match tasks to licensure so scarce pharmacists concentrate strictly on clinical judgment.',
      'Three actions protect both patient safety and clinician stamina.',
    ],
  },
  {
    id: 'sp-p29',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Grocery Chain Cost-of-Delay Sequencing',
    scenario:
      'A regional grocery chain has ONE analytics squad working sequentially on two projects over a 10-week quarter (no parallel build). Feature X (Shrinkage Alerts) takes 3 weeks to build and saves $14,000/week once live. Feature Y (Loyalty Promo Bundle) takes 2 weeks to build and earns $10,000/week once live. Value starts accruing the week immediately after launch through Week 10.',
    prompt: 'How many MORE dollars does the optimal build sequence generate over the 10-week horizon compared to the worse sequence?',
    questionType: 'numerical',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Feature Economics · Build Time vs. Weekly Value',
      xLabel: 'Feature',
      yLabel: 'Weekly Value ($)',
      seriesLabel: '$/Week Once Live',
      points: [
        { label: 'Shrinkage Alerts (3w)', value: 14000 },
        { label: 'Loyalty Bundle (2w)', value: 10000 },
      ],
      table: {
        headers: ['Sequence', 'First Live Wk', 'Second Live Wk'],
        rows: [
          ['X then Y', 'X: Wks 4–10 (7w)', 'Y: Wks 6–10 (5w)'],
          ['Y then X', 'Y: Wks 3–10 (8w)', 'X: Wks 6–10 (5w)'],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and sequence table comparing Shrinkage Alerts ($14,000/week, 3 weeks build) and Loyalty Bundle ($10,000/week, 2 weeks build) over a 10-week horizon.',
    hints: [
      'Notice the second feature finishes at the end of Week 5 in BOTH sequences (so it runs 5 weeks either way).',
      'Compute total value of X-first (7×14k + 5×10k) and Y-first (8×10k + 5×14k).',
      'Subtract the smaller total from the larger total (or compare 3×10k vs 2×14k!).',
    ],
  },
  {
    id: 'sp-p30',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'resource-allocation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Airline Hangar Mid-Quarter Budget Cut',
    scenario:
      'Midway through Q2, an airline slashes its hangar tools budget by 30%. Three active initiatives are left: mandatory avionics calibration benches (safety compliance), predictive engine-wear sensor kits (projected to cut delays by 18% this winter), and breakroom espresso machines plus lounge wall graphics.',
    prompt: 'Which reallocation strategy handles the 30% cut most responsibly?',
    questionType: 'situational_judgment',
    options: [
      'Fully fund mandatory avionics calibration, preserve the predictive sensor pilot on high-delay routes to validate ROI, and cancel breakroom espresso/graphics while documenting deferred items for Q4 review.',
      'Apply a flat 30% cut evenly across every single line item including calibration benches so no department feels singled out.',
      'Cut the predictive engine-wear pilot entirely so the hangar keeps visible lounge perks for morale.',
      'Spend the remaining budget immediately on lounge upgrades before finance notices, and request emergency funding later for calibration.',
    ],
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Revised Q2 Hangar Budget (After 30% Cut)',
      totalValue: 70,
      unit: '%',
      segments: [
        { label: 'Avionics Calibration (Mandatory)', amountLabel: '45%', value: 45, color: '#ef4444' },
        { label: 'Remaining Discretionary', amountLabel: '25%', value: 25, color: '#38bdf8', isUnknown: true },
      ],
      note: 'Original asks: Sensor kit rollout (35%) · Lounge espresso & graphics (20%).',
    },
    accessibleDescription:
      'Budget bar showing 70% remaining after a 30% cut: 45% required for avionics calibration and 25% discretionary against 35% sensor rollout and 20% lounge perks.',
    hints: [
      'Flat percentage cuts across unequal-priority items starve safety and high-ROI programs.',
      'Ask which discretionary investment still works powerfully when phased as a focused pilot.',
      'Document deferred items cleanly so teams know why they paused and when they will be revisited.',
    ],
  },

  // ================= RISK, SCOPE & REVERSIBILITY (sp-p31 .. sp-p40: E, E, E, M, M, M, M, H, H, H) =================
  {
    id: 'sp-p31',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Botanical Garden Two-Way Door Decision',
    scenario:
      'A botanical garden’s leadership team debates four agenda items this Tuesday. One is a highly reversible "two-way door" experiment that can move fast with minimal analysis; the other three carry major cost, contract, or ecological consequences.',
    prompt: 'Which decision is the clearest reversible two-way door that should be greenlit quickly as a test?',
    questionType: 'scenario_mcq',
    options: [
      'Testing a new QR audio-tour sign at the conservatory entrance for two weekends',
      'Signing a 10-year exclusive catering contract with a single wedding vendor',
      'Removing three heritage oak trees to expand the south parking apron',
      'Demolishing the historic glasshouse boiler room before ordering the replacement',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Tuesday Board Agenda · 4 Proposals',
      deadlineLabel: 'Review Time: 45 Minutes',
      members: [
        { name: 'Visitor Experience', role: 'Proposal A', workloadPct: 35, task: '2-weekend QR audio-tour sign', status: 'available' },
        { name: 'Events Team', role: 'Proposal B', workloadPct: 70, task: '10-yr exclusive catering deal', status: 'pending' },
        { name: 'Grounds Crew', role: 'Proposal C', workloadPct: 60, task: 'Heritage oak parking expansion', status: 'pending' },
        { name: 'Facilities', role: 'Proposal D', workloadPct: 80, task: 'Boiler room demolition plan', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Board agenda showing four botanical garden proposals across teams: 2-weekend QR sign, 10-year catering contract, heritage oak removal, and boiler room demolition.',
    hints: [
      'Two-way doors let you walk right back out cheaply if data disappoints.',
      'Contracts, demolition, and removing mature trees cannot be easily undone.',
      'Fast action on low-risk experiments frees leadership time for irreversible choices.',
    ],
  },
  {
    id: 'sp-p32',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Youth Soccer Tournament Rain Scope Cuts',
    scenario:
      'Heavy morning rain shrinks setup time for a 24-team youth soccer tournament from 4 hours to 90 minutes. You need to de-scope non-essential extras while protecting player safety, match fairness, and communication.',
    prompt: 'Select ALL items that are safe to CUT or DEFER today so the tournament still runs safely.',
    questionType: 'multi_select',
    options: [
      'Inflatable sponsor archway over the picnic lawn',
      'Inspecting wet goal-post anchors and slick turf corners for tripping hazards',
      'Setting up a backup photo booth with printed custom frames',
      'Publishing live updated field schedules to parents’ phones when games shift',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Compressed Setup Window · 90 Minutes Left',
      horizonLabel: '7:30 AM – 9:00 AM Kickoff',
      items: [
        { label: 'Goal anchors & turf safety check', window: '35 min', startPct: 0, spanPct: 38 },
        { label: 'Live parent schedule SMS', window: '20 min', startPct: 40, spanPct: 22 },
        { label: 'Sponsor archway & photo booth', window: '55 min', startPct: 0, spanPct: 60 },
      ],
    },
    accessibleDescription:
      '90-minute compressed timeline showing safety checks (35m), live schedule SMS (20m), and optional sponsor archway and photo booth (55m).',
    hints: [
      'When time collapses, protect safety and core coordination first.',
      'Decorative sponsorships and photo extras never stop kids from playing safely.',
      'Select only the optional crowd-pleasers that do not affect safety or logistics.',
    ],
  },
  {
    id: 'sp-p33',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'De-Scoping a Festival Ticket App MVP',
    scenario:
      'A freelance app studio has 6 days left before a local music festival sells 5,000 tickets. The client suddenly asks for two bonus features: an interactive AR stage filter and live merchandise stock animations. Adding either threatens load-testing of the payment checkout.',
    prompt: 'Which recommendation protects the festival most effectively?',
    questionType: 'situational_judgment',
    options: [
      'Recommend shipping reliable checkout, QR ticket scanning, and offline ticket caching on time, and defer AR filters and stock animations to a post-launch or next-edition release.',
      'Build the AR stage filter quietly and skip checkout load-testing to hit the same launch day.',
      'Attempt both bonus features plus load-testing with zero scope cut and tell the client "we will see how Friday looks."',
      'Delay ticket sales opening by 2 weeks without consulting the festival organizer.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Scope Creep vs. Checkout Reliability',
      nodes: [
        { id: 'ar', label: 'AR Filter + Animations', role: 'option' },
        { id: 'load', label: 'Checkout Load Testing', role: 'premise' },
        { id: 'sales', label: '5,000 Smooth Ticket Sales', role: 'outcome' },
      ],
      edges: [
        { from: 'ar', to: 'load', label: 'consumes time for', kind: 'blocks' },
        { from: 'load', to: 'sales', label: 'protects', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Diagram showing AR filters and animations consuming time needed for checkout load testing, which directly protects 5,000 ticket sales.',
    hints: [
      'Separate core reliability (buying and scanning tickets) from novelty delighters.',
      'Skipping load tests on a fixed-date ticket drop invites high-profile crashes.',
      'Give the client a clear choice anchored in launch risk.',
    ],
  },
  {
    id: 'sp-p34',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Healthcare Billing Risk-First Sequencing',
    scenario:
      'A clinic group is migrating billing software across 12 locations. To catch fatal flaws cheaply before spending months polishing screens, the lead sequences work from highest uncertainty/risk down to low-risk polish.',
    prompt: 'Order these four tasks from FIRST (top — highest risk to validate early) to LAST (bottom — safest to leave for last).',
    questionType: 'ordering',
    orderingItems: [
      'Customize invoice PDF header colors and clinic logo spacing',
      'Test live insurance-claim EDI submission and rejection codes with one real payer sandbox',
      'Migrate 200 historical billing records in a dry run to check schema mismatches and rounding errors',
      'Add keyboard shortcuts for power users filtering paid monthly statements',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Billing Migration Risk-Reduction Queue',
      items: [
        'Customize invoice PDF header colors and clinic logo spacing',
        'Test live insurance-claim EDI submission and rejection codes with one real payer sandbox',
        'Migrate 200 historical billing records in a dry run to check schema mismatches and rounding errors',
        'Add keyboard shortcuts for power users filtering paid monthly statements',
      ],
      constraints: [
        'If insurance EDI submissions fail, the entire billing system cannot legally go live.',
        'Historical data rounding bugs are expensive to discover after cutover.',
        'Shortcuts and PDF cosmetics carry zero migration-failure risk.',
      ],
    },
    accessibleDescription:
      'Ordering board listing four billing migration tasks ranging from external insurance EDI testing and historical data dry runs to shortcuts and PDF cosmetics.',
    hints: [
      'Validate the single riskiest external assumption first — if payer EDI breaks, nothing else matters.',
      'Next uncover silent data-corruption risks with a small dry run.',
      'Leave convenience shortcuts and brand styling for the safe tail end.',
    ],
  },
  {
    id: 'sp-p35',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cold-Chain Sensor Pilot vs. Fleet Swap',
    scenario:
      'A refrigerated food distributor considers replacing temperature loggers across all 180 trucks with a cheaper Bluetooth vendor. Full fleet replacement costs $360,000 and locks into a 3-year contract; a 6-truck 30-day pilot costs $12,000 and is fully cancellable.',
    prompt: 'Why is prioritizing the 6-truck pilot stronger than buying the full 180-truck swap immediately?',
    questionType: 'scenario_mcq',
    options: [
      'It spends ~3% of full capital to test real sub-zero battery and signal dropout risks while keeping the switch reversible.',
      'It guarantees zero spoiled cargo across the remaining 174 trucks for the next three years.',
      'It avoids ever having to read vendor datasheets or warranty contracts.',
      'It maximizes the bulk volume discount available from signing a 3-year commitment upfront.',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Cold-Chain Upgrade · Downside Capital Exposure ($k)',
      xLabel: 'Approach',
      yLabel: 'Dollars at Risk ($k)',
      seriesLabel: 'Committed Spend',
      points: [
        { label: 'Full 180-Truck Swap', value: 360 },
        { label: '6-Truck 30-Day Pilot', value: 12 },
      ],
    },
    accessibleDescription:
      'Bar chart comparing committed downside exposure: $360k for full 180-truck swap versus $12k for a reversible 6-truck 30-day pilot.',
    hints: [
      'Compare the cost of learning that Bluetooth fails inside metal freezer trailers.',
      'Discounts only help if the hardware actually performs reliably in real conditions.',
      'Reversible small bets cap downside risk before locking into long contracts.',
    ],
  },
  {
    id: 'sp-p36',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Expected Savings of a Canary Rollout',
    scenario:
      'An e-commerce team estimates a severe checkout outage would cost $60,000 in lost sales and recovery. Launching directly carries a 25% chance of that outage. Setting up a canary rollout costs $4,000 in extra engineering work and lowers the outage probability to 5%.',
    prompt: 'What is the net expected savings (in dollars) of investing in the canary rollout versus launching directly?',
    questionType: 'numerical',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Checkout Migration · Outage Probability (%)',
      xLabel: 'Rollout Strategy',
      yLabel: 'Outage Risk (%)',
      seriesLabel: 'Failure Probability',
      points: [
        { label: 'Direct Launch ($0 setup)', value: 25 },
        { label: 'Canary Rollout ($4k setup)', value: 5 },
      ],
      note: 'Potential severe outage loss = $60,000.',
    },
    accessibleDescription:
      'Bar chart comparing outage probability: 25% for direct launch ($0 setup) versus 5% for canary rollout ($4,000 setup), given a $60,000 potential outage loss.',
    hints: [
      'Expected outage loss = probability × $60,000.',
      'Compare direct launch expected loss against canary total expected cost (setup fee + reduced expected loss).',
      'Subtract canary total expected cost from direct launch expected loss.',
    ],
  },
  {
    id: 'sp-p37',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Insurance Portal Rollback Trigger Design',
    scenario:
      'An insurance claims portal is upgrading its PDF upload parser on Tuesday evening. Past upgrades occasionally rejected scanned mobile photos silently without alerting agents. Your director approves the launch only if you pair it with a clear risk-bounded rollback plan.',
    prompt: 'Write 2–3 sentences specifying a concrete warning signal (metric/threshold), the trigger time window, and the exact rollback action.',
    questionType: 'short_written',
    rubricCriteria: [
      'Defines an observable failure metric or threshold (e.g., error rate, failed uploads, latency)',
      'Sets a clear monitoring time window or check cadence',
      'Names the exact reversible rollback action and owner/communication',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'PDF Parser Upgrade · Guardrail Plan',
      tradeOffs: [
        { label: 'Silent failure risk', impact: 'Mobile claim photos rejected unnoticed', risk: 'high' },
        { label: 'Automated alert + revert', impact: 'Limits exposure to minutes, not days', risk: 'low' },
      ],
    },
    accessibleDescription:
      'Risk board contrasting silent mobile claim photo rejections (high risk) against automated alerts and fast revert (low risk).',
    hints: [
      'Avoid vague triggers like "if things look bad" — state a measurable threshold.',
      'Include how long you watch after deploy before calling it healthy or rolling back.',
      'Specify returning to the previous parser immediately instead of hot-fixing under stress.',
    ],
  },
  {
    id: 'sp-p38',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Delivery Drone Geofenced Launch Trade-Off',
    scenario:
      'An autonomous medical-delivery drone startup discovers 48 hours before launch that heavy crosswinds above 22 mph cause rare 1-second GPS drift over tall downtown buildings. Rural low-rise hospital routes experience zero tall-building drift and wind alerts trigger reliably below 18 mph. Investors want "some launch milestone" this week.',
    prompt: 'Which launch strategy manages safety risk and learning value most responsibly?',
    questionType: 'situational_judgment',
    options: [
      'Hold downtown routes completely until the navigation patch is certified, and run a limited, weather-capped (under 15 mph) geofenced pilot strictly along approved rural low-rise hospital corridors with live human override.',
      'Launch full citywide downtown routes on schedule because GPS drift is "rare" and investors expect headlines.',
      'Cancel the entire company’s drone program permanently despite safe rural performance.',
      'Disable the wind warning sensor temporarily so deliveries keep hitting SLA targets during breezy afternoons.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Drone Launch Risk Partitioning',
      nodes: [
        { id: 'dt', label: 'Downtown High-Rise (>22 mph)', role: 'factor' },
        { id: 'ru', label: 'Rural Low-Rise (<15 mph cap)', role: 'option' },
        { id: 'hum', label: 'Live Human Override', role: 'premise' },
        { id: 'safe', label: 'Safe Milestone + Field Data', role: 'outcome' },
      ],
      edges: [
        { from: 'dt', to: 'safe', label: 'unacceptable risk', kind: 'contradicts' },
        { from: 'ru', to: 'safe', label: 'bounded scope', kind: 'supports' },
        { from: 'hum', to: 'safe', label: 'fail-safe', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing downtown high-rise wind risk contradicting safety, while rural low-rise routes capped under 15 mph with live human override support a safe milestone.',
    hints: [
      'Look for scope partitioning — you rarely have to choose strictly between reckless full launch and total shutdown.',
      'Never compromise safety margins or hide sensor warnings for milestone optics.',
      'Pair bounded geography with hard weather caps and human override.',
    ],
  },
  {
    id: 'sp-p39',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Museum Archive Risk-Adjusted Sequencing',
    scenario:
      'A national museum has funding to digitize four collections over 18 months. Risk factors vary sharply: brittle nitrate film risks spontaneous chemical loss this year, fragile 19th-century letters face moderate fading, sturdy bronze coins are stable for centuries, and already-backed-up 2015 digital brochures only need format renaming.',
    prompt: 'Order these four collections from FIRST (top — highest irreversible-loss risk) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Re-tag filenames on already backed-up 2015 digital exhibition brochures',
      'Scan decomposing 1930s nitrate film reels stored near their degradation limit',
      'Photograph sturdy bronze coins sealed in climate-controlled trays',
      'Digitize fading 19th-century handwritten correspondence under moderate light risk',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Archive Estimated Time to Irreversible Degradation',
      horizonLabel: '6 Months → Centuries',
      items: [
        { label: '2015 backed-up brochures', window: 'Already digital', startPct: 75, spanPct: 25 },
        { label: 'Bronze coins in sealed trays', window: 'Centuries stable', startPct: 55, spanPct: 45 },
        { label: '1930s nitrate film reels', window: 'Loss window < 12 mo', startPct: 0, spanPct: 20 },
        { label: '19th-century fading letters', window: 'Gradual fading', startPct: 22, spanPct: 30 },
      ],
    },
    accessibleDescription:
      'Timeline comparing irreversible loss windows across four museum collections: nitrate film (<12 months), fading letters, stable bronze coins, and already-digitized brochures.',
    hints: [
      'Prioritize assets where delay destroys irreplaceable value permanently.',
      'Physical aging risks come ahead of items already safely duplicated digitally.',
      'Sturdy metal artifacts wait comfortably behind fragile paper and volatile film.',
    ],
  },
  {
    id: 'sp-p40',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'risk-tradeoffs',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pharma Packaging Irreversible Red Flags',
    scenario:
      'A pharmaceutical packaging plant reviews a rapid cost-cutting proposal to change blister-pack foil suppliers and shorten lot-traceability retention. Leadership needs to spot every irreversible, high-consequence risk flag before approving speed.',
    prompt: 'Select ALL proposals that carry severe, hard-to-reverse regulatory or patient-safety risk and must NOT be fast-tracked.',
    questionType: 'multi_select',
    options: [
      'Skipping moisture-barrier stability testing for a cheaper blister-pack foil before mass runs',
      'Shortening lot-traceability batch archive retention below mandatory recall regulations',
      'Changing the outer shipping carton tape from blue to plain kraft brown (same adhesive strength)',
      'Removing automated barcode-mismatch optical cameras from the labeling line to save 4 seconds per crate',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Cost-Cutting Proposals Under Review',
      deadlineLabel: 'Pre-Approval Audit',
      members: [
        { name: 'Procurement', role: 'Packaging', workloadPct: 65, task: 'Cheaper foil (skip stability test)', status: 'pending' },
        { name: 'Records Team', role: 'Compliance', workloadPct: 55, task: 'Shorter batch retention period', status: 'pending' },
        { name: 'Warehouse', role: 'Shipping', workloadPct: 40, task: 'Kraft brown vs. blue carton tape', status: 'available' },
        { name: 'Line Ops', role: 'Labeling', workloadPct: 80, task: 'Remove barcode-mismatch camera', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Team board listing four packaging cost-cutting proposals under review: untested cheaper foil, shorter batch retention, kraft brown tape swap, and removing barcode cameras.',
    hints: [
      'High-consequence safety and legal controls should never be treated as fast two-way doors.',
      'Notice which single option changes cosmetics without weakening protection or traceability.',
      'Three proposals risk recalls, illegal records, or patient harm.',
    ],
  },

  // ================= STAKEHOLDER ALIGNMENT & SEQUENCING (sp-p41 .. sp-p50: E, E, E, M, M, M, M, H, H, H) =================
  {
    id: 'sp-p41',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'University Bookstore Conflicting Requests',
    scenario:
      'During finals week, two assistant managers email you separate tasks due at 3:00 PM today: one wants textbook buyback receipts reconciled for accounting, and the other wants display racks rearranged for summer merch. You only have time to finish one by 3:00 PM.',
    prompt: 'What is the clearest first step to align both managers quickly?',
    questionType: 'scenario_mcq',
    options: [
      'Check briefly with both managers together, recommend reconciling receipts first for the accounting cutoff, and confirm summer racks shift to 4:00 PM.',
      'Quietly pick whichever task feels easier and leave the other manager waiting until 3:00 PM to find out.',
      'Attempt 50% of receipt reconciliation and 50% of rack rearranging so neither finishes on time.',
      'Forward both emails to the university chancellor asking them to decide your afternoon schedule.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Same-Hour Capacity Conflict · 3:00 PM Cutoff',
      nodes: [
        { id: 'you', label: 'Staff Lead (1 slot)', role: 'entity' },
        { id: 'acc', label: 'Mgr A: Buyback Receipts', role: 'option' },
        { id: 'mer', label: 'Mgr B: Summer Racks', role: 'option' },
      ],
      edges: [
        { from: 'acc', to: 'you', label: 'due 3 PM', kind: 'blocks' },
        { from: 'mer', to: 'you', label: 'due 3 PM', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Diagram showing one staff lead receiving two competing 3:00 PM tasks: buyback receipts from Manager A and summer racks from Manager B.',
    hints: [
      'Surface the conflict early rather than surprising a stakeholder at the deadline.',
      'Bring a clear, reasonable proposal instead of leaving managers guessing.',
      'Avoid unnecessary top-level escalation for routine daily trade-offs.',
    ],
  },
  {
    id: 'sp-p42',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Declining a Last-Minute Catering Add-On',
    scenario:
      'Two hours before a 180-guest wedding dinner, the event planner asks your kitchen to add a brand-new nut-free plated risotto course that was not on the signed menu. Your chefs are fully booked finishing the main salmon and vegetarian entrées.',
    prompt: 'Which response declines the request respectfully while offering a workable alternative?',
    questionType: 'situational_judgment',
    options: [
      '"Adding a new risotto now would delay all 180 main entrées and create allergy cross-contact risk. We can safely prepare sealed allergy-safe herb salads and roasted vegetables immediately instead — does that work?"',
      '"No, that is totally unreasonable two hours before dinner — read the contract."',
      '"Sure, we will try to squeeze it in!" (knowing salmon entrées will likely go out 30 minutes cold).',
      'Ignore the request and silently skip serving the risotto guests.',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Catering Kitchen · 2 Hours to Service',
      deadlineLabel: '180 Guests Seated 6:30 PM',
      members: [
        { name: 'Hot Line', role: 'Chefs', workloadPct: 98, task: 'Salmon & veg entrées', status: 'overloaded' },
        { name: 'Cold Prep', role: 'Pantry', workloadPct: 55, task: 'Salads & allergy-safe sides', status: 'available' },
      ],
    },
    accessibleDescription:
      'Catering kitchen board showing hot line overloaded at 98% on salmon and veg entrées while cold prep has capacity at 55% for allergy-safe sides.',
    hints: [
      'Explain the "why" factually (schedule + safety) without sounding defensive.',
      'Never say yes to an impossible add-on just to stay polite in the moment.',
      'Offer the best safe alternative using real available capacity.',
    ],
  },
  {
    id: 'sp-p43',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Open-Source Roadmap Trade-Off Note',
    scenario:
      'You maintain a popular open-source charting library. Users keep requesting dark-mode exports, yet your two volunteer maintainers must first patch a security bug and fix mobile tooltips. Order the elements of a transparent community roadmap post.',
    prompt: 'Order these four message parts from FIRST (top) to LAST (bottom) for clearest stakeholder alignment.',
    questionType: 'ordering',
    orderingItems: [
      'Invite community contributors to comment on or help prototype dark-mode exports',
      'Acknowledge user enthusiasm for dark-mode exports directly',
      'Explain the concrete priority criteria (active security patch & broken mobile UX first)',
      'Share the realistic target milestone for revisiting dark-mode exports',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Community Roadmap Communication Flow',
      items: [
        'Invite community contributors to comment on or help prototype dark-mode exports',
        'Acknowledge user enthusiasm for dark-mode exports directly',
        'Explain the concrete priority criteria (active security patch & broken mobile UX first)',
        'Share the realistic target milestone for revisiting dark-mode exports',
      ],
      constraints: [
        'Stakeholders listen best when they feel heard before hearing a "not yet."',
        'Rationale must explain *why* other items precede their request.',
        'Close with timing expectations and a constructive way to participate.',
      ],
    },
    accessibleDescription:
      'Ordering board with four elements of an open-source roadmap update: acknowledge demand, explain criteria, share revisit milestone, and invite contributors.',
    hints: [
      'Validate the request first so readers know you read their feedback.',
      'Follow immediately with objective ranking criteria.',
      'Finish with future timing and an invitation to help move it forward.',
    ],
  },
  {
    id: 'sp-p44',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Loyalty Program Joint Scoring Workshop',
    scenario:
      'A retail chain brings Marketing, Store Operations, and IT together to rank 12 loyalty-app proposals. In prior meetings, the loudest speaker always won. You want objective, shared evaluation criteria agreed BEFORE debating individual features.',
    prompt: 'Select ALL criteria that make the joint scoring workshop fair, transparent, and actionable.',
    questionType: 'multi_select',
    options: [
      'Agreed weighting across measurable customer retention, store-staff effort, and build cost',
      'Explicit "must-pass" compliance and data-privacy gate checked prior to scoring',
      'Bonus points awarded strictly to whichever department requested the feature first',
      'Clear tie-breaker rule defined in advance (e.g., favor the smaller reversible test)',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Shared Prioritization Framework · 3 Departments',
      nodes: [
        { id: 'mkt', label: 'Marketing', role: 'entity' },
        { id: 'ops', label: 'Store Ops', role: 'entity' },
        { id: 'it', label: 'IT Engineering', role: 'entity' },
        { id: 'rub', label: 'Shared Weighted Rubric', role: 'premise' },
      ],
      edges: [
        { from: 'mkt', to: 'rub', label: 'agrees criteria', kind: 'supports' },
        { from: 'ops', to: 'rub', label: 'agrees criteria', kind: 'supports' },
        { from: 'it', to: 'rub', label: 'agrees criteria', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing Marketing, Store Ops, and IT all feeding into a shared weighted rubric prior to ranking proposals.',
    hints: [
      'Agreeing *how* to score before arguing *what* wins removes political bias.',
      'First-come-first-served rewards fast emails instead of business value.',
      'Three practices make multi-team scoring durable and fair.',
    ],
  },
  {
    id: 'sp-p45',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Sequencing Visible Wins With Backend Hygiene',
    scenario:
      'A public health clinic needs two things this quarter: migrating its brittle vaccine-inventory database (invisible to nurses, critical to stop outages) and fixing a frustrating one-click refill button (visible win nurses complain about daily). Nurses are losing trust in IT after months of slow updates.',
    prompt: 'Which sequencing plan best sustains stakeholder trust while completing essential backend hygiene?',
    questionType: 'scenario_mcq',
    options: [
      'Ship the quick one-click refill fix in Week 1 to restore trust, then lock Weeks 2–5 for the vaccine database migration with weekly progress checkpoints.',
      'Ignore the database migration all quarter and build three cosmetic portal themes so nurses smile.',
      'Go silent for 6 weeks doing only database work and refuse to touch the refill button until next year.',
      'Run both major changes directly on live clinic hours simultaneously to appear fast.',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Clinic IT Backlog · Stakeholder Pulse',
      deadlineLabel: 'Q2 Horizon: 6 Weeks',
      members: [
        { name: 'Clinical Nurses', role: 'End Users', workloadPct: 90, task: 'Daily friction: refill button (1 wk)', status: 'blocked', dependsOn: 'One-click fix' },
        { name: 'DB Engineering', role: 'Backend', workloadPct: 80, task: 'Brittle vaccine DB migration (4 wks)', status: 'on-track' },
        { name: 'Clinic Admin', role: 'Cosmetic', workloadPct: 35, task: '3 optional portal themes', status: 'available' },
      ],
    },
    accessibleDescription:
      'Clinic board showing nurses experiencing daily friction on a 1-week refill button fix, DB Engineering facing a 4-week vaccine database migration, and admin requesting optional themes.',
    hints: [
      'Quick low-effort wins earn goodwill that buys political runway for invisible foundational work.',
      'Still never defer critical infrastructure indefinitely — give it protected contiguous time.',
      'Visible checkpoints prevent stakeholders from thinking IT went silent.',
    ],
  },
  {
    id: 'sp-p46',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Saying "Not Yet" to a Major B2B Customer',
    scenario:
      'A large B2B analytics customer requests a custom PDF watermarks export right before renewal, yet building it would delay a multi-tenant encryption upgrade protecting ALL 90 customers. Your product manager asks you to draft the note explaining the deferral honestly without damaging the relationship.',
    prompt: 'Write 2–3 sentences acknowledging the customer’s request, explaining the priority rationale clearly, and offering either a workaround or a concrete revisit date.',
    questionType: 'short_written',
    rubricCriteria: [
      'Acknowledges the customer’s watermark request and renewal importance respectfully',
      'Explains transparently that security/encryption protecting all customers takes priority right now',
      'Provides a concrete workaround or specific timeline to revisit the custom export',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Renewal Request vs. Platform Security',
      tradeOffs: [
        { label: 'Custom PDF watermark', impact: 'Helps 1 enterprise account', risk: 'low' },
        { label: 'Multi-tenant encryption', impact: 'Protects all 90 customer accounts', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Trade-off board comparing a custom PDF watermark (1 account) against multi-tenant encryption protecting all 90 accounts.',
    hints: [
      'Lead with empathy and respect for why they asked for watermarking.',
      'Frame the encryption upgrade as protecting *their* data alongside everyone else’s.',
      'End with a clear interim option or scheduled revisit milestone — never a vague "someday."',
    ],
  },
  {
    id: 'sp-p47',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Weighted Stakeholder Score for Transit App',
    scenario:
      'A municipal transit app committee agrees on a 100-point weighted rubric: Rider Impact (40%), Accessibility Compliance (35%), and Maintenance Ease (25%). Three competing stakeholder requests are scored 0–100 on each criterion:\n- Real-time Elevator Status: Impact 80, Accessibility 100, Maintenance 60\n- Dark-Mode Map Skin: Impact 60, Accessibility 40, Maintenance 80\n- Promo Banner Carousel: Impact 40, Accessibility 20, Maintenance 80.',
    prompt: 'What is the weighted priority score (in points) of the HIGHEST-ranked request?',
    questionType: 'numerical',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Transit Feature Raw Ratings (0–100 Scale)',
      xLabel: 'Feature',
      yLabel: 'Rider Impact Score',
      seriesLabel: 'Impact (40% wt)',
      points: [
        { label: 'Elevator Status', value: 80 },
        { label: 'Dark-Mode Skin', value: 60 },
        { label: 'Promo Carousel', value: 40 },
      ],
      table: {
        headers: ['Feature', 'Impact (40%)', 'Access. (35%)', 'Maint. (25%)'],
        rows: [
          ['Elevator Status', 80, 100, 60],
          ['Dark-Mode Skin', 60, 40, 80],
          ['Promo Carousel', 40, 20, 80],
        ],
      },
    },
    accessibleDescription:
      'Bar chart and scoring matrix for three transit features weighted 40% Rider Impact, 35% Accessibility Compliance, and 25% Maintenance Ease.',
    hints: [
      'Multiply each criterion score by its decimal weight (0.40, 0.35, 0.25).',
      'Sum the three weighted contributions for each candidate feature.',
      'Check Elevator Status carefully: 0.40×80 + 0.35×100 + 0.25×60.',
    ],
  },
  {
    id: 'sp-p48',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Breaking a VP Tie Without Drama',
    scenario:
      'At a global media platform, VP of Ad Revenue and VP of Subscriber Growth are deadlocked over Q3’s top engineering slot. Ad Revenue wants programmatic video pre-roll ads (projects +$1.2M/yr, risks higher churn). Subscriber Growth wants personalized audio playlists (projects +6% retention, harder to attribute in Q3). Both threaten to escalate if their pick is dropped.',
    prompt: 'Which action resolves the deadlock constructively while preserving executive alignment?',
    questionType: 'situational_judgment',
    options: [
      'Present a shared 1-page model translating both projects into net 12-month revenue minus churn risk, propose a bounded 4-week experiment (e.g., pre-roll on free-tier only vs. playlists for a control cohort), and document the agreed decision rule before leadership votes.',
      'Quietly pick Subscriber Growth because product teams usually prefer retention features over ads.',
      'Promise both VPs that engineering will launch both fully in Q3 even though capacity covers only one.',
      'Refuse to share numbers and ask them to settle the argument privately before talking to product.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Q3 Slot Deadlock · Common-Currency Trade-Off',
      nodes: [
        { id: 'ad', label: 'VP Ads: Pre-Roll (+$1.2M, churn risk)', role: 'option' },
        { id: 'sub', label: 'VP Growth: Playlists (+6% retention)', role: 'option' },
        { id: 'mod', label: 'Shared 12-Mo Net Value Model', role: 'premise' },
        { id: 'exp', label: 'Segmented 4-Wk Test', role: 'outcome' },
      ],
      edges: [
        { from: 'ad', to: 'mod', label: 'normalizes', kind: 'supports' },
        { from: 'sub', to: 'mod', label: 'normalizes', kind: 'supports' },
        { from: 'mod', to: 'exp', label: 'frames choice', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking both competing VP proposals into a shared 12-month net value model that frames a segmented 4-week experiment.',
    hints: [
      'When teams argue using different metrics (revenue vs. retention), translate both into one shared unit.',
      'Check if user segments (e.g., free tier vs. paid subscribers) let you test without sacrificing the whole base.',
      'Agreeing on the measurement rule ahead of time lowers political tension.',
    ],
  },
  {
    id: 'sp-p49',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Smart-City Traffic Pilot Coalition Plan',
    scenario:
      'A city plans an AI traffic-signal pilot across 15 busy intersections affecting bus riders, shop owners, cyclists, and police emergency dispatch. Past pilots stalled when residents learned about lane changes only on installation day.',
    prompt: 'Order these four coalition-alignment phases from FIRST (top) to LAST (bottom).',
    questionType: 'ordering',
    orderingItems: [
      'Expand pilot citywide using validated travel-time and bus-delay data',
      'Co-define success metrics and safety red lines with transit, police, and merchant reps',
      'Run a transparent 30-day test on 3 representative intersections with weekly public scorecards',
      'Publish final neighborhood notice and detour signage before installing sensors',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: '15-Intersection Pilot Stakeholder Coalition',
      nodes: [
        { id: 'bus', label: 'Transit Agency', role: 'entity' },
        { id: 'pol', label: 'Emergency Dispatch', role: 'entity' },
        { id: 'mer', label: 'Local Merchants', role: 'entity' },
        { id: 'res', label: 'Neighborhood Residents', role: 'entity' },
        { id: 'pil', label: 'AI Traffic-Signal Pilot', role: 'outcome' },
      ],
      edges: [
        { from: 'bus', to: 'pil', label: 'bus-delay impact', kind: 'supports' },
        { from: 'pol', to: 'pil', label: 'safety red lines', kind: 'blocks' },
        { from: 'mer', to: 'pil', label: 'loading & foot traffic', kind: 'questions' },
        { from: 'res', to: 'pil', label: 'detour notice needs', kind: 'questions' },
      ],
    },
    accessibleDescription:
      'Stakeholder coalition diagram connecting transit agency, emergency dispatch, local merchants, and neighborhood residents to the AI traffic-signal pilot.',
    hints: [
      'Stakeholders support experiments much faster when they help define success and red lines upfront.',
      'Give affected residents clear notice *before* changing street operations.',
      'Scale citywide only after the small pilot proves positive results.',
    ],
  },
  {
    id: 'sp-p50',
    skillSlug: 'strategic-prioritization',
    conceptSlug: 'stakeholder-alignment',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Aligning Product, Legal & Sales on Release Gate',
    scenario:
      'An enterprise security software release is split between Sales (wants immediate launch before quarter-end commission cutoff), Legal (needs updated data-processing addenda signed), and Product (found a medium-severity UI glitch in bulk exports). You must align all three groups on ONE clear go/no-go checklist.',
    prompt: 'Select ALL elements belonging in a durable cross-functional release gate agreement.',
    questionType: 'multi_select',
    options: [
      'Written sign-off owner named for each hard gate (Security, Legal DPA, Core Workflow QA)',
      'Explicit distinction between launch blockers (P0/legal) and known issues acceptable with documented workarounds (bulk-export UI glitch)',
      'Allowing Sales to unilaterally override Legal’s DPA gate if a deal is worth over $100,000',
      'Shared fallback launch date and pre-approved customer communication template if any hard gate slips',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Cross-Functional Release Gate Alignment',
      deadlineLabel: 'Quarter-End Cutoff: 5 Days',
      members: [
        { name: 'Sales', role: 'Revenue', workloadPct: 90, task: 'Close pending deals', status: 'pending' },
        { name: 'Legal', role: 'Compliance', workloadPct: 80, task: 'DPA addendum sign-off', status: 'blocked', dependsOn: 'Final review' },
        { name: 'Product/QA', role: 'Quality', workloadPct: 75, task: 'Classify export UI glitch', status: 'on-track' },
      ],
    },
    accessibleDescription:
      'Release gate board listing Sales pushing quarter-end deals, Legal awaiting DPA sign-off, and Product/QA classifying the export UI glitch.',
    hints: [
      'Ambiguity over who owns each veto creates last-minute blame and surprises.',
      'Not every bug blocks launch — separating hard gates from workaround-friendly glitches keeps teams moving.',
      'Revenue size never overrides legal compliance obligations.',
    ],
  },
];
