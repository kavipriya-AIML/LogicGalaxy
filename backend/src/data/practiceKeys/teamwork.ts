import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Teamwork practice questions (team-p01 .. team-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const TEAMWORK_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= COLLABORATION (p01 .. p05) =================
  'team-p01': {
    questionId: 'team-p01',
    questionType: 'scenario_mcq',
    correctOption: 'Offer to plant the next row side by side for two minutes to demonstrate spacing, then check back after you grab mulch',
    explanation: 'Brief side-by-side coaching removes the spacing blocker while letting the new volunteer stay proud and capable on their own bed.',
    reasoningSteps: [
      'Spot the real blocker: Tessa is uncertain about seedling depth and spacing, not unwilling to help.',
      'Eliminate options that take over her work, escalate harshly, or ignore her need.',
      'Choose the quick collaborative demonstration that leaves ownership with Tessa.',
    ],
    partialOptions: {
      'Quietly finish all of Bed 3 yourself while they move tools to the shed': 'Helps the deadline short-term, yet takes away Tessa\'s chance to learn and contribute directly.',
    },
  },
  'team-p02': {
    questionId: 'team-p02',
    questionType: 'situational_judgment',
    correctOption: '"Let\'s agree on a quick hand-raise cue — I\'ll wrap the news line with the guest\'s name so you can jump straight into question one."',
    explanation: 'A predictable verbal and visual handoff cue lets both co-hosts contribute confidently in their prepared roles.',
    reasoningSteps: [
      'Notice Mina already prepared her guest questions and only needs clarity on the transition moment.',
      'Rule out taking over her segment, swapping unprepared news duties, or improvising live.',
      'Pick the concrete signal combining a hand raise with a verbal cue.',
    ],
  },
  'team-p03': {
    questionId: 'team-p03',
    questionType: 'multi_select',
    correctOption: 'Share real sample captions early, run a mid-week cross-role desk check, and document layout limits on day one',
    correctOptions: [
      'Share real sample captions inside the earliest wireframe before polishing colors',
      'Hold a brief mid-week desk check with all three roles looking at the same live draft',
      'Flag character-length or layout constraints in a shared project brief on day one',
    ],
    explanation: 'Surfacing real content and layout constraints early keeps historians, designers, and developers aligned before expensive rework happens.',
    reasoningSteps: [
      'Trace the root cause: placeholder boxes hid real caption length until late development.',
      'Select every habit that exposes real constraints and shared progress early.',
      'Exclude working in isolation until 100% finished, which creates the exact late-surprise risk.',
    ],
  },
  'team-p04': {
    questionId: 'team-p04',
    questionType: 'ordering',
    correctOption: 'Review perishable stops → Ask Routes A & C capacity → Update dispatch board & owners → Confirm revised ETAs with pantries',
    correctOrder: [
      'Review which stops on Route B hold perishable food and share the list openly',
      'Ask Routes A and C which nearby stops they can absorb without missing their own windows',
      'Update the dispatch board and assign clear stop owners before departing',
      'Confirm updated drop-off times with the pantry coordinators on Route B',
    ],
    explanation: 'Effective emergency coordination clarifies urgency first, consults teammates on real capacity, locks ownership on the shared board, and then notifies external sites.',
    reasoningSteps: [
      'Assess perishability and share exact facts before redistributing stops.',
      'Check realistic capacity with Routes A and C instead of blindly assigning extra stops.',
      'Record final stop ownership on the dispatch board before vans depart.',
      'Communicate updated arrival times to pantry coordinators once the plan is firm.',
    ],
  },
  'team-p05': {
    questionId: 'team-p05',
    questionType: 'short_written',
    correctOption: 'Move both teams to one single master festival map, assign Logistics to update stage/booth changes and Guest Experience to verify visitor labels/restrooms, and hold a quick check-in before Friday\'s print freeze.',
    explanation: 'Eliminating duplicate files requires a single source of truth, clear edit ownership per role, and a short verification step before print freeze.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Establishes one shared source of truth',
        keywords: ['single', 'one', 'master', 'shared', 'source of truth', 'central', 'combine', 'merge', 'same map', 'unified'],
        weight: 35,
      },
      {
        label: 'Defines clear role ownership across both sub-teams',
        keywords: ['logistics', 'guest experience', 'owner', 'own', 'responsible', 'stage', 'restroom', 'truck', 'label', 'edit', 'update'],
        weight: 35,
      },
      {
        label: 'Adds a check-in, approval, or workflow before Friday freeze',
        keywords: ['friday', 'freeze', 'check', 'sync', 'review', 'approve', 'verify', 'sign off', 'deadline', 'before print', 'update'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Retire duplicate copies by establishing one single master file.',
      'Give each sub-team clear edit ownership for the details it knows best.',
      'Schedule a short review check-in before Friday\'s 5 PM print freeze.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for a single shared source, clear team ownership, and a pre-freeze review step. Multiple collaborative workflows can earn full value.',
  },

  // ================= WORKLOAD BALANCING (p06 .. p10) =================
  'team-p06': {
    questionId: 'team-p06',
    questionType: 'scenario_mcq',
    correctOption: 'Check in with the editor and ask which two articles can shift cleanly to the available assistants for first-pass proofreading',
    explanation: 'Respecting the editor\'s lead while handing off clear, manageable slices uses spare team capacity without sacrificing quality.',
    reasoningSteps: [
      'Compare workload: Priya is overloaded at 95% while Leo and Hana have open capacity.',
      'Eliminate options that isolate Priya, skip editing quality, or vent unproductively.',
      'Choose the check-in that delegates a clean, bounded slice.',
    ],
  },
  'team-p07': {
    questionId: 'team-p07',
    questionType: 'multi_select',
    correctOption: 'Rotate stations every two hours, pair newcomers on the front desk, and post the rotation visibly',
    correctOptions: [
      'Rotate desk, check-in, and tool-cleaning stations every two hours across all volunteers',
      'Pair new volunteers with an experienced member on the front desk for at least one block each week',
      'Post the shift rotation visibly on the morning whiteboard so everyone agrees before doors open',
    ],
    explanation: 'Visible rotations and pairing balance demanding back-room work fairly while cross-training new volunteers.',
    reasoningSteps: [
      'Identify why the current split is unfair and fragile: one newcomer gets all back-room labor and learns nothing about check-in.',
      'Keep every practice that rotates work, builds mentoring, and creates transparency.',
      'Exclude keeping unpleasant duties permanently pinned to the newest member.',
    ],
  },
  'team-p08': {
    questionId: 'team-p08',
    questionType: 'situational_judgment',
    correctOption: '"Jules, I noticed you\'re carrying sprites, icons, and banners this week. Let\'s spend ten minutes moving two pieces to free teammates and agree on a quick flag rule if scope grows."',
    explanation: 'Naming observable overload warmly, redistributing work immediately, and agreeing on an early-warning rule protects both the deadline and Jules\'s health.',
    reasoningSteps: [
      'Spot the gap between Jules\'s reassuring words and late-night commit logs.',
      'Avoid enabling burnout, scolding, or passively waiting for a cry for help.',
      'Select the response that pairs immediate relief with a sustainable habit.',
    ],
  },
  'team-p09': {
    questionId: 'team-p09',
    questionType: 'ordering',
    correctOption: 'Defer non-urgent tasks → Split peak check-in & triage lanes → Brief nurse lead → Review wait-time logs',
    correctOrder: [
      'Defer non-urgent supply restocking and routine filing until the quieter afternoon block',
      'Assign one person solely to walk-in check-in and the second to quick insurance triage',
      'Brief the nurse lead on the morning split so patient flow stays coordinated',
      'Review wait-time logs at 11:30 AM to see whether the new split smoothed peak hours',
    ],
    explanation: 'Protecting peak capacity starts by clearing deferrable work, splitting active lanes clearly, coordinating with neighboring roles, and checking results afterward.',
    reasoningSteps: [
      'Move non-urgent restocking/filing out of the 8–11 AM rush first.',
      'Assign distinct peak responsibilities to eliminate constant context switching.',
      'Align with the nurse lead so handoffs stay smooth.',
      'Inspect real wait times at 11:30 AM to verify whether the adjustment helped.',
    ],
  },
  'team-p10': {
    questionId: 'team-p10',
    questionType: 'short_written',
    correctOption: 'Pair each newer specialist with a senior on rotating escalation blocks with capped daily load, transfer simple escalation playbooks safely, and review workload share and ticket quality in two weeks.',
    explanation: 'Sustainable rebalancing shifts capability safely through pairing and clear rotation caps while verifying quality at a checkpoint.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Uses pairing or shadowing to transfer skills safely',
        keywords: ['pair', 'shadow', 'mentor', 'coach', 'train', 'playbook', 'guide', 'together', 'learn', 'ramp'],
        weight: 35,
      },
      {
        label: 'Sets fair rotation, cap, or tier limits',
        keywords: ['rotate', 'rotation', 'cap', 'limit', 'tier', 'share', 'balance', 'split', 'schedule', 'fair', 'queue'],
        weight: 35,
      },
      {
        label: 'Protects quality or sets a two-week review checkpoint',
        keywords: ['two week', '2 week', 'checkpoint', 'review', 'quality', 'metric', 'customer', 'check', 'adjust', 'burnout', 'time'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Avoid dumping hard escalations blindly onto unprepared teammates.',
      'Build skill transfer through shadowing/pairing and clear rotation caps.',
      'Schedule a two-week checkpoint tracking both balance and customer outcomes.',
    ],
    uncertaintyNote: 'Automated rubric feedback looks for safe knowledge transfer, fair load structure, and a quality/review checkpoint. Equivalent staffing plans are valid.',
  },

  // ================= CONFLICT RESOLUTION (p11 .. p15) =================
  'team-p11': {
    questionId: 'team-p11',
    questionType: 'situational_judgment',
    correctOption: 'Pause the debate briefly, name both goals (mood and actor safety), and test a blended cue with side spotlights at the next run-through',
    explanation: 'Naming both legitimate goals and testing a concrete compromise turns a heated argument into joint problem-solving.',
    reasoningSteps: [
      'Recognize both concerns are valid parts of a great show: atmosphere and physical safety.',
      'Rule out pulling rank, risking actor injury, or postponing the clash.',
      'Pick the rapid test of a blended lighting cue.',
    ],
  },
  'team-p12': {
    questionId: 'team-p12',
    questionType: 'scenario_mcq',
    correctOption: '"Let\'s check our oven capacity and expected line wait time for two flavors versus four before deciding."',
    explanation: 'Grounding debate in shared operational facts (oven capacity and line waits) removes personal labels and points toward a practical test.',
    reasoningSteps: [
      'Spot how the conflict drifted from menu logistics to personal labels.',
      'Choose the framing that substitutes measurable criteria for opinions or popularity votes.',
      'Check how comparing two vs. four flavors also opens a realistic middle ground.',
    ],
  },
  'team-p13': {
    questionId: 'team-p13',
    questionType: 'ordering',
    correctOption: 'Establish shared goal → Cross-summarize concerns → List objective facts → Co-draft target ranges',
    correctOrder: [
      'Establish the shared goal of winning funding the team can genuinely deliver',
      'Ask each lead to summarize the other person\'s core concern in one neutral sentence',
      'List objective facts: last year\'s completion rate, budget cap, and open hiring slots',
      'Co-draft realistic target ranges tied to current staffing and record the agreed rationale',
    ],
    explanation: 'Constructive mediation moves from shared purpose to mutual listening, then objective facts, and finally a co-authored commitment.',
    reasoningSteps: [
      'Begin with what both leads already agree on: fundable, deliverable impact.',
      'Verify each person feels heard via a neutral one-sentence reflection.',
      'Introduce objective capacity constraints before proposing targets.',
      'Co-draft and document the agreed target range last.',
    ],
  },
  'team-p14': {
    questionId: 'team-p14',
    questionType: 'multi_select',
    correctOption: 'Critique design tradeoffs, pause for remote voices, and record the final decision with remaining risks',
    correctOptions: [
      'Critique the design tradeoffs and risks, never the teammate proposing them',
      'Pause after each spoken point for two seconds so remote participants can jump in cleanly',
      'Write a short decision record listing why the winning option won and what risk remains',
    ],
    explanation: 'Respectful debate focuses on tradeoffs, equalizes hybrid airtime, and documents rationale so everyone can move forward aligned.',
    reasoningSteps: [
      'Identify the two friction sources: harsh personal critiques and hybrid audio lag.',
      'Select every norm that protects psychological safety, fairness, and decision clarity.',
      'Exclude letting the loudest speaker win.',
    ],
  },
  'team-p15': {
    questionId: 'team-p15',
    questionType: 'short_written',
    correctOption: 'Both teams want reliable releases our users trust, and today is about fixing the workflow — not assigning blame. Let\'s trace our recent requirement-to-test timeline neutrally and pick one handoff tweak we can both test next cycle.',
    explanation: 'A neutral facilitator opening lowers defensiveness, anchors both leads on a shared goal, and points energy toward process improvements.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Uses neutral, non-blaming framing',
        keywords: ['no blame', 'not blame', 'not fault', 'blameless', 'neutral', 'both', 'together', 'safe', 'without blame', 'fault'],
        weight: 35,
      },
      {
        label: 'Names a shared outcome',
        keywords: ['reliable', 'quality', 'users', 'customers', 'trust', 'release', 'shared goal', 'same goal', 'common goal', 'smooth'],
        weight: 30,
      },
      {
        label: 'Focuses discussion on process/handoff fixes',
        keywords: ['process', 'workflow', 'handoff', 'timeline', 'step', 'fix', 'improve', 'change', 'test', 'next cycle', 'requirement'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Open neutrally without signaling either Product or QA is more at fault.',
      'Anchor the conversation on reliable releases for users.',
      'Steer both leads to inspect the handoff workflow and agree on one testable fix.',
    ],
    uncertaintyNote: 'Automated rubric feedback verifies neutral tone, shared goal framing, and process focus. Natural facilitator phrasing can vary widely.',
  },

  // ================= ACCOUNTABILITY (p16 .. p20) =================
  'team-p16': {
    questionId: 'team-p16',
    questionType: 'scenario_mcq',
    correctOption: 'Message the team right away explaining the issue, the revised 8:00 PM ETA, and whether anyone can verify the backup raw file',
    explanation: 'Early transparency with a concrete revised ETA gives the team choices and keeps the morning release intact.',
    reasoningSteps: [
      'Note the gap between today\'s 5:00 PM review and tomorrow\'s 9:00 AM publish time.',
      'Eliminate staying silent, shipping broken audio, or waiting until morning.',
      'Select immediate notification with a revised ETA and constructive ask.',
    ],
  },
  'team-p17': {
    questionId: 'team-p17',
    questionType: 'multi_select',
    correctOption: 'Fix the banner urgently, review the thread calmly for process gaps, and add a two-person print date check',
    correctOptions: [
      'Focus first on ordering a fast vinyl date patch or digital overlay so Saturday\'s race stays accurate',
      'Check the shared approval thread calmly to understand how the old template slipped through',
      'Add a mandatory two-person date check before any future event materials go to print',
    ],
    explanation: 'Shared accountability solves the immediate risk first, investigates calmly without blame, and adds a lightweight safeguard to prevent repeats.',
    reasoningSteps: [
      'Keep every option oriented around fixing Saturday\'s race and improving future checks.',
      'Exclude publicly shaming one volunteer, which hides errors instead of preventing them.',
    ],
  },
  'team-p18': {
    questionId: 'team-p18',
    questionType: 'situational_judgment',
    correctOption: 'Correct the log immediately, notify both the lab supervisor and evening group lead with the exact shortage, and double-check the next measurement together',
    explanation: 'Accountability means correcting the shared record, alerting everyone affected directly, and strengthening accuracy going forward.',
    reasoningSteps: [
      'Spot that both the spreadsheet and the evening bench plan depend on the true count.',
      'Reject silent edits, leaving wrong data, or delegating your apology to someone junior.',
      'Choose direct ownership paired with a simple verification step.',
    ],
  },
  'team-p19': {
    questionId: 'team-p19',
    questionType: 'ordering',
    correctOption: 'Own the gap immediately → Propose 20-min checklist → Pair to verify & submit → Write brief debrief note',
    correctOrder: [
      'Own the gap immediately in team chat without blaming the map script or time limit',
      'Propose a tight 20-minute core checklist covering the required criteria so teammates know the plan',
      'Pair briefly with one teammate to verify accuracy and submit the completed summary before cutoff',
      'Write a concise debrief note afterward on estimating buffer time before future submissions',
    ],
    explanation: 'Strong recovery under deadline starts with honest ownership, aligns on a tight plan, delivers with a quick quality check, and reflects afterward.',
    reasoningSteps: [
      'Flag the missing summary immediately so teammates aren\'t blindsided.',
      'Scope a clear 20-minute checklist so recovery feels concrete and realistic.',
      'Submit on time after a quick accuracy check with a teammate.',
      'Capture the buffer-estimation lesson only after submission is safe.',
    ],
  },
  'team-p20': {
    questionId: 'team-p20',
    questionType: 'short_written',
    correctOption: 'Malik, I noticed the Wednesday update arrived late or was skipped the last three weeks, which left the team scrambling during Thursday syncs. Is something blocking you or adding unexpected load? Let\'s agree on a realistic timing or format that works reliably next week.',
    explanation: 'Firm, respectful accountability cites observable facts and team impact, asks curiously about blockers, and ends with a realistic commitment.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'States observable pattern and team impact neutrally',
        keywords: ['three week', '3 week', 'wednesday', 'thursday', 'late', 'missed', 'scramble', 'impact', 'noticed', 'update'],
        weight: 35,
      },
      {
        label: 'Asks curiously about blockers or workload',
        keywords: ['blocker', 'getting in the way', 'workload', 'capacity', 'help', 'busy', 'obstacle', 'support', 'what', 'why', 'making it hard'],
        weight: 30,
      },
      {
        label: 'Invites a realistic commitment going forward',
        keywords: ['realistic', 'commit', 'next week', 'plan', 'agree', 'format', 'reminder', 'time', 'going forward', 'schedule', 'adjust'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Stick to observable facts (three missed Wednesdays) and Thursday impact rather than labels.',
      'Check whether hidden blockers or overload are driving the slip.',
      'Agree on a concrete, sustainable commitment for next week.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for factual impact, curious inquiry, and next-week commitment. Polite tones vary naturally.',
  },

  // ================= HANDOFFS (p21 .. p25) =================
  'team-p21': {
    questionId: 'team-p21',
    questionType: 'scenario_mcq',
    correctOption: 'Walk through a short written note listing both patient IDs, medication status, when calls were placed, and the exact next check time',
    explanation: 'A concise written handoff paired with a quick walkthrough ensures critical time-sensitive actions survive the shift change safely.',
    reasoningSteps: [
      'Notice two urgent callbacks expire at 5:10 PM and 5:25 PM — right after departure.',
      'Reject shout-outs, clearing reminders, or silent assumptions.',
      'Select the written handoff with IDs, status, call times, and exact next check.',
    ],
  },
  'team-p22': {
    questionId: 'team-p22',
    questionType: 'ordering',
    correctOption: 'Attach edge states → Record specs/decisions → Mark Ready for Build → Confirm via 10-min walkthrough',
    correctOrder: [
      'Attach empty, loading, and error states alongside the main screen layout',
      'Record final decisions on text limits, spacing, and button labels inside the ticket',
      'Mark the ticket "Ready for Build" only after edge states and assets are linked',
      'Confirm in a quick 10-minute walkthrough that the engineer has no unanswered questions',
    ],
    explanation: 'Complete design handoffs package missing states and specs before signaling readiness, then verify understanding with a brief live check.',
    reasoningSteps: [
      'Include empty, loading, and error states so builders do not hit mid-sprint surprises.',
      'Document exact spacing, labels, and text limits in the ticket.',
      'Flip status to Ready for Build only once assets and specs are actually attached.',
      'Close with a 10-minute live check to catch remaining questions.',
    ],
  },
  'team-p23': {
    questionId: 'team-p23',
    questionType: 'multi_select',
    correctOption: 'Include a data dictionary, flag known test/duplicate rows, and name one follow-up contact',
    correctOptions: [
      'A brief data dictionary explaining each column name, unit, and valid answer range',
      'A clear note flagging any test submissions, missing values, or duplicate IDs already found',
      'The name of one field contact who can answer follow-up questions tomorrow morning',
    ],
    explanation: 'Documenting schema meaning, known anomalies, and a contact prevents silent misinterpretation and two-day cleanup delays.',
    reasoningSteps: [
      'Focus on what the receiving analyst cannot safely guess from raw rows alone.',
      'Exclude silent column renames, which break downstream assumptions quietly.',
    ],
  },
  'team-p24': {
    questionId: 'team-p24',
    questionType: 'situational_judgment',
    correctOption: 'Verify and label the bins safely, restock the low sauces first, and leave a calm note asking the kitchen lead to add a 5-minute handoff check tomorrow',
    explanation: 'Prioritizing food safety and dinner readiness first — then suggesting a calm, repeatable handoff check — keeps both service and morale strong.',
    reasoningSteps: [
      'Identify the urgent constraint: first guests sit in 20 minutes and unlabeled sauces risk safety.',
      'Skip anger, serving unlabeled food, or sarcastic public shaming.',
      'Pair immediate recovery with a practical 5-minute handoff improvement.',
    ],
  },
  'team-p25': {
    questionId: 'team-p25',
    questionType: 'short_written',
    correctOption: 'Checkout latency is down from 9s to 5s after fixing duplicate image requests. Payment gateway is healthy and ruled out. The active lead is high database wait times on coupon lookups — please inspect those queries first and post a status update within 30 minutes.',
    explanation: 'Great shift-change incident notes save the next team hours by summarizing current progress, dead ends ruled out, the active hypothesis, and the immediate next check.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'States current status and progress made (9s to 5s / image fix)',
        keywords: ['9s', '5s', 'latency', 'image', 'duplicate', 'improved', 'reduced', 'down', 'status', 'progress'],
        weight: 35,
      },
      {
        label: 'Lists ruled-out path (payment gateway)',
        keywords: ['payment', 'gateway', 'ruled out', 'healthy', 'fine', 'ok', 'not the cause', 'checked'],
        weight: 30,
      },
      {
        label: 'Points to coupon DB lead with concrete next step/timing',
        keywords: ['coupon', 'database', 'db', 'wait', 'query', 'check', 'next', 'minutes', 'hour', 'update', 'owner', 'escalat'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Open with exact current performance and fix already shipped.',
      'Explicitly rule out payment gateway checks so incoming engineers skip redundant work.',
      'Hand over the active coupon DB hypothesis with a clear first step and update window.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for status, ruled-out path, and next action. Brief bullet or paragraph formats are both strong.',
  },

  // ================= INCLUSIVITY (p26 .. p30) =================
  'team-p26': {
    questionId: 'team-p26',
    questionType: 'scenario_mcq',
    correctOption: 'Politely step in at the next pause: "Good point — let\'s also circle back to Elena\'s budget idea before we decide."',
    explanation: 'Warmly redirecting airtime back to an interrupted teammate protects psychological safety without publicly attacking anyone.',
    reasoningSteps: [
      'Notice the pattern: Elena stopped speaking after repeated interruptions.',
      'Reject blaming Elena, ignoring her, or shaming Greg aggressively.',
      'Choose the calm bridge back to Elena\'s unfinished idea.',
    ],
  },
  'team-p27': {
    questionId: 'team-p27',
    questionType: 'multi_select',
    correctOption: 'Post prompts 24h early, rotate call times or record recaps, and keep votes open 24h asynchronously',
    correctOptions: [
      'Post discussion prompts and proposals 24 hours early so async comments carry equal weight',
      'Rotate live call times across quarters or record short video recaps when overlap is impossible',
      'Allow final votes to stay open for 24 hours inside the shared team thread',
    ],
    explanation: 'Async preparation, shared schedule rotation, and 24-hour voting ensure distant teammates influence decisions equally without exhausting midnight hours.',
    reasoningSteps: [
      'Recognize the structural inequity: one teammate carries a 4:00 AM slot every sprint.',
      'Select every option that gives asynchronous and rotated access equal standing.',
      'Exclude keeping all decisions strictly live at 4:00 PM Toronto.',
    ],
  },
  'team-p28': {
    questionId: 'team-p28',
    questionType: 'situational_judgment',
    correctOption: 'Propose two genuinely fun options — like a flat botanical park loop or an indoor board-game cafe — framed around comfort and access for the whole group',
    explanation: 'Offering appealing accessible choices from the start lets everyone join comfortably while protecting a teammate\'s privacy.',
    reasoningSteps: [
      'Protect confidentiality: never announce a colleague\'s mobility aid without consent.',
      'Reject plans that exclude them or cancel team bonding altogether.',
      'Frame accessible options positively as fun choices for the entire team.',
    ],
  },
  'team-p29': {
    questionId: 'team-p29',
    questionType: 'ordering',
    correctOption: 'Silent note writing → Group anonymous cards → Invite quieter voices → Invite written dissent on top options',
    correctOrder: [
      'Give everyone five minutes of silent individual note writing before opening group conversation',
      'Group anonymous cards together on the board so ideas are evaluated on merit, not speaker volume',
      'Invite teammates who have not yet spoken — especially quieter or newer voices — before debating favorites',
      'Summarize the final top options and invite any written dissenting notes before closing',
    ],
    explanation: 'Structured brainstorming prevents early loud voices from anchoring the room, evaluates ideas on merit, invites unheard members, and leaves safe space for dissent.',
    reasoningSteps: [
      'Gather independent notes silently before anyone speaks.',
      'Display and group cards anonymously to remove speaker-volume bias.',
      'Intentionally invite unheard voices before debating favorites.',
      'Close with a summary and open channel for written dissent.',
    ],
  },
  'team-p30': {
    questionId: 'team-p30',
    questionType: 'short_written',
    correctOption: 'Let\'s keep a shared one-page acronym glossary linked in meeting invites, briefly define any new term the first time we use it, and pause once per agenda item to welcome clarifying questions so everyone can contribute their perspective.',
    explanation: 'Combining a lightweight glossary with explicit permission to pause and ask questions maintains brisk meetings while bringing newcomers fully in.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Creates a plain-language habit or shared glossary',
        keywords: ['glossary', 'dictionary', 'cheat sheet', 'define', 'plain', 'list', 'doc', 'acronym', 'jargon', 'link', 'note'],
        weight: 35,
      },
      {
        label: 'Normalizes asking clarifying questions safely',
        keywords: ['question', 'ask', 'safe', 'welcome', 'normal', 'pause', 'clarify', 'comfortable', 'flag', 'hand'],
        weight: 35,
      },
      {
        label: 'Balances pace for veterans and inclusion for newcomers',
        keywords: ['fast', 'quick', 'brisk', 'pace', 'newcomer', 'everyone', 'both', 'veteran', 'first time', 'perspective', 'contribute'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Avoid forcing long lectures for every acronym by creating one shared reference.',
      'Make pausing for quick term definitions completely normal.',
      'Keep meeting flow efficient while actively welcoming newcomers\' insights.',
    ],
    uncertaintyNote: 'Automated rubric feedback verifies practical jargon support, safe question norms, and balanced pace. Creative team norms can vary widely.',
  },

  // ================= PEER FEEDBACK (p31 .. p35) =================
  'team-p31': {
    questionId: 'team-p31',
    questionType: 'scenario_mcq',
    correctOption: '"The poster layout feels really welcoming! Switching the date text to dark navy would make it readable from across the hallway."',
    explanation: 'Specific praise paired with one actionable edit and a clear audience reason helps the designer fix the contrast fast without discouragement.',
    reasoningSteps: [
      'Identify the actual defect: yellow date text over pale sky reduces hallway legibility.',
      'Rule out false praise, harsh personal criticism, and vague nudges.',
      'Pick the response combining strength + exact fix + viewer impact.',
    ],
  },
  'team-p32': {
    questionId: 'team-p32',
    questionType: 'situational_judgment',
    correctOption: '"I can tell you put real care into the research — sorry my note came across abruptly. I\'m only hoping the audience catches your main takeaway easily; want to look at Slide 4 together?"',
    explanation: 'Validating effort, softening written tone, stating helpful intent, and offering collaboration defuses defensiveness while protecting slide clarity.',
    reasoningSteps: [
      'Recognize abrupt text comments easily feel dismissive after heavy effort.',
      'Avoid lecturing ("stop being sensitive"), abandoning quality, or overwriting silently.',
      'Re-open partnership around the audience\'s takeaway on Slide 4.',
    ],
  },
  'team-p33': {
    questionId: 'team-p33',
    questionType: 'multi_select',
    correctOption: 'Point to exact sections, tie edits to judge/reader impact, and ask curious questions',
    correctOptions: [
      'Point to an exact section (e.g., "chart axis" or "methods box") instead of general labels like "confusing"',
      'Connect each suggested edit to how a judge or reader will experience the poster',
      'Ask one curious question when something is unclear rather than assuming a mistake',
    ],
    explanation: 'Timely, specific, impact-linked, and curious feedback lets peers improve work meaningfully before deadlines.',
    reasoningSteps: [
      'Notice the fourth option arrives after lamination, when fixes are impossible.',
      'Select the three habits that drive clear, constructive pre-print edits.',
    ],
  },
  'team-p34': {
    questionId: 'team-p34',
    questionType: 'short_written',
    correctOption: 'Theo, your deep product knowledge really helps our client calls. In the last two pricing Q&As, jumping in mid-answer briefly left clients unsure which timeline applied. Could we let the current speaker finish and drop extra details in chat first so we present one clear voice?',
    explanation: 'Observation + impact + collaborative cue lets you protect call clarity while appreciating a peer\'s real strength.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'States specific observable behavior neutrally',
        keywords: ['last two', 'pricing', 'jump', 'interrupt', 'mid-answer', 'cut in', 'noticed', 'calls', 'q&a', 'overlap'],
        weight: 35,
      },
      {
        label: 'Explains client clarity or team impact',
        keywords: ['client', 'confus', 'unclear', 'timeline', 'voice', 'smooth', 'who owned', 'mixed', 'signal', 'answer'],
        weight: 35,
      },
      {
        label: 'Suggests a cooperative habit or cue for next call',
        keywords: ['next call', 'chat', 'finish', 'pause', 'cue', 'agree', 'signal', 'wait', 'hand off', 'one voice', 'try'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Acknowledge Theo\'s valuable expertise first so the message lands respectfully.',
      'Describe the concrete overlap observed during pricing Q&A and the client confusion caused.',
      'Suggest one simple coordination cue for upcoming calls.',
    ],
    uncertaintyNote: 'Automated rubric feedback verifies observation, impact, and forward habit. Respectful tone phrasing can vary naturally.',
  },
  'team-p35': {
    questionId: 'team-p35',
    questionType: 'ordering',
    correctOption: 'Presenter states goal/focus → Highlight strengths → Share goal-linked gaps → Presenter summarizes next 2 tests',
    correctOrder: [
      'Have the presenter state the user goal and what kind of feedback they need today',
      'Highlight concrete elements that already work well for new users before listing gaps',
      'Share specific observations about gaps or confusion points tied to the stated user goal',
      'Ask the presenter to summarize the top two changes they will test next based on the notes',
    ],
    explanation: 'Structured critiques keep feedback focused on the presenter\'s real goals, preserve working strengths, and end with clear next experiments.',
    reasoningSteps: [
      'Anchor scope first so reviewers critique what actually matters today.',
      'Call out concrete strengths so the team knows what to keep.',
      'Raise specific, goal-linked confusion points next.',
      'Close with the presenter naming the top two edits to test.',
    ],
  },

  // ================= SHARED GOALS (p36 .. p40) =================
  'team-p36': {
    questionId: 'team-p36',
    questionType: 'scenario_mcq',
    correctOption: 'Revisit the shared target — total student sign-ups — and split the budget around what draws and registers visitors best',
    explanation: 'Returning to the shared outcome ends zero-sum turf battles and aligns spending decisions objectively.',
    reasoningSteps: [
      'Spot why both groups clashed: sub-team vanity goals replaced visitor sign-ups.',
      'Eliminate loud-argument spending, hiding receipts, or cutting communication.',
      'Re-anchor budget allocation on total student sign-ups.',
    ],
  },
  'team-p37': {
    questionId: 'team-p37',
    questionType: 'situational_judgment',
    correctOption: 'Tie part of both teams\' review to successful 30-day customer launches and share a 2-minute custom-scope check before closing promises',
    explanation: 'Shared downstream incentives paired with a quick feasibility check replace chronic Sales-vs-Onboarding friction with aligned promises.',
    reasoningSteps: [
      'Recognize the root cause is conflicting metrics rewarding speed over successful setup.',
      'Reject weekend crunch, silos, or ignoring customer satisfaction.',
      'Pick the structural alignment tying both teams to 30-day launch success.',
    ],
  },
  'team-p38': {
    questionId: 'team-p38',
    questionType: 'ordering',
    correctOption: 'Brake calibration → Battery fuse load test → Custom side decals → Dashboard startup animation',
    correctOrder: [
      'Brake calibration required to pass safety inspection',
      'Battery fuse load test preventing electrical cutoff on the track',
      'Custom side decals for team photos',
      'Upgraded dashboard startup animation',
    ],
    explanation: 'Safety inspection blockers and track reliability always precede appearance and cosmetic touches.',
    reasoningSteps: [
      'Place mandatory safety inspection item (brakes) #1.',
      'Place track-stopping electrical reliability test (fuse load) #2.',
      'Place sponsor photo visibility (decals) ahead of purely cosmetic animation.',
    ],
  },
  'team-p39': {
    questionId: 'team-p39',
    questionType: 'multi_select',
    correctOption: 'Adopt a shared one-page charter, hold biweekly blocker checks, and assign one fast approval contact per partner',
    correctOptions: [
      'Agree on a single one-page charter naming one headline metric all three partners track monthly',
      'Hold a brief biweekly checkpoint focused strictly on blockers and shared dates',
      'Name one shared contact per organization who can approve edits quickly without long email chains',
    ],
    explanation: 'Independent organizations stay aligned through one headline metric, predictable light checkpoints, and empowered decision contacts.',
    reasoningSteps: [
      'Identify the risk of multi-agency partnerships: inconsistent rules and slow approvals.',
      'Choose all three unifying governance habits and exclude publishing conflicting recycling rules.',
    ],
  },
  'team-p40': {
    questionId: 'team-p40',
    questionType: 'short_written',
    correctOption: 'Our shared goal is helping new users complete signup quickly and reliably on their first try. Both teams succeed together by cutting unnecessary friction while keeping critical signup error rates near zero, checking both metrics before approving sprint changes.',
    explanation: 'A unified objective ties UX simplicity and engineering reliability to the same real user experience and names how decisions weigh both.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Centers objective on real user signup outcome',
        keywords: ['user', 'customer', 'signup', 'sign-up', 'complete', 'first try', 'experience', 'smooth', 'succeed'],
        weight: 35,
      },
      {
        label: 'Unites both simplicity/speed and reliability/quality',
        keywords: ['simple', 'step', 'click', 'fast', 'friction', 'reliable', 'bug', 'error', 'stable', 'quality', 'both'],
        weight: 35,
      },
      {
        label: 'Includes a measurable check or shared decision signal',
        keywords: ['metric', 'measure', 'rate', 'check', 'track', 'together', 'before', 'approve', 'zero', 'target', 'balance'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Frame success from the user\'s perspective rather than siloed internal metrics.',
      'Show that fewer steps and low errors depend on each other.',
      'Add a shared measurement check used in sprint reviews.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for user-centered framing, inclusion of both goals, and a shared check signal.',
  },

  // ================= TRUST BUILDING (p41 .. p45) =================
  'team-p41': {
    questionId: 'team-p41',
    questionType: 'scenario_mcq',
    correctOption: '"I\'m not 100% certain about custom Braille exports yet — I\'ll check with our accessibility specialist and send a confirmed answer by 3:00 PM today."',
    explanation: 'Admitting uncertainty honestly and promising a firm verification time builds far greater credibility than guessing or overpromising.',
    reasoningSteps: [
      'Confirm the fact from the note: Braille formatting is currently unverified.',
      'Eliminate bluffing, dismissing the partner, or dodging the question.',
      'Select the honest answer paired with a clear follow-up deadline.',
    ],
  },
  'team-p42': {
    questionId: 'team-p42',
    questionType: 'multi_select',
    correctOption: 'Share rough drafts early, keep small promises reliably, and normalize admitting stuck points',
    correctOptions: [
      'Share rough half-finished drafts early and welcome gentle feedback instead of waiting for perfection',
      'Follow through reliably on small commitments — like posting links or notes when promised',
      'Model admitting "I got stuck on this step too" so teammates feel safe asking for help',
    ],
    explanation: 'Consistent follow-through on small promises plus safe vulnerability builds psychological safety quickly in new remote teams.',
    reasoningSteps: [
      'Look for repeatable everyday signals that make honesty safe and dependability obvious.',
      'Exclude mocking basic questions or demanding perfection before sharing.',
    ],
  },
  'team-p43': {
    questionId: 'team-p43',
    questionType: 'situational_judgment',
    correctOption: 'Reply to the same thread thanking the manager and clearly crediting Nadia for running the interviews and spotting the insight',
    explanation: 'Correcting misattribution promptly and publicly in the same thread honors Nadia\'s work and reinforces integrity across the whole team.',
    reasoningSteps: [
      'Notice the recognition happened publicly on the weekly thread.',
      'Rule out keeping silent, joking privately, or asking to delete the email.',
      'Give clear, warm public credit straight to Nadia.',
    ],
  },
  'team-p44': {
    questionId: 'team-p44',
    questionType: 'ordering',
    correctOption: 'Send honest no-excuses update → Run blameless internal check → Set shared risk-check cadence → Hit next two milestones on time',
    correctOrder: [
      'Send an honest, no-excuses update owning the late warning and presenting the revised launch date',
      'Run a blameless internal check to fix the early-warning gap so risks surface days earlier',
      'Establish a brief shared risk-check cadence with the client showing green/yellow/red status weekly',
      'Deliver the next two small milestones exactly on time so renewed reliability is visible in action',
    ],
    explanation: 'Trust recovers through direct ownership first, internal root-cause fixing, transparent ongoing visibility, and proven follow-through.',
    reasoningSteps: [
      'Address the blindside immediately with honest ownership and a revised launch date.',
      'Fix why internal warnings stalled before promising new client tracking.',
      'Share a simple recurring status cadence with the client.',
      'Prove reliability through two consecutive on-time milestones.',
    ],
  },
  'team-p45': {
    questionId: 'team-p45',
    questionType: 'short_written',
    correctOption: 'Thanks for flagging this right away, Tomas — speaking up fast helps us recover safely, and production is completely unaffected while the backup finishes restoring. Mistakes happen to everyone here. Tomorrow let\'s add a quick confirmation prompt and separate credentials so scripts cannot wipe staging by accident.',
    explanation: 'Thanking prompt disclosure, sharing calm recovery facts, and strengthening system guardrails keeps psychological safety intact so future errors surface fast.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Reassures safety and appreciates prompt speaking up',
        keywords: ['thank', 'thanks', 'appreciate', 'glad', 'speaking up', 'flag', 'right away', 'no blame', 'happens', 'safe', 'okay', 'ok'],
        weight: 35,
      },
      {
        label: 'Notes calm recovery status (backup / no prod impact)',
        keywords: ['backup', 'restore', 'production', 'prod', 'unaffected', 'recover', '20 min', 'minutes', 'safe', 'running'],
        weight: 30,
      },
      {
        label: 'Proposes a systemic safeguard instead of blaming people',
        keywords: ['guard', 'safeguard', 'permission', 'credential', 'prompt', 'confirm', 'check', 'protect', 'environment', 'separate', 'prevent'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Reward honesty first so teammates never hide future incidents.',
      'Lower panic with clear facts: production untouched, backup restoring.',
      'Point prevention at safer tooling/permissions instead of demanding human perfection.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for warm reassurance, recovery facts, and systemic safeguards.',
  },

  // ================= RETROSPECTIVES (p46 .. p50) =================
  'team-p46': {
    questionId: 'team-p46',
    questionType: 'scenario_mcq',
    correctOption: '"Add a mandatory Wednesday photo-folder check with one named owner so missing images are flagged two days before layout starts."',
    explanation: 'Specific, owned checkpoints catch bottlenecks before crunch time, whereas vague slogans rarely change behavior.',
    reasoningSteps: [
      'Link the fix straight to Thursday night\'s missing-photo scramble.',
      'Eliminate vague wishes, skipping retros, and working harder at the last minute.',
      'Choose the concrete Wednesday check with one clear owner.',
    ],
  },
  'team-p47': {
    questionId: 'team-p47',
    questionType: 'ordering',
    correctOption: 'Safety check-in → Gather observations → Cluster causes → Pick 1–2 owned fixes & review date',
    correctOrder: [
      'Open with a 2-minute check-in reminding everyone the debrief improves the event, not personal grades',
      'Gather observations on what went smoothly and what snagged without debating solutions yet',
      'Cluster similar pain points and discuss the underlying cause behind the biggest snag',
      'Pick 1–2 top fixes, assign a named owner, and record a check-in date for next cycle',
    ],
    explanation: 'Effective retrospectives set safety first, gather broad facts, analyze root patterns, and close with a focused pair of owned experiments.',
    reasoningSteps: [
      'Open with a quick psychological-safety reminder.',
      'Collect wins and snags broadly before jumping into problem-solving.',
      'Group patterns and dig into the biggest root cause.',
      'Finish with 1–2 specific owners and a follow-up date.',
    ],
  },
  'team-p48': {
    questionId: 'team-p48',
    questionType: 'multi_select',
    correctOption: 'Small enough to test next cycle, one clear owner, and objectively verifiable completion',
    correctOptions: [
      'Small enough to test realistically within the very next sprint or week',
      'Paired with one clear named owner rather than "the whole team"',
      'Specific enough to tell objectively whether it happened (e.g., "add PR template checklist")',
    ],
    explanation: 'Retrospectives spark real progress when action items are small, individually owned, and objectively checkable.',
    reasoningSteps: [
      'Notice why vague team-wide wishes stalled for three sprints on the board.',
      'Select the three traits enabling real execution and exclude taking on 12 ambitious changes at once.',
    ],
  },
  'team-p49': {
    questionId: 'team-p49',
    questionType: 'situational_judgment',
    correctOption: 'Switch to 3 minutes of anonymous sticky notes around "one smooth moment and one point of friction," then group themes around process rather than people',
    explanation: 'Anonymous written input lowers social risk after a tense week and directs energy safely toward process themes.',
    reasoningSteps: [
      'Interpret silence after a rough release accurately: low safety and fatigue.',
      'Reject shaming with chat quotes, ending early, or lecturing the team.',
      'Use quick anonymous cards to surface real process friction constructively.',
    ],
  },
  'team-p50': {
    questionId: 'team-p50',
    questionType: 'short_written',
    correctOption: 'Let\'s test a Thursday noon draft cutoff for all reviews, with our rotating release buddy checking the board at 12:30 PM to flag any late items gently. In two weeks\' retro, we\'ll count how many reviews finished before Friday 1:00 PM — aiming for at least 80% — and keep or tweak the rule based on that result.',
    explanation: 'Recurring retro items finally stick when tied to one concrete trigger habit, a named owner/check, and a measurable two-week success signal.',
    minWords: 16,
    rubricCriteria: [
      {
        label: 'Defines one concrete, time-bound habit',
        keywords: ['thursday', 'wednesday', 'noon', 'cutoff', 'daily', 'slot', 'before friday', 'draft', 'limit', 'habit', 'rule'],
        weight: 35,
      },
      {
        label: 'Assigns a named owner or rotating check role',
        keywords: ['owner', 'buddy', 'lead', 'rotate', 'rotating', 'check', 'flag', 'remind', 'assigned', 'who'],
        weight: 30,
      },
      {
        label: 'Names a measurable two-week signal and review checkpoint',
        keywords: ['two week', '2 week', 'retro', 'measure', 'metric', 'percent', '%', 'count', 'review', 'friday', 'signal', 'worked', 'adjust'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Replace the vague promise with one exact time trigger (e.g., Thursday noon cutoff).',
      'Name who checks the board and flags late items early.',
      'Pick a clear two-week measure to decide honestly whether the change helped.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for a concrete habit, explicit ownership, and a measurable two-week review signal.',
  },
};
