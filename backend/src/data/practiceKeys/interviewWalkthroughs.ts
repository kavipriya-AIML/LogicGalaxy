import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Interview & Problem Walkthroughs
 * (ipw-q1..ipw-q5 diagnostic + ipw-p01..ipw-p50 practice = 55 total).
 * NEVER import or bundle this file into the frontend build.
 */
export const INTERVIEW_WALKTHROUGHS_ALL_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= DIAGNOSTIC (q1 .. q5) =================
  'ipw-q1': {
    questionId: 'ipw-q1',
    questionType: 'scenario_mcq',
    correctOption: '"Should we focus mainly on helping students discover upcoming events, RSVP and track attendance, or also let clubs post and manage events?"',
    explanation: 'Clarifying core scope and primary user journeys prevents spending a 30-minute walkthrough solving the wrong problem.',
    reasoningSteps: [
      'Spot what the open-ended prompt leaves undefined: who uses it and which workflows matter most.',
      'Reject layout or visual-color questions that belong far later in the discussion.',
      'Pick the question that establishes clear product boundaries inside 30 minutes.',
    ],
    partialOptions: {
      '"Can I start drawing the navigation bar and home feed layout right away?"': 'Shows eagerness, yet skips confirming core scope and user goals first.',
    },
  },
  'ipw-q2': {
    questionId: 'ipw-q2',
    questionType: 'ordering',
    correctOption: 'Confirm data/window → Segment funnel drop → Inspect recent changes → Form ranked hypotheses',
    correctOrder: [
      'Confirm whether the spike is real in the data and check the exact time window',
      'Segment the funnel to pinpoint which step, device, or region shows the drop',
      'Inspect recent changes, promotions, and partner payment handoffs around that window',
      'Form ranked hypotheses and propose the smallest check to verify the top cause',
    ],
    explanation: 'Structured investigations verify the signal first, localize where it happens, check overlapping changes, and only then rank hypotheses and targeted checks.',
    reasoningSteps: [
      'Validate measurement trustworthiness and exact start time before chasing causes.',
      'Narrow the affected step, device, or region to shrink the search space.',
      'Compare that exact window against recent releases, promotions, or partner handoffs.',
      'End with ranked hypotheses and the smallest check that confirms or rules out the top one.',
    ],
  },
  'ipw-q3': {
    questionId: 'ipw-q3',
    questionType: 'multi_select',
    correctOption: 'Name fast-vs-stale risk, live-vs-timeout risk, and hybrid mitigation',
    correctOptions: [
      'Option A protects responsiveness during peak finals traffic, but creates the edge case where a student walks over for a book checked out 3 minutes ago.',
      'Option B eliminates stale availability, but risks slow waits or timeouts when hundreds of students search at the same time.',
      'A balanced mitigation is showing precomputed search results quickly while refreshing live shelf status only when a student opens one book\'s detail view.',
    ],
    explanation: 'Strong trade-off articulation explains real downsides of both choices and offers a pragmatic hybrid for the edge case, while rejecting claims of zero downsides.',
    reasoningSteps: [
      'Verify each statement weighs both benefits and failure modes honestly.',
      'Reject absolute claims like "zero downsides" because a 5-minute lag can send students to an empty shelf.',
      'Keep the hybrid option that balances peak speed with fresh detail-view accuracy.',
    ],
  },
  'ipw-q4': {
    questionId: 'ipw-q4',
    questionType: 'situational_judgment',
    correctOption: '"Averages hide tail slowness when most visits stay quick. Next, I\'d compare which specific pages, accounts, or devices fall into that slowest 5% and check what changed for them on Tuesday."',
    explanation: 'Explaining why averages mask tail latency and immediately naming the next slice to inspect shows calm, evidence-driven debugging narration.',
    reasoningSteps: [
      'Resolve the apparent contradiction: a small slow cohort pushes p95 up while leaving the average nearly unchanged.',
      'Pair the insight with a concrete diagnostic slice tied to Tuesday\'s rollout.',
      'Avoid dismissing real complaints or blaming the whole release blindly.',
    ],
    partialOptions: {
      '"Tuesday\'s update definitely broke the whole portal, so I\'d blame the entire release without slicing the data."': 'Connects timing to the release, yet jumps to a sweeping conclusion before isolating affected segments.',
    },
  },
  'ipw-q5': {
    questionId: 'ipw-q5',
    questionType: 'short_written',
    correctOption: 'Concise behavioral walkthrough naming the missed milestone, personal decision owned, measurable aftermath, and one lasting safeguard.',
    explanation: 'Senior behavioral stories demonstrate honest ownership, a concrete recovery choice, verifiable before/after results, and a repeatable habit kept afterward.',
    minWords: 18,
    rubricCriteria: [
      {
        label: 'Context and ownership of missed milestone',
        keywords: ['missed', 'delay', 'late', 'deadline', 'slip', 'milestone', 'launch', 'project', 'owned', 'my fault', 'i ', 'responsibility', 'behind'],
        weight: 25,
      },
      {
        label: 'Concrete recovery decision or action',
        keywords: ['decided', 'cut', 'scope', 'prioritiz', 'communicat', 'split', 'plan', 'escalat', 'repriorit', 'flagged', 'aligned', 'updated', 'action', 'step'],
        weight: 25,
      },
      {
        label: 'Measurable outcome or before/after result',
        keywords: ['%', 'percent', 'days', 'hours', 'weeks', 'reduced', 'improved', 'cut', 'dropped', 'shipped', 'delivered', 'zero', 'half', 'baseline', 'result', 'outcome', 'on time', 'after'],
        weight: 25,
      },
      {
        label: 'Lasting habit or safeguard',
        keywords: ['now', 'since', 'habit', 'checklist', 'buffer', 'milestone', 'checkpoint', 'early', 'review', 'weekly', 'always', 'future', 'safeguard', 'learned', 'keep'],
        weight: 25,
      },
    ],
    reasoningSteps: [
      'State the context and milestone slip honestly without deflecting blame.',
      'Highlight the specific decision or trade-off you personally made.',
      'Include concrete before/after evidence so impact feels verifiable.',
      'Close with a specific, repeatable safeguard you still use.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for ownership, action, measurable result, and lasting habit signals. Many valid stories work well, so treat this as coaching guidance.',
  },

  // ================= CLARIFYING SCOPE (p01 .. p10) =================
  'ipw-p01': {
    questionId: 'ipw-p01',
    questionType: 'scenario_mcq',
    correctOption: '"Which learner group and success metric matter most right now — for example, casual learners completing week one, or exam learners hitting daily streaks?"',
    explanation: 'Naming the target segment and success metric anchors every later onboarding idea to a real goal instead of random features.',
    reasoningSteps: [
      'Spot the two distinct learner segments hidden inside the prompt.',
      'Pair the user-segment question with a measurable success metric.',
      'Reject jumping straight to gamification, colors, or irrelevant company trivia.',
    ],
  },
  'ipw-p02': {
    questionId: 'ipw-p02',
    questionType: 'situational_judgment',
    correctOption: '"Got it — I\'ll assume one campus of roughly 18,000 students with sharp booking bursts before midterms, and design for reliable simplicity rather than global scale. Does that match what you have in mind?"',
    explanation: 'Translating vague scale words into realistic, confirmed numbers right-sizes the design without overbuilding or ignoring peak bursts.',
    reasoningSteps: [
      'Replace ambiguous phrasing ("nothing huge") with concrete campus-scale assumptions.',
      'Highlight predictable bursts (pre-midterm bookings) that shape design choices.',
      'Invite quick confirmation from the interviewer to stay aligned.',
    ],
    partialOptions: {
      '"Actually, let\'s design it for 500 million users worldwide just to show I can handle huge scale."': 'Demonstrates ambition, yet overbuilds dramatically beyond the stated context.',
    },
  },
  'ipw-p03': {
    questionId: 'ipw-p03',
    questionType: 'multi_select',
    correctOption: 'Keep core flow boundaries explicit while deferring login redesign, custom chat, and international shipping',
    correctOptions: [
      '"We\'ll cover reporting a found item, searching listings, and claiming verification; we\'ll treat shipping items internationally as out of scope."',
      '"I\'ll assume staff already have basic accounts, so I won\'t spend time redesigning login or password resets."',
      '"Let\'s keep notifications to simple email or SMS updates rather than building a custom chat app."',
    ],
    explanation: 'Effective scoping trims adjacent features (international shipping, login redesign, custom chat) while protecting core trust flows like claim verification.',
    reasoningSteps: [
      'Identify the essential lost-and-found loop: report, search, and verify claim.',
      'Accept boundaries that trim peripheral work cleanly inside 45 minutes.',
      'Reject skipping claim verification because it is central to safe item return.',
    ],
  },
  'ipw-p04': {
    questionId: 'ipw-p04',
    questionType: 'ordering',
    correctOption: 'Success outcome → User & trigger → Hard constraints → Out-of-scope agreement',
    correctOrder: [
      'Ask which outcome defines success (fewer opt-outs, higher event turnout, or lower inbox volume)',
      'Identify which user group and notification trigger cause the worst noise today',
      'Clarify which hard constraints apply (channels, quiet hours, student preferences)',
      'Confirm what counts as out of scope for today\'s walkthrough',
    ],
    explanation: 'Clarifying funnels work best from highest-level goal down to specific users/triggers, non-negotiable constraints, and finally agreed out-of-scope edges.',
    reasoningSteps: [
      'Start with the success metric so every subsequent question serves a clear target.',
      'Locate the loudest user group and notification trigger next.',
      'Surface hard constraints (channels, quiet hours) before drafting solutions.',
      'Close by locking what stays out of scope for the current session.',
    ],
  },
  'ipw-p05': {
    questionId: 'ipw-p05',
    questionType: 'scenario_mcq',
    correctOption: '"Are we targeting faster live map refreshes for the slowest 5% of riders during the 8 AM rush, or cutting overall wait between opening the app and seeing the next bus?"',
    explanation: 'Converting "feels slow" into a specific metric (tail vs. overall wait) and peak window gives the walkthrough an actionable target.',
    reasoningSteps: [
      'Recognize that the chart shows a major gap between midday averages and 8 AM p95.',
      'Pick the question that ties speed to a concrete user step and peak period.',
      'Avoid vague targets ("10× faster") or cosmetic changes.',
    ],
  },
  'ipw-p06': {
    questionId: 'ipw-p06',
    questionType: 'short_written',
    correctOption: 'Calm acknowledgment of intermittent internet, explicit note on what earlier assumption changes, and focused remaining-time plan covering offline capture and later sync.',
    explanation: 'Strong candidates absorb mid-interview twists smoothly, update broken assumptions aloud, and re-prioritize the final minutes purposefully.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Acknowledges offline / connectivity constraint',
        keywords: ['offline', 'internet', 'connect', 'outage', 'network', 'signal', 'lose', 'without', 'drop', 'intermittent'],
        weight: 35,
      },
      {
        label: 'Names changed assumption or deprioritized area',
        keywords: ['change', 'adjust', 'assum', 'earlier', 'skip', 'defer', 'depriorit', 'drop', 'instead', 'pause', 'revise', 'shift'],
        weight: 30,
      },
      {
        label: 'Sets concrete plan for remaining time',
        keywords: ['sync', 'save', 'local', 'queue', 'later', 'minutes', 'focus', 'priorit', 'store', 'retry', 'buffer', 'conflict'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Acknowledge the new offline constraint calmly rather than defending the old plan.',
      'State explicitly which earlier assumption breaks and what secondary topic you will defer.',
      'Focus remaining minutes on reliable offline saving and syncing once service returns.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for constraint recognition, assumption adjustment, and focused remaining-time planning.',
  },
  'ipw-p07': {
    questionId: 'ipw-p07',
    questionType: 'multi_select',
    correctOption: 'Quantify relative business pain, test staged intake timing, and check ticket share',
    correctOptions: [
      '"Which hurts the business more right now: losing prospective signups at the form, or spending staff time fixing mismatched pairings later?"',
      '"Can non-urgent intake details be collected right after signup or before the first session instead of blocking initial registration?"',
      '"How many support tickets per week come from missing intake details versus other causes?"',
    ],
    explanation: 'Quantifying each side\'s actual pain and checking whether questions can move later resolves stakeholder tension with evidence rather than opinion.',
    reasoningSteps: [
      'Compare real cost of lost leads versus mismatched-session support effort.',
      'Explore progressive intake (after signup) as a smart middle path.',
      'Reject personal font preferences because they do not resolve the strategic conflict.',
    ],
  },
  'ipw-p08': {
    questionId: 'ipw-p08',
    questionType: 'situational_judgment',
    correctOption: '"Before we outline the reminder flow, I want to flag two sensitive constraints: should SMS messages avoid medical details to protect patient privacy, and do we need to enforce a cutoff window like 24 hours for self-rescheduling?"',
    explanation: 'Proactively surfacing omitted privacy and scheduling-policy constraints shows mature real-world judgment without stalling the interview.',
    reasoningSteps: [
      'Notice the healthcare domain brings unstated privacy expectations on plain SMS.',
      'Notice self-rescheduling implies a policy cutoff window (e.g., 24 hours).',
      'Flag both concisely with sensible defaults rather than ignoring them or halting the call.',
    ],
  },
  'ipw-p09': {
    questionId: 'ipw-p09',
    questionType: 'ordering',
    correctOption: 'Metric/tracking check → Baseline & start date → Affected segments → Overlapping changes/holidays',
    correctOrder: [
      'Confirm how traffic is defined and whether tracking or reporting changed',
      'Verify the comparison baseline (week-over-week vs. same week last year) and exact drop start date',
      'Clarify which segments are hit (mobile vs. desktop, new vs. returning, region)',
      'Ask whether any planned product changes, campaign pauses, or holidays overlapped that week',
    ],
    explanation: 'Before theorizing causes for a traffic drop, confirm the metric isn\'t broken, establish the baseline, isolate affected segments, and then ask about overlapping events.',
    reasoningSteps: [
      'Rule out broken tracking or shifted definitions first.',
      'Anchor the comparison period and pinpoint when the drop started.',
      'Segment platforms, user types, and regions to narrow scope.',
      'Check planned changes, campaign pauses, or holidays aligned with that window.',
    ],
  },
  'ipw-p10': {
    questionId: 'ipw-p10',
    questionType: 'short_written',
    correctOption: 'Transparent round assumptions (students × adoption × orders), separate peak lunch window factor, and one high-leverage assumption to validate first.',
    explanation: 'Strong load estimates show explicit round math, distinguish peak concentration from flat daily averages, and flag which guess moves the answer most.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'States concrete numeric assumptions',
        keywords: ['12,000', '12000', '%', 'percent', 'assume', 'say', 'roughly', 'about', 'half', 'third', 'quarter', 'student', 'orders', 'daily'],
        weight: 35,
      },
      {
        label: 'Separates peak lunch window from average',
        keywords: ['peak', 'rush', 'lunch', 'hour', 'minute', 'burst', 'concentrat', 'average', 'overlap', 'spike', 'window'],
        weight: 35,
      },
      {
        label: 'Flags top assumption to validate first',
        keywords: ['validate', 'check', 'first', 'verify', 'matter', 'biggest', 'sensitive', 'swing', 'uncertain', 'most', 'unknown', 'impact'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Write round, easy-to-follow assumptions starting from the known 12,000 students.',
      'Convert daily demand into a concentrated 30–60 minute lunch rush.',
      'Call out the single guess (such as adoption share or rush concentration) that would swing the total most.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for explicit numeric assumptions, peak-vs-average reasoning, and identifying the highest-leverage unknown.',
  },

  // ================= STRUCTURED BREAKDOWN (p11 .. p20) =================
  'ipw-p11': {
    questionId: 'ipw-p11',
    questionType: 'ordering',
    correctOption: 'Map flow → Measure bottleneck → Targeted fix → Improvement check',
    correctOrder: [
      'Map the arrival flow and each station from ordering to drink pickup',
      'Measure wait time at each station to locate the true bottleneck',
      'Propose one targeted change aimed directly at that slowest station',
      'Define a simple check (average wait time and orders completed per 10 minutes) to confirm improvement',
    ],
    explanation: 'Mapping the full queue prevents premature guesses, station timing pinpoints the real bottleneck, targeted changes stay focused, and metrics confirm impact.',
    reasoningSteps: [
      'Understand the end-to-end process before jumping into fixes.',
      'Measure each station to identify which stage truly limits throughput.',
      'Design one focused change aimed at that bottleneck.',
      'Close with concrete wait-time and throughput checks.',
    ],
  },
  'ipw-p12': {
    questionId: 'ipw-p12',
    questionType: 'scenario_mcq',
    correctOption: 'Split into (1) fewer visitors arriving at the signup page vs. (2) a lower percentage of visitors finishing the signup form.',
    explanation: 'Total signups equal visitors × conversion rate — splitting along those two mutually exclusive levers guarantees clean coverage without overlap.',
    reasoningSteps: [
      'Recognize the clean multiplicative relationship: Visitors × Completion Rate = Signups.',
      'Reject overlapping categories or unranked brainstorm lists.',
      'Pick the split that immediately narrows whether marketing/traffic or form friction caused the drop.',
    ],
  },
  'ipw-p13': {
    questionId: 'ipw-p13',
    questionType: 'multi_select',
    correctOption: 'Open with a 3-part agenda, pause at section checkpoints, and recap in the final 2 minutes',
    correctOptions: [
      'Share a quick 3-part agenda up front (scope, core breakdown, trade-offs & next checks) before diving in.',
      'Pause briefly after each major section to ask, "Should I zoom into this piece or move to risks?"',
      'Recap your top conclusion in two sentences when 2 minutes remain.',
    ],
    explanation: 'Upfront agendas, quick checkpoints, and crisp final recaps help interviewers track your structure and steer toward what they value most.',
    reasoningSteps: [
      'Previewing structure makes complex reasoning easy to follow.',
      'Checkpoints invite collaboration instead of monologuing past the point.',
      'Exclude jumping randomly across topics, which breaks narrative flow.',
    ],
  },
  'ipw-p14': {
    questionId: 'ipw-p14',
    questionType: 'situational_judgment',
    correctOption: '"Since other buildings work smoothly, I\'d compare the affected dorm against a healthy one across three layers: local dorm network, video quality settings/client device, and regional content delivery routing — checking the quickest shared factor first."',
    explanation: 'Using healthy buildings as a control group and splitting the stack into clear layers narrows regional buffering rapidly without wasted rebuilds.',
    reasoningSteps: [
      'Leverage the control group clue: smooth playback elsewhere rules out global outages.',
      'Decompose into distinct, testable layers (local network, device, delivery routing).',
      'Start with the shared building-level factor before blaming individual laptops.',
    ],
  },
  'ipw-p15': {
    questionId: 'ipw-p15',
    questionType: 'scenario_mcq',
    correctOption: 'Kitchen prep backlog — checking it is quick and, if true, it explains the widest share of late deliveries immediately.',
    explanation: 'Effective triage ranks branches by blast radius and speed to verify: checking a system-wide prep backlog yields far more signal than two isolated typos.',
    reasoningSteps: [
      'Compare scope of impact: all batches vs. one courier route vs. two addresses.',
      'Factor in verification speed: checking kitchen backlog is fast and decisive.',
      'Prioritize Branch A explicitly before spending time on tiny edge issues.',
    ],
  },
  'ipw-p16': {
    questionId: 'ipw-p16',
    questionType: 'ordering',
    correctOption: 'Define unit → Daily baseline × share → Peak overlap factor → Sanity check',
    correctOrder: [
      'Define the exact unit you are estimating (active bikes parked simultaneously at peak)',
      'Estimate total daily commuters and the realistic share arriving by bike',
      'Apply a rush-hour concentration factor to find peak overlapping demand',
      'Sanity-check the final locker count against physical station space and a nearby station',
    ],
    explanation: 'Clear capacity estimates lock down the unit first, compute baseline volume, convert to simultaneous peak demand, and sanity-check against physical reality.',
    reasoningSteps: [
      'Clarify simultaneous parked bikes vs. total daily rides to avoid double-counting.',
      'Estimate daily commuter pool and bike-adoption share.',
      'Apply peak overlap to size the hub for rush hour.',
      'Sanity-check the answer against real station footprint and nearby hubs.',
    ],
  },
  'ipw-p17': {
    questionId: 'ipw-p17',
    questionType: 'short_written',
    correctOption: 'Three-part decomposition covering (1) tagging/grouping ticket themes, (2) correlating timing against registration waves or changes, and (3) prioritizing the top actionable bucket.',
    explanation: 'Breaking a ticket surge into themes, aligning spikes with events/changes, and ranking by volume/severity converts chaos into a clear action plan.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Categorizes tickets into themes/buckets',
        keywords: ['categor', 'group', 'tag', 'theme', 'type', 'bucket', 'topic', 'cluster', 'sample', 'read', 'sort'],
        weight: 35,
      },
      {
        label: 'Correlates with timing or recent changes',
        keywords: ['time', 'timeline', 'change', 'release', 'deploy', 'registration', 'when', 'correlat', 'compare', 'before', 'after', 'spike', 'baseline'],
        weight: 35,
      },
      {
        label: 'Sets prioritization or validation criteria',
        keywords: ['first', 'priorit', 'volume', 'share', 'sever', 'impact', 'biggest', 'most', 'urgent', 'quick', 'fix', 'metric', 'confirm', 'check'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Sample and group the 130 daily tickets into concrete issue themes.',
      'Compare when each theme started against registration deadlines or recent changes.',
      'Rank which theme to tackle first using share of volume, user severity, and fix speed.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for categorization, timing correlation, and prioritization signals.',
  },
  'ipw-p18': {
    questionId: 'ipw-p18',
    questionType: 'multi_select',
    correctOption: 'New single-visit signups, fewer sessions needed via digest email, or shift toward weekend users',
    correctOptions: [
      'A big wave of brand-new exam-week signups tried the app once, raising weekly active users while pulling down the average sessions per user.',
      'A new summary digest email solved students\' quick needs in one longer session instead of requiring three short check-ins.',
      'The user base shifted toward occasional weekend reviewers rather than daily power users, diluting the per-user average.',
    ],
    explanation: 'All three mechanisms explain rising WAU alongside falling sessions per user via composition shifts or faster value delivery; vanishing traffic contradicts rising WAU.',
    reasoningSteps: [
      'Test each hypothesis against BOTH observations (+22% WAU and −19% sessions/user).',
      'Keep explanations involving dilution from new/occasional users or consolidated efficient sessions.',
      'Eliminate "traffic vanished" because it directly contradicts WAU climbing 22%.',
    ],
  },
  'ipw-p19': {
    questionId: 'ipw-p19',
    questionType: 'situational_judgment',
    correctOption: '"That cleanly rules out reminder delivery, which narrows our search. Crossing that off, my next highest-impact branch is the renewal confirmation step itself — let\'s check whether students clicked the link and stopped partway through."',
    explanation: 'Treating an eliminated branch as useful progress and stepping calmly to the next adjacent bottleneck keeps the investigation structured and forward-moving.',
    reasoningSteps: [
      'Acknowledge that clearing reminders narrows the problem space productively.',
      'Pivot immediately to the next step in the renewal journey (confirmation flow).',
      'Avoid redoing cleared checks or freezing silently.',
    ],
  },
  'ipw-p20': {
    questionId: 'ipw-p20',
    questionType: 'short_written',
    correctOption: 'Executive synthesis spanning check-in, belt sorting, ramp staffing, and transfer handoffs, highlighting one evening-peak check and its measurable dwell/miss readout.',
    explanation: 'Multi-layer operations walkthroughs stay crisp by separating stages, flagging peak handoff congestion, and anchoring the first deep dive on measurable dwell time.',
    minWords: 18,
    rubricCriteria: [
      {
        label: 'Covers multiple distinct journey stages',
        keywords: ['check-in', 'checkin', 'tag', 'belt', 'sort', 'routing', 'ramp', 'staff', 'transfer', 'handoff', 'gate', 'stage', 'layer'],
        weight: 35,
      },
      {
        label: 'Prioritizes one evening-peak check or handoff',
        keywords: ['first', 'priorit', 'peak', 'evening', 'bottleneck', 'handoff', 'overlap', 'focus', 'start', 'congest', 'transfer', 'sort'],
        weight: 35,
      },
      {
        label: 'Defines measurable readout/metric',
        keywords: ['time', 'minutes', 'dwell', 'delay', 'late', 'miss', 'rate', '%', 'percent', 'metric', 'measure', 'compare', 'baseline', 'count', 'confirm'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Lay out the four sequential layers cleanly from check-in to gate transfer.',
      'Pick the highest-risk evening-peak handoff or bottleneck to examine first.',
      'Specify a concrete readout (stage dwell minutes or missed-transfer share) to confirm where delay accumulates.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for multi-stage structure, peak prioritization, and measurable readout criteria.',
  },

  // ================= TRADEOFF ARTICULATION (p21 .. p30) =================
  'ipw-p21': {
    questionId: 'ipw-p21',
    questionType: 'scenario_mcq',
    correctOption: '"Because open seats vanish quickly, Option A fits students better — accepting an occasional missed seat in exchange for speed — while warning users in the alert to act fast because availability can change."',
    explanation: 'Strong trade-off framing aligns speed vs. accuracy with real user urgency, explicitly names the accepted downside, and includes a lightweight mitigation.',
    reasoningSteps: [
      'Evaluate which failure hurts students more during drop/add: arriving 2 minutes late vs. an occasional race-condition miss.',
      'Select Option A for time-sensitive seat grabbing while managing expectations in the message.',
      'Reject pretending any option has zero downsides.',
    ],
  },
  'ipw-p22': {
    questionId: 'ipw-p22',
    questionType: 'multi_select',
    correctOption: 'Acknowledge edit risk, growth trigger threshold, and reporting simplicity trade-off',
    correctOptions: [
      '"A spreadsheet gets us live by Monday with zero build delay, though it risks accidental edits without clear row permissions."',
      '"Once we pass a few hundred weekly pickups or multiple sites, we should revisit moving to a structured tool."',
      '"We accept slightly uglier reporting in exchange for validating whether volunteers actually log pickups daily."',
    ],
    explanation: 'Credible trade-off statements acknowledge real operational limits, name concrete revisit triggers, and explain why the simpler tool fits today\'s goal.',
    reasoningSteps: [
      'Check each statement for honest recognition of speed vs. control/polish.',
      'Keep the concrete revisit threshold tied to multi-site or pickup volume growth.',
      'Exclude exaggerated claims that spreadsheets prevent all human entry errors.',
    ],
  },
  'ipw-p23': {
    questionId: 'ipw-p23',
    questionType: 'situational_judgment',
    correctOption: '"Instant alerts could fill urgent same-day gaps faster, yet sending them for every shift risks notification fatigue and opt-outs. A smart balance is weekly digests for normal shifts plus instant alerts only for urgent gaps within 12 hours."',
    explanation: 'Validating the interviewer\'s point, contrasting fatigue vs. urgency, and proposing a segmented hybrid shows flexible, balanced judgment under pushback.',
    reasoningSteps: [
      'Acknowledge the real strength of instant alerts for last-minute shifts.',
      'Articulate the concrete downside of using instant alerts for every routine shift.',
      'Offer a clean hybrid rule separating normal scheduling from urgent 12-hour gaps.',
    ],
  },
  'ipw-p24': {
    questionId: 'ipw-p24',
    questionType: 'ordering',
    correctOption: 'Anchor criteria → Compare honestly → State recommendation → Name downside & mitigation',
    correctOrder: [
      'Anchor on the 2–3 criteria that matter most (budget limit, attendance target, accessibility)',
      'Compare both venues honestly against those shared criteria',
      'State the recommendation clearly tied to the highest-priority criterion',
      'Name the main downside of the chosen venue plus one mitigation plan',
    ],
    explanation: 'Decision matrices persuade best when criteria come first, both options are weighed fairly, the recommendation follows directly, and the main risk is mitigated upfront.',
    reasoningSteps: [
      'Set shared judging criteria before evaluating either venue.',
      'Compare both options side by side against those criteria.',
      'State your recommendation anchored to the top priority.',
      'Close with the chosen option\'s main trade-off and practical mitigation.',
    ],
  },
  'ipw-p25': {
    questionId: 'ipw-p25',
    questionType: 'scenario_mcq',
    correctOption: '"Designing for the 250-device average fails right when it matters most. We should weigh the extra cost of burst capacity against staggered submission windows or a brief fallback buffer for that 20-minute peak."',
    explanation: 'High-stakes bursts require evaluating peak-failure impact and balancing burst capacity cost against smart operational mitigations like staggered windows.',
    reasoningSteps: [
      'Spot why designing around a 250-device average collapses during a 1,000-device submission window.',
      'Compare pure extra hardware cost against operational levers like staggered deadlines.',
      'Reject assuming peak hardware is free or asking students to skip the deadline.',
    ],
  },
  'ipw-p26': {
    questionId: 'ipw-p26',
    questionType: 'short_written',
    correctOption: 'Balanced comparison recommending the rigid 1-page template for today\'s 6-person club to minimize upkeep/onboarding friction, with a clear growth trigger to revisit the flexible workflow.',
    explanation: 'Good trade-off answers right-size complexity to today\'s team while specifying observable conditions that would justify upgrading later.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Contrasts simplicity vs. flexibility/complexity',
        keywords: ['simple', 'simplicity', 'rigid', 'easy', 'fast', 'flexible', 'flexibility', 'complex', 'overhead', 'upkeep', 'maintain', 'rule', 'setup', 'learn'],
        weight: 35,
      },
      {
        label: 'Tailors recommendation to 6-person club today',
        keywords: ['option a', 'template', '1-page', 'one-page', 'recommend', 'choose', 'start', 'pick', '6-person', '6 ', 'small', 'team', 'club', 'today'],
        weight: 30,
      },
      {
        label: 'Specifies concrete trigger to revisit Option B',
        keywords: ['revisit', 'switch', 'upgrade', 'later', 'when', 'grow', 'bigger', 'more', 'chapter', 'multi', 'currency', 'volume', 'threshold', 'if ', 'scale'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Compare Option A\'s fast onboarding against Option B\'s higher setup and maintenance cost.',
      'Recommend Option A given the small 6-person team size today.',
      'Name a clear trigger (growth, multiple chapters, or international sponsors) for revisiting Option B.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for simplicity-vs-flexibility contrast, context-fit recommendation, and revisit trigger.',
  },
  'ipw-p27': {
    questionId: 'ipw-p27',
    questionType: 'multi_select',
    correctOption: 'Record deletion, annual policy email, and 3-year exclusive vendor contract',
    correctOptions: [
      'Deleting two years of historical student attendance records to save storage space.',
      'Publishing a new annual tuition payment policy emailed to 15,000 families.',
      'Signing an exclusive three-year contract with a single scheduling vendor.',
    ],
    explanation: 'Permanent deletion, broad official policy emails, and multi-year lock-in contracts are hard to undo and merit careful review, unlike a reversible 3-day UI wording trial.',
    reasoningSteps: [
      'Apply the reversibility test: how painful is undoing each choice tomorrow?',
      'Classify permanent data deletion, mass policy emails, and multi-year contracts as hard to reverse.',
      'Exclude the 3-day button-label trial on 5% of traffic, which is fast and easy to roll back.',
    ],
  },
  'ipw-p28': {
    questionId: 'ipw-p28',
    questionType: 'situational_judgment',
    correctOption: '"Rather than picking blindly, I\'d anchor on the real cost of losing a full day of clinic appointments and patient notes: if manual re-entry stops care or risks billing errors, 3× backup cost is cheap insurance — otherwise we can test a mid-day backup compromise first."',
    explanation: 'Evaluating recovery cost against budget constraints — and exploring a middle-ground frequency — demonstrates sharp cost-vs-reliability judgment.',
    reasoningSteps: [
      'Anchor on actual human and operational impact of losing 24 hours of clinic data.',
      'Respect the nonprofit\'s budget instead of giving absolutist advice.',
      'Offer a practical mid-day backup compromise to inspect before spending 3×.',
    ],
  },
  'ipw-p29': {
    questionId: 'ipw-p29',
    questionType: 'ordering',
    correctOption: 'Acknowledge urgency → Compare blast radius → Explain pilot value → Propose 48-hour go/no-go gate',
    correctOrder: [
      'Acknowledge leadership\'s urgency to give every student the improved experience on schedule',
      'Contrast the blast radius of a surprise bug affecting 20,000 students at once versus 600 students in one pilot group',
      'Show how testing with one department first caps confusion while surfacing real load surprises early',
      'Propose a clear 48-hour go/no-go gate so full launch still stays close behind if metrics look healthy',
    ],
    explanation: 'Defending a phased rollout works best when you align with urgency first, quantify blast radius, show what the pilot de-risks, and commit to a fast go/no-go gate.',
    reasoningSteps: [
      'Start by validating the shared goal of shipping the improved portal promptly.',
      'Quantify the downside gap between 20,000 students and 600 pilot students.',
      'Highlight early real-load learning gained safely inside one department.',
      'End with a time-boxed 48-hour gate so phasing feels crisp rather than stalled.',
    ],
  },
  'ipw-p30': {
    questionId: 'ipw-p30',
    questionType: 'short_written',
    correctOption: 'Explanation contrasting false positives vs. false negatives using the higher cost of missed fraud versus annoying library alerts, and naming the accepted user-facing trade-off.',
    explanation: 'Error thresholds should match asymmetric real-world harm: missed fraud warrants extra friction, while low-stakes library reminders should avoid nagging fatigue.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Distinguishes false positives vs. false negatives',
        keywords: ['false positive', 'false negative', 'false alarm', 'miss', 'missed', 'flag', 'wrongly', 'legitimate', 'error', 'type'],
        weight: 35,
      },
      {
        label: 'Connects thresholds to asymmetric real-world cost',
        keywords: ['fraud', 'payment', 'loss', 'money', 'cost', 'worse', 'severe', 'library', 'book', 'late', 'low', 'stakes', 'harmless', 'higher', 'damage'],
        weight: 35,
      },
      {
        label: 'Names accepted user-facing trade-off',
        keywords: ['friction', 'delay', 'verify', 'verification', 'extra step', 'annoy', 'fatigue', 'mute', 'ignore', 'trade-off', 'tradeoff', 'accept', 'balance', 'convenience'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Define both error types plainly in context (false alarm vs. missed real case).',
      'Show why missing tuition fraud costs far more than missing a library nudge.',
      'State the friction or nuisance you intentionally accept in each system.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for error-type distinction, asymmetric cost reasoning, and accepted trade-off framing.',
  },

  // ================= DEBUGGING NARRATION (p31 .. p40) =================
  'ipw-p31': {
    questionId: 'ipw-p31',
    questionType: 'scenario_mcq',
    correctOption: '"First I\'ll try to reproduce the exact skipped date — checking the device type, time zone, and date chosen — so I\'m observing the real symptom before guessing causes."',
    explanation: 'Reproducing the exact symptom with key context (device, time zone, date) keeps debugging grounded in facts before jumping to theories or rewrites.',
    reasoningSteps: [
      'Resist guessing browser bugs or rewriting views before seeing the failure directly.',
      'Gather minimal reproduction context (device, time zone, selected date).',
      'Confirm the real symptom first so later checks stay focused.',
    ],
  },
  'ipw-p32': {
    questionId: 'ipw-p32',
    questionType: 'ordering',
    correctOption: 'Observe & narrow scope → Narrow hypothesis → Test one variable → Verify fix & normal path',
    correctOrder: [
      'Observe the symptom and narrow who got duplicates (everyone, or only certain signups/times?)',
      'Form one narrow hypothesis (for example, users double-clicking submit or a retry loop firing twice)',
      'Change or inspect one variable at a time to test whether that hypothesis explains the duplicates',
      'Confirm the fix stops duplicates and check that single confirmation emails still arrive normally',
    ],
    explanation: 'Disciplined debugging narration moves from observable scope to a narrow hypothesis, isolated single-variable testing, and full regression verification.',
    reasoningSteps: [
      'Start with facts: pinpoint which signups received duplicates.',
      'Formulate one clear, testable hypothesis.',
      'Test one variable at a time so cause stays unambiguous.',
      'Verify both duplicate elimination and intact normal email delivery.',
    ],
  },
  'ipw-p33': {
    questionId: 'ipw-p33',
    questionType: 'multi_select',
    correctOption: 'Name the contradiction aloud, compare next checks, and invite a brief sanity check',
    correctOptions: [
      'Say aloud what currently contradicts what ("Desktop is steady while mobile fell, yet both use the same questions") so the interviewer can track your reasoning.',
      'State the two checks you\'re weighing next and explain which one narrows the gap faster.',
      'Invite a brief sanity check ("Does that match how you\'d isolate mobile-specific steps?") before spending 5 minutes down one path.',
    ],
    explanation: 'Transparent narration lets interviewers see sound reasoning even when you are temporarily unsure — whereas long silence shuts down collaboration.',
    reasoningSteps: [
      'Articulate the contradiction clearly so the logic stays visible.',
      'Compare candidate next checks by speed and signal value.',
      'Exclude going silent for minutes without signaling progress.',
    ],
  },
  'ipw-p34': {
    questionId: 'ipw-p34',
    questionType: 'situational_judgment',
    correctOption: '"Timing alone doesn\'t prove causation — the About page shouldn\'t affect payments, though a shared release step or bundle could. Let\'s check whether the payment errors share the same start minute, inspect what else shipped at that timestamp, and verify payment-provider status before blaming the typo fix."',
    explanation: 'Balancing skepticism toward coincidence with awareness of indirect shared-pipeline links avoids both knee-jerk rollbacks and blind dismissal.',
    reasoningSteps: [
      'Distinguish temporal proximity from proven causation.',
      'Acknowledge subtle indirect risks (shared release pipeline or bundle) worth checking quickly.',
      'Verify exact start timestamps, concurrent deploys, and payment-provider health before acting.',
    ],
    partialOptions: {
      '"Definitely roll back the About page first and stop checking everything else."': 'Acts fast, yet risks wasting time and leaving the real payment cause uninvestigated.',
    },
  },
  'ipw-p35': {
    questionId: 'ipw-p35',
    questionType: 'scenario_mcq',
    correctOption: 'Check whether the city transit agency\'s own public map (using the same GPS feed) is currently displaying live shuttle locations.',
    explanation: 'Checking an independent consumer of the exact same shared feed cleanly separates an upstream vendor outage from a campus-app-only bug in seconds.',
    reasoningSteps: [
      'Spot the shared dependency: both maps rely on the same City Transit GPS Feed.',
      'Use the public city map as an instant falsifying control check.',
      'Reject slow or unrelated guesses like student surveys or blind cache clearing.',
    ],
  },
  'ipw-p36': {
    questionId: 'ipw-p36',
    questionType: 'short_written',
    correctOption: 'Clear narration noting three changes were confounded together, explaining the risk of guessing which worked, and proposing one isolated controlled re-test.',
    explanation: 'Naming confounded variables and proposing a single controlled re-test prevents shipping unneeded changes or mistaking a network shift for a real fix.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Identifies multiple simultaneous / confounded variables',
        keywords: ['three', 'multiple', 'same time', 'together', 'all at once', 'confound', 'variable', 'know which', 'unclear', 'cannot tell', 'can\'t tell', 'mixed'],
        weight: 35,
      },
      {
        label: 'Explains risk before shipping or claiming success',
        keywords: ['risk', 'ship', 'regression', 'unnecessary', 'complex', 'luck', 'network', 'temporary', 'mask', 'hide', 'wrong', 'false', 'revert', 'break'],
        weight: 30,
      },
      {
        label: 'Proposes single isolated controlled re-test',
        keywords: ['one', 'single', 'isolat', 'separate', 'baseline', 'constant', 'same wi-fi', 'same wifi', 'hold', 'control', 're-test', 'retest', 'test each', 'independently'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Point out that changing compression, Wi-Fi, and cache together makes attribution impossible.',
      'Explain why claiming success risks shipping unnecessary changes or missing a flaky network.',
      'Propose holding two factors steady while testing one change against a clean baseline.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for confounded-variable recognition, shipping risk, and single-variable re-testing.',
  },
  'ipw-p37': {
    questionId: 'ipw-p37',
    questionType: 'multi_select',
    correctOption: 'Slow-network 25 MB re-test, small-file regression checks, and corrupted-file error check',
    correctOptions: [
      'Re-test a 25 MB syllabus PDF under realistic slow campus Wi-Fi, not just fast office Ethernet.',
      'Confirm small 1-page PDFs and image attachments still download normally without regression.',
      'Test an empty or corrupted file edge case to verify a clear error message still appears.',
    ],
    explanation: 'Solid verification re-tests the original failure under realistic conditions, guards normal files against regressions, and checks failure messaging on bad inputs.',
    reasoningSteps: [
      'Verify the 25 MB fix under slow campus Wi-Fi rather than ideal Ethernet alone.',
      'Protect everyday small files and images against regressions.',
      'Check graceful error handling on empty/corrupted inputs and keep monitoring active.',
    ],
  },
  'ipw-p38': {
    questionId: 'ipw-p38',
    questionType: 'situational_judgment',
    correctOption: '"Since we can\'t trigger it on demand, I\'d stop guessing blindly and instead add lightweight timestamped observations around each print job — queue size, printer connection drops, and paper/memory alerts — then narrow the pattern after the next one or two stalls while keeping a quick manual fallback ready."',
    explanation: 'Adding lightweight observability plus an operator fallback solves intermittent issues methodically instead of closing tickets or swapping parts blindly.',
    reasoningSteps: [
      'Acknowledge that unreproducible bugs require capturing data during real occurrences.',
      'Pick targeted timestamped signals around peak print jobs to reveal patterns quickly.',
      'Include a practical manual fallback so box-office guests stay served while diagnosing.',
    ],
  },
  'ipw-p39': {
    questionId: 'ipw-p39',
    questionType: 'ordering',
    correctOption: 'Verify recovery → Preserve evidence → Isolate trigger safely → Add preventive check',
    correctOrder: [
      'Verify baseline login success rates are genuinely steady for real users after the rollback',
      'Snapshot error messages, timestamps, and affected user scope before routine logs rotate or disappear',
      'Reproduce and isolate the underlying trigger calmly in a safe test environment',
      'Add a targeted pre-launch verification check so that exact failure is caught before future releases',
    ],
    explanation: 'After a rollback, stabilize and confirm user recovery first, preserve perishable clues before cleanup, debug safely offline, and finish with a preventive check.',
    reasoningSteps: [
      'Confirm real users can actually log in steadily before shifting focus.',
      'Capture logs, timestamps, and scope while evidence is still intact.',
      'Reproduce and diagnose calmly inside a safe test environment.',
      'Close the loop with a preventive pre-launch check.',
    ],
  },
  'ipw-p40': {
    questionId: 'ipw-p40',
    questionType: 'short_written',
    correctOption: 'Narration recognizing a monitoring blind spot behind the green badge, verifying the actual door QR check-in flow end to end, and updating monitoring to watch real user check-in success.',
    explanation: 'Trusted user screenshots reveal monitoring blind spots — strong responders test the real end-to-end journey directly and upgrade alerts afterward.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Trusts user reports and identifies monitoring blind spot',
        keywords: ['blind spot', 'shallow', 'health check', 'wrong', 'missing', 'unmonitored', 'gap', 'permission', 'scanner', 'wi-fi', 'wifi', 'user', 'screenshot', 'report', 'endpoint', 'doesn\'t cover'],
        weight: 35,
      },
      {
        label: 'Tests real end-to-end check-in journey directly',
        keywords: ['end-to-end', 'end to end', 'test', 'reproduce', 'scan', 'qr', 'door', 'walk', 'directly', 'actual', 'flow', 'journey', 'simulate', 'check-in', 'checkin'],
        weight: 35,
      },
      {
        label: 'Updates monitoring to close the blind spot',
        keywords: ['update', 'add', 'monitor', 'alert', 'track', 'metric', 'dashboard', 'future', 'prevent', 'real', 'success', 'rate', 'fail', 'failure', 'catch'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Take 40 real screenshots seriously and explain why a shallow green check can miss real failures.',
      'Walk through the exact door check-in journey directly rather than trusting the badge.',
      'Upgrade monitoring to track actual end-to-end check-in completion afterward.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for blind-spot diagnosis, direct end-to-end verification, and closing the monitoring gap.',
  },

  // ================= STORYTELLING & IMPACT (p41 .. p50) =================
  'ipw-p41': {
    questionId: 'ipw-p41',
    questionType: 'ordering',
    correctOption: 'Situation/context → Personal role/task → Concrete actions → Measurable outcome & takeaway',
    correctOrder: [
      'Set brief context: our student newspaper missed two print deadlines because edits lived across four chats',
      'Clarify your specific role: I volunteered to standardize the handoff workflow before the next issue',
      'Describe the concrete actions you took (one shared checklist, clear owner sign-offs, Friday lock time)',
      'Share the measurable outcome (setup errors dropped by half) plus one takeaway you kept',
    ],
    explanation: 'The classic STAR arc keeps behavioral answers crisp: brief stakes, personal task, concrete actions, and measurable results with a short takeaway.',
    reasoningSteps: [
      'Open with concise context so stakes are instantly clear.',
      'Specify your own role before diving into actions.',
      'List tangible workflow changes you introduced.',
      'Finish on quantified outcome plus one lesson carried forward.',
    ],
  },
  'ipw-p42': {
    questionId: 'ipw-p42',
    questionType: 'scenario_mcq',
    correctOption: '"My teammates built the backend alerts and pitch deck; I personally interviewed 6 testers, simplified the signup screen from 5 steps to 2, and ran the live demo walkthrough."',
    explanation: 'Crediting teammates briefly while stating your exact personal deliverables answers the question fairly and lets the interviewer evaluate your concrete impact.',
    reasoningSteps: [
      'Acknowledge teammates\' work in one respectful clause.',
      'Switch clearly to "I" with specific deliverables and numbers (6 testers, 5 steps to 2).',
      'Reject both hogging all credit and hiding behind vague "we" language.',
    ],
  },
  'ipw-p43': {
    questionId: 'ipw-p43',
    questionType: 'multi_select',
    correctOption: 'Baseline-to-result counts for scheduling time, missed returns, and check-in speed',
    correctOptions: [
      '"Cut weekly volunteer scheduling time from roughly 2 hours down to 25 minutes across 4 coordinators."',
      '"Reduced missed lab-equipment returns from 6 per month to 1 after adding the checkout tag."',
      '"Shortened first-time attendee check-in from about 90 seconds to under 20 seconds at the spring showcase."',
    ],
    explanation: 'Specific before-and-after measurements (time, error counts, wait duration) build instant credibility, whereas vague hype adjectives prove nothing.',
    reasoningSteps: [
      'Check each statement for a baseline, changed result, and observable scope.',
      'Reject subjective hype ("super impactful", "way more awesome") with zero evidence.',
    ],
  },
  'ipw-p44': {
    questionId: 'ipw-p44',
    questionType: 'situational_judgment',
    correctOption: '"Let me skip ahead to the turning point so I respect our time: I owned simplifying the event calendar, which cut duplicate posts by half and raised RSVP clicks — happy to expand on any detail if helpful."',
    explanation: 'Reading the room, jumping directly to personal actions and impact, and offering optional depth recovers story pacing gracefully.',
    reasoningSteps: [
      'Notice the time cue and respect the interviewer\'s clock immediately.',
      'Deliver the core punchline (owned action + outcome) in two sentences.',
      'Offer to zoom into details only if they want them.',
    ],
  },
  'ipw-p45': {
    questionId: 'ipw-p45',
    questionType: 'scenario_mcq',
    correctOption: '"We didn\'t track exact digital views, yet on the weekly sign-in sheet attendance grew from roughly 12 to 20 students, and room-location questions practically stopped once we added a simple floor map."',
    explanation: 'Stating honest tracking limits alongside real observed counts and qualitative signals beats invented precision or overly vague disclaimers.',
    reasoningSteps: [
      'Spot and reject fake precision ("67.42% lift") without analytics.',
      'Combine honest caveats with concrete observed sign-in counts (12 → 20).',
      'Include the practical qualitative clue (room-location questions stopped).',
    ],
  },
  'ipw-p46': {
    questionId: 'ipw-p46',
    questionType: 'short_written',
    correctOption: 'Balanced disagreement walkthrough representing both views respectfully, describing an evidence-based alignment step, sharing the outcome, and stating one personal takeaway.',
    explanation: 'Strong conflict stories show respect for the other person\'s rationale, reliance on facts or quick trials rather than ego, and mutual learning.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Describes both viewpoints fairly and respectfully',
        keywords: ['disagreed', 'thought', 'wanted', 'teammate', 'perspective', 'concern', 'side', 'their', 'understand', 'goal', 'view', 'both'],
        weight: 30,
      },
      {
        label: 'Constructive step to test, compromise, or align on facts',
        keywords: ['test', 'pilot', 'data', 'criteria', 'list', 'compare', 'talk', 'listen', 'agreed', 'compromis', 'prototype', 'evidence', 'together', 'trial'],
        weight: 35,
      },
      {
        label: 'Shares outcome and reflection/lesson',
        keywords: ['result', 'outcome', 'worked', 'shipped', 'decided', 'learned', 'takeaway', 'lesson', 'now', 'since', 'better', 'smooth', 'relationship', 'improved'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'State both viewpoints plainly without painting your teammate as foolish.',
      'Highlight the objective check or structured conversation that broke the tie.',
      'Close with the outcome achieved and one lesson you still use.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for fair framing, constructive alignment step, and outcome/lesson signals.',
  },
  'ipw-p47': {
    questionId: 'ipw-p47',
    questionType: 'multi_select',
    correctOption: 'Earlier RSVP + midpoint check, clearer tested title, and single owner checklist',
    correctOptions: [
      '"I\'d share the RSVP link two weeks earlier instead of three days before, and check turnout at the 7-day mark so we can adjust outreach if numbers lag."',
      '"I\'d replace our vague event title with the specific student benefit, and test the wording with three peers before printing posters."',
      '"I\'d keep a single owner checklist so poster printing and email reminders don\'t slip silently at the last minute."',
    ],
    explanation: 'Actionable, checkable adjustments directly tied to execution gaps demonstrate genuine ownership, whereas blaming students avoids learning.',
    reasoningSteps: [
      'Evaluate whether each proposed change is concrete, observable, and repeatable.',
      'Reject shifting blame onto the audience ("weren\'t smart enough").',
    ],
  },
  'ipw-p48': {
    questionId: 'ipw-p48',
    questionType: 'situational_judgment',
    correctOption: '"That\'s a fair callout — orientation week naturally lifts signups every fall, so I wouldn\'t claim the whole 30% came from the poster. Comparing against last fall\'s orientation baseline (and noting which signups scanned the new poster\'s QR code) lets us separate seasonal lift from our redesign."',
    explanation: 'Credibly separating seasonal lift from your own change — by comparing year-over-year baselines and tracking direct attribution — earns immediate executive trust.',
    reasoningSteps: [
      'Welcome the confounding-factor challenge honestly instead of defending the inflated headline.',
      'Propose the right apples-to-apples baseline (last fall orientation: 48 vs. 52).',
      'Mention a direct attribution signal (distinct poster QR code) to isolate redesign impact.',
    ],
  },
  'ipw-p49': {
    questionId: 'ipw-p49',
    questionType: 'ordering',
    correctOption: 'Brief stakes → Decision trade-off owned → Calm coordinated execution → Recovery result + safeguard',
    correctOrder: [
      'Briefly set the stakes: two days before showcase, the optional chart destabilized the whole demo flow',
      'State the decision trade-off you owned: freeze risky extras to protect the reliable core demo',
      'Walk through the calm coordinated steps: communicated the cut clearly, rolled back the unstable piece, and ran two full rehearsals',
      'Show the recovery result (clean live demo for 80 attendees) plus the freeze-day safeguard added for future teams',
    ],
    explanation: 'Executive recovery stories foreground stakes briefly, highlight the deliberate scope trade-off owned, show calm execution, and land on results plus lasting prevention.',
    reasoningSteps: [
      'Frame the 2-day pressure briefly so stakes make sense.',
      'Highlight the intentional trade-off (cut extras to protect core reliability).',
      'Summarize calm communication, rollback, and rehearsal steps.',
      'End with live outcome (80 attendees) and the freeze-day safeguard kept afterward.',
    ],
  },
  'ipw-p50': {
    questionId: 'ipw-p50',
    questionType: 'short_written',
    correctOption: 'Behavioral story citing user-interview demand evidence, constructive recommendation to pause, weeks/effort saved and redirected, and a validation-first habit kept next.',
    explanation: 'Recommending to stop a low-demand project early based on real evidence protects team time and showcases mature product judgment.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Grounds pause decision in user evidence',
        keywords: ['interview', 'evidence', 'signal', 'user', 'student', 'demand', 'feedback', 'pay', 'revealed', 'showed', 'data', 'research', 'talk'],
        weight: 30,
      },
      {
        label: 'Frames pause recommendation constructively',
        keywords: ['recommend', 'pause', 'stop', 'shared', 'framed', 'team', 'stakeholder', 'align', 'discussed', 'pivot', 'redirect', 'proposed', 'present'],
        weight: 30,
      },
      {
        label: 'Highlights time saved and lasting lesson',
        keywords: ['save', 'saved', 'month', 'week', 'effort', 'time', 'resource', 'redirect', 'study guide', 'lesson', 'learned', 'validate', 'before building', 'next', 'habit', 'early'],
        weight: 40,
      },
    ],
    reasoningSteps: [
      'Anchor why your view changed in real interview findings rather than opinion.',
      'Explain how you shared the recommendation respectfully with the team.',
      'Quantify the month/4 weeks saved and what higher-value idea it funded.',
      'Close with the lasting validation-first habit you carried into your next project.',
    ],
    uncertaintyNote: 'Automated rubric grading checks for evidence-based pivot rationale, constructive framing, resource saved, and lasting lesson.',
  },
};
