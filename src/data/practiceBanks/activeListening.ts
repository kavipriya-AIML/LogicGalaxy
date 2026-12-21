import type { PublicQuestion } from '../../types';

/**
 * 5 diagnostic questions for Active Listening (al-q1 .. al-q5).
 * Progresses from easy (q1, q2) -> medium (q3, q4) -> hard (q5), one per concept slug.
 * Contains ZERO answer keys, rubric keywords, or explanations.
 */
export const ACTIVE_LISTENING_DIAGNOSTIC_QUESTIONS: PublicQuestion[] = [
  {
    id: 'al-q1',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 1,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Pharmacy Pickup Confusion',
    scenario:
      'An older patient at a neighborhood pharmacy sounds rushed and says, "The doctor changed my morning pill last Tuesday, I think the blue one, and now I am worried the refill bottle I picked up yesterday is the old dose."',
    prompt: 'Which response best paraphrases what the patient is worried about before you pull their chart?',
    questionType: 'scenario_mcq',
    options: [
      '"So you want to confirm whether yesterday\'s refill matches the updated dose your doctor prescribed on Tuesday — did I get that right?"',
      '"Doctors change prescriptions all the time; I\'ll check the computer and hand you whatever is on file."',
      '"Are you sure it was the blue pill and not the cholesterol tablet?"',
      '"Don\'t worry, our automated refill system rarely makes mistakes with dosages."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Neighborhood Pharmacy · Counter Check-In',
      participants: [
        { name: 'Mr. Delgado', role: 'Patient' },
        { name: 'Samira', role: 'Pharmacy Tech' },
      ],
      messages: [
        {
          speaker: 'Mr. Delgado',
          role: 'sender',
          text: 'The doctor changed my morning pill last Tuesday, I think the blue one, and now I am worried yesterday\'s refill is the old dose.',
        },
        {
          speaker: 'Samira',
          role: 'recipient',
          text: 'Pause before pulling the file and check that you heard the concern accurately.',
        },
      ],
    },
    accessibleDescription:
      'Pharmacy counter dialogue where a patient expresses worry that yesterday\'s refill may still be an older dosage from before Tuesday\'s visit.',
    hints: [
      'A good paraphrase restates the core concern in your own words without defending the system.',
      'Check for the key link between Tuesday\'s prescription update and yesterday\'s refill.',
      'Closing with a brief accuracy check invites the patient to correct any missed detail.',
    ],
  },
  {
    id: 'al-q2',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 2,
    stageLabel: 'Practical Scenario',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Capstone Demo Scope Comment',
    scenario:
      'During a mid-semester capstone check-in, your faculty advisor glances at your live prototype and says, "The dashboard feels a bit crowded for new reviewers." Then she pauses for your response.',
    prompt: 'Which follow-up question clarifies her feedback most effectively?',
    questionType: 'situational_judgment',
    options: [
      '"Which section or chart feels hardest to scan first when someone sees it for the first time?"',
      '"Do you want us to delete the bottom two charts and use a smaller font?"',
      '"Should we switch the dashboard to dark mode to make it look cleaner?"',
      '"Our team actually liked having every metric on one page — is that really a problem?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'classroom',
      contextLabel: 'Engineering Capstone · Prototype Review',
      participants: [
        { name: 'Prof. Okafor', role: 'Faculty Advisor' },
        { name: 'Team Lead', role: 'Student Presenter' },
      ],
      messages: [
        {
          speaker: 'Prof. Okafor',
          role: 'mentor',
          text: 'The dashboard feels a bit crowded for new reviewers.',
        },
        {
          speaker: 'Team Lead',
          role: 'presenter',
          text: 'Choose a clarifying follow-up before proposing layout edits.',
        },
      ],
    },
    accessibleDescription:
      'Classroom review conversation where a faculty advisor calls the prototype dashboard crowded for first-time reviewers.',
    hints: [
      'Words like "crowded" can mean too many widgets, unclear hierarchy, or dense labels.',
      'Avoid guessing a specific fix or pushing back before learning what caught her eye.',
      'Choose an open question that points to the reviewer\'s first-glance experience.',
    ],
  },
  {
    id: 'al-q3',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 3,
    stageLabel: 'Scenario Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Sprint Handoff Camera-Off Shift',
    scenario:
      'In a hybrid sprint planning call, Maya usually speaks enthusiastically when discussing backend tasks. Today she says "Sure, I can take the migration too" in a flat voice, looks down at her desk, mutters a quick "it\'s fine," and turns her camera off moments later.',
    prompt: 'Select ALL observations that represent credible cues worth gently checking in on privately.',
    questionType: 'multi_select',
    options: [
      'The contrast between her usual engaged tone and today\'s flat delivery',
      'Saying "it\'s fine" right after accepting extra high-risk work with no questions',
      'Turning her camera off immediately after agreeing to take on the migration',
      'Concluding for certain that she intends to quit the team next month',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Sprint 14 · Workload Snapshot',
      deadlineLabel: 'Migration due Friday',
      members: [
        {
          name: 'Maya',
          role: 'Backend Dev',
          workloadPct: 95,
          task: 'Auth refactor + DB migration',
          status: 'overloaded',
        },
        {
          name: 'Owen',
          role: 'Full-Stack Dev',
          workloadPct: 55,
          task: 'Search filter polish',
          status: 'available',
        },
        {
          name: 'Tessa',
          role: 'QA Engineer',
          workloadPct: 70,
          task: 'Regression suite',
          status: 'on-track',
        },
      ],
    },
    accessibleDescription:
      'Team board showing Maya overloaded at 95 percent workload after taking the database migration, while Owen is available at 55 percent and Tessa is on track.',
    hints: [
      'Nonverbal and tone cues are strongest when compared against a person\'s usual baseline.',
      'Separate observable signals from mind-reading conclusions about someone\'s motives.',
      'Look for the three concrete behavioral shifts described in the meeting.',
    ],
  },
  {
    id: 'al-q4',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 4,
    stageLabel: 'Intermediate Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Community Clinic Scheduling Mix-Up',
    scenario:
      'A parent arrives at a community health clinic after taking two buses with a sick toddler, only to find their appointment was accidentally booked for next week.',
    prompt: 'Order these four listening steps from first to last so the parent feels genuinely heard before you explore rebooking options.',
    questionType: 'ordering',
    orderingItems: [
      'Ask whether a same-day nurse triage slot or an early morning opening works better for them',
      'Pause and let the parent finish explaining how hard it was to get here without interrupting',
      'Summarize the clinic error clearly without blaming the parent or making excuses',
      'Validate the frustration and exhaustion of traveling with a sick child only to hit a scheduling mix-up',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Front-Desk Recovery Window',
      horizonLabel: 'Next 10 Minutes',
      items: [
        { label: 'Parent arrives at desk', window: '0–1 min', priority: 'critical', startPct: 0, spanPct: 18 },
        { label: 'Reception checks booking log', window: '2–4 min', priority: 'high', startPct: 24, spanPct: 26 },
        { label: 'Check nurse triage availability', window: '5–8 min', priority: 'medium', startPct: 58, spanPct: 38 },
      ],
    },
    accessibleDescription:
      'Ten-minute front-desk timeline covering arrival, booking log review, and checking nurse triage availability.',
    hints: [
      'People rarely absorb logistics while they still feel unheard or dismissed.',
      'Give uninterrupted space first, then respond to the human impact before explaining the error.',
      'End with a choice that helps the parent regain control over next steps.',
    ],
  },
  {
    id: 'al-q5',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'hard',
    isInitial: true,
    initialOrder: 5,
    stageLabel: 'Challenge Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Synthesizing Three Conflicting Club Voices',
    scenario:
      'At the end of a tense campus sustainability club meeting, three members voiced concerns: Elena wants the clothing swap moved indoors due to rain forecasts, Marcus worries moving indoors cuts foot traffic and table space, and Priya says volunteers cannot haul racks twice if the room changes after 3 PM.',
    prompt:
      'Write a 2–4 sentence closing synthesis that reflects all three concerns accurately, proposes a concrete decision checkpoint, and invites confirmation before people leave.',
    questionType: 'short_written',
    rubricCriteria: [
      'Reflects all three concerns (weather/indoors, foot traffic/space, volunteer hauling effort)',
      'Proposes a clear decision checkpoint or deadline before setup',
      'Checks with the group to confirm accuracy or missing constraints',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Campus Clothing Swap · Tension Map',
      nodes: [
        { id: 'rain', label: 'Elena: Rain risk outdoors', role: 'factor' },
        { id: 'traffic', label: 'Marcus: Visibility & space', role: 'factor' },
        { id: 'haul', label: 'Priya: No double rack haul after 3 PM', role: 'factor' },
        { id: 'plan', label: 'Single venue call before setup', role: 'outcome' },
      ],
      edges: [
        { from: 'rain', to: 'plan', label: 'pushes indoor', kind: 'supports' },
        { from: 'traffic', to: 'plan', label: 'favors quad', kind: 'contradicts' },
        { from: 'haul', to: 'plan', label: 'sets cutoff time', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking Elena\'s rain concern, Marcus\'s visibility and space concern, and Priya\'s 3 PM volunteer hauling constraint to a single venue decision.',
    hints: [
      'Name each member\'s core constraint neutrally without picking a favorite side.',
      'Pair the synthesis with a specific time cutoff so volunteers only move racks once.',
      'Close by asking the group if anything important was missed or misstated.',
    ],
  },
];

/**
 * 50 distinct scenario-based practice questions for Active Listening (al-p01 .. al-p50).
 * Distribution: 15 easy, 20 medium, 15 hard; 10 per concept slug; balanced across 5 non-coding question types.
 * Contains ZERO answer keys, rubric keywords, or explanations.
 */
export const ACTIVE_LISTENING_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= PARAPHRASING (al-p01 .. al-p10: 3 easy, 4 medium, 3 hard) =================
  {
    id: 'al-p01',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Dorm Quiet-Hours Request',
    scenario:
      'Your roommate says, "I know you love gaming with friends at night, and I don\'t want to be annoying, I just have 8 AM lab quizzes on Tuesdays and Thursdays and wake up every time the voice chat gets loud."',
    prompt: 'Which reply accurately paraphrases your roommate\'s message?',
    questionType: 'scenario_mcq',
    options: [
      '"Sounds like late voice chats on Monday and Wednesday nights are making it hard to sleep before your 8 AM lab quizzes — is that right?"',
      '"So you want me to stop playing video games completely during the semester."',
      '"I\'ll try to be quieter, though my friends are usually pretty loud anyway."',
      '"Have you tried wearing earplugs on Tuesday and Thursday nights?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Residence Hall · Roommate Chat',
      participants: [
        { name: 'Jordan', role: 'Roommate' },
        { name: 'You', role: 'Student' },
      ],
      messages: [
        {
          speaker: 'Jordan',
          role: 'sender',
          text: 'I don\'t want to be annoying, I just have 8 AM lab quizzes on Tue/Thu and wake up when voice chat gets loud.',
        },
        {
          speaker: 'You',
          role: 'recipient',
          text: 'Confirm the specific nights and impact before suggesting a compromise.',
        },
      ],
    },
    accessibleDescription:
      'Dorm room conversation where a roommate notes waking up from loud voice chat before Tuesday and Thursday 8 AM lab quizzes.',
    hints: [
      'A good paraphrase captures the exact nights and impact without exaggerating the request.',
      'Avoid turning a specific sleep concern into an extreme demand.',
      'End with a quick check-in to make sure you heard correctly.',
    ],
  },
  {
    id: 'al-p02',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'IT Helpdesk Password Loop',
    scenario:
      'A new intern stops by the IT desk looking flustered and says, "I changed my password twice, it works on my phone, yet the laptop keeps booting me back to the login screen every time I open the VPN."',
    prompt: 'Which response best demonstrates reflective paraphrasing before troubleshooting?',
    questionType: 'situational_judgment',
    options: [
      '"Got it — your new password works on mobile, and the lock-out only happens when signing into the VPN on your laptop. Did I catch that correctly?"',
      '"You probably typed a capital letter wrong on the laptop keyboard."',
      '"Let me wipe the VPN profile and reinstall the whole client first."',
      '"Are you sure you waited ten minutes after resetting your password?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Campus IT Desk · Ticket Intake',
      participants: [
        { name: 'Hannah', role: 'New Intern' },
        { name: 'Devon', role: 'IT Specialist' },
      ],
      messages: [
        {
          speaker: 'Hannah',
          role: 'sender',
          text: 'Changed my password twice. Phone works fine, but laptop kicks me back to login when I open the VPN.',
        },
        {
          speaker: 'Devon',
          role: 'recipient',
          text: 'Reflect back what works versus where the failure happens.',
        },
      ],
    },
    accessibleDescription:
      'IT helpdesk conversation contrasting working mobile sign-in with laptop VPN login loops after password changes.',
    hints: [
      'Notice the contrast the intern already gave you: mobile works, laptop VPN fails.',
      'Repeating key facts in your own words saves time and prevents misdiagnosis.',
      'Hold off on blaming user typos or wiping software until facts are confirmed.',
    ],
  },
  {
    id: 'al-p03',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Bakery Catering Allergy Note',
    scenario:
      'A customer ordering cupcakes for a school picnic says, "Two kids have peanut allergies, and one parent asked for egg-free options too, though the rest can be standard vanilla. Also I need everything labeled separately."',
    prompt: 'Select ALL details a complete paraphrase should include back to the customer.',
    questionType: 'multi_select',
    options: [
      'Some cupcakes must avoid peanuts and at least a portion needs to be egg-free',
      'Standard vanilla cupcakes are fine for the remaining guests',
      'All boxes or trays should carry separate allergen labels',
      'Promising the kitchen is completely certified gluten-free without checking',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Catering Intake · Notes Under Review',
      deadlineLabel: 'School picnic Saturday',
      tradeOffs: [
        { label: 'Peanut allergy note', impact: '2 children attending', risk: 'high' },
        { label: 'Egg-free request', impact: '1 parent requested', risk: 'medium' },
        { label: 'Labeling expectation', impact: 'Clear separation at pickup', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Catering board listing peanut allergy notes, an egg-free request, and separate labeling expectations for a Saturday school picnic.',
    hints: [
      'A trustworthy paraphrase includes only what the speaker actually asked for.',
      'Watch out for extra claims the customer never mentioned (like gluten-free certification).',
      'Three details come straight from the customer\'s order.',
    ],
  },
  {
    id: 'al-p04',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Research Lab Data Cleaning Misalignment',
    scenario:
      'A graduate student complains that her advisor keeps asking for "cleaner graphs," explaining: "I spent six hours adjusting colors, only to realize she meant removing outlier sensor drops caused by power flickers before plotting."',
    prompt: 'Order these four steps to build a strong paraphrase during the next lab check-in.',
    questionType: 'ordering',
    orderingItems: [
      'Check whether any other preprocessing steps like unit conversion belong in "cleaning"',
      'Restate the specific definition you heard: filtering power-flicker outliers before graphing',
      'Listen through the advisor\'s full example of a problem chart without interrupting',
      'Note briefly that previous effort focused on styling colors so both sides share context',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Paraphrase Building Blocks',
      items: [
        'Confirm extra preprocessing expectations',
        'Hear the full chart example first',
        'Clarify past styling mismatch briefly',
        'Mirror back outlier filtering before plotting',
      ],
      constraints: [
        'Ground your reflection in what the advisor actually shows first.',
        'Avoid jumping to extra steps before confirming the core definition.',
      ],
    },
    accessibleDescription:
      'Ordering prompt cards representing four stages of paraphrasing data-cleaning expectations in a research lab.',
    hints: [
      'Always finish listening to the speaker\'s concrete example before summarizing.',
      'Name the core definition in plain terms before referencing earlier effort.',
      'Close by verifying whether related steps are also expected.',
    ],
  },
  {
    id: 'al-p05',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Library Study Room Booking Policy',
    scenario:
      'A student tells the library desk: "I don\'t mind the two-hour cap during finals, honestly, it makes sense. What bugs me is getting kicked out mid-presentation when nobody else even reserved the next slot and there\'s no grace button."',
    prompt: 'Write a 2–3 sentence paraphrase reflecting both what the student accepts and what frustrates them, ending with an accuracy check.',
    questionType: 'short_written',
    rubricCriteria: [
      'Acknowledges the student accepts the two-hour limit during finals',
      'Captures the frustration of losing the room when no one booked the next slot',
      'Ends with a brief confirmation question checking accuracy',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'University Library · Feedback Desk',
      participants: [
        { name: 'Liam', role: 'Student' },
        { name: 'Noor', role: 'Library Staff' },
      ],
      messages: [
        {
          speaker: 'Liam',
          role: 'sender',
          text: 'The two-hour cap during finals makes sense. What bugs me is getting kicked out mid-presentation when the next slot is empty.',
        },
        {
          speaker: 'Noor',
          role: 'recipient',
          text: 'Summarize both sides of Liam\'s point neutrally before discussing policy options.',
        },
      ],
    },
    accessibleDescription:
      'Library desk exchange where a student supports the finals two-hour cap yet objects to forced room exits when the following slot is unbooked.',
    hints: [
      'Balanced paraphrasing preserves nuances like what someone agrees with versus what bothers them.',
      'Avoid defending library rules inside your paraphrase.',
      'Finish with a short invitation like "Did I get that right?"',
    ],
  },
  {
    id: 'al-p06',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'UX Interview Quote Without Leading',
    scenario:
      'During a budgeting app interview, a participant says, "Every month I set categories carefully, then one unexpected car bill blows up the bar chart, and I just stop opening the app for three weeks."',
    prompt: 'Which paraphrase reflects the participant\'s behavior without twisting it into a product pitch?',
    questionType: 'scenario_mcq',
    options: [
      '"So after a surprise expense throws off the chart, seeing it makes you avoid the app for a few weeks — is that fair to say?"',
      '"So you definitely need an AI auto-balancer feature that hides car bills."',
      '"Sounds like you aren\'t very disciplined about sticking to your budget categories."',
      '"So you wish the bar chart used softer colors when you overspend."',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Participant\'s Described Cycle',
      nodes: [
        { id: 'set', label: 'Sets careful monthly categories', role: 'premise' },
        { id: 'bill', label: 'Unexpected car bill arrives', role: 'factor' },
        { id: 'chart', label: 'Bar chart spikes abruptly', role: 'entity' },
        { id: 'avoid', label: 'Stops opening app for 3 weeks', role: 'outcome' },
      ],
      edges: [
        { from: 'set', to: 'bill', label: 'disrupted by', kind: 'contradicts' },
        { from: 'bill', to: 'chart', label: 'causes', kind: 'implies' },
        { from: 'chart', to: 'avoid', label: 'leads to', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Relationship diagram tracing careful monthly budgeting, an unexpected car bill, a spiked chart, and three weeks of app avoidance.',
    hints: [
      'A neutral UX paraphrase sticks strictly to the participant\'s cause-and-effect chain.',
      'Reject options that invent solutions or judge the user\'s habits.',
      'Check for the word choices that mirror the participant\'s own framing.',
    ],
  },
  {
    id: 'al-p07',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Auto Shop Noise Description',
    scenario:
      'A driver drops off a sedan and says, "It isn\'t squealing all the time — only when I brake downhill right after rain, and it feels slightly spongy before gripping."',
    prompt: 'Which response best mirrors both conditions and the pedal sensation back to the driver?',
    questionType: 'situational_judgment',
    options: [
      '"So the issue shows up specifically when braking downhill after wet weather, with a brief spongy feel before the brakes catch — did I miss anything?"',
      '"Sounds like you just need a standard brake pad swap today."',
      '"Wet brakes always sound weird, so you probably shouldn\'t worry about it."',
      '"Wait, did it squeal while backing out of your driveway yesterday?"',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Service Bay · Intake Symptoms',
      deadlineLabel: 'Road test 2:00 PM',
      tradeOffs: [
        { label: 'Trigger condition', impact: 'Downhill braking after rain', risk: 'high' },
        { label: 'Pedal sensation', impact: 'Slightly spongy before gripping', risk: 'high' },
        { label: 'Frequency', impact: 'Intermittent, not constant', risk: 'medium' },
      ],
    },
    accessibleDescription:
      'Auto shop intake board highlighting intermittent downhill wet-weather braking and a slightly spongy pedal sensation.',
    hints: [
      'Accurate paraphrasing preserves qualifying details like "only when" and "right after rain."',
      'Don\'t dismiss a safety symptom or jump to a repair invoice before testing.',
      'Include the pedal feel so the technician receives the full description.',
    ],
  },
  {
    id: 'al-p08',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cross-Department Design Review Tension',
    scenario:
      'During a tense product review, the legal lead says: "I\'m not trying to kill the referral banner. I just can\'t sign off on copy that says \'guaranteed cash\' without showing eligibility rules next to the headline, because regulators audit claims like that."',
    prompt: 'Select ALL phrases that accurately reflect a non-defensive paraphrase of the legal lead\'s real boundary.',
    questionType: 'multi_select',
    options: [
      '"You\'re open to running the referral banner once eligibility terms sit clearly alongside the claim."',
      '"The core risk is using \'guaranteed cash\' without adjacent eligibility details that satisfy regulator audits."',
      '"So legal is rejecting the entire referral campaign until next quarter."',
      '"Did I capture both your openness to the banner and the exact wording condition accurately?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'review',
      contextLabel: 'Product Launch Review · Legal & Marketing',
      participants: [
        { name: 'Elena', role: 'Legal Lead' },
        { name: 'Tariq', role: 'Product Manager' },
      ],
      messages: [
        {
          speaker: 'Elena',
          role: 'teammate',
          text: 'I\'m not trying to kill the referral banner. I just can\'t sign off on "guaranteed cash" without eligibility rules next to the headline.',
        },
        {
          speaker: 'Tariq',
          role: 'presenter',
          text: 'Paraphrase the boundary clearly before revising the banner copy.',
        },
      ],
    },
    accessibleDescription:
      'Cross-functional review where Legal clarifies she supports the referral banner if eligibility rules appear beside the headline claim.',
    hints: [
      'Separate the speaker\'s intent ("not killing the banner") from the non-negotiable condition.',
      'Exclude statements that exaggerate a wording tweak into a full campaign cancellation.',
      'Three options together form a complete, accurate reflection.',
    ],
  },
  {
    id: 'al-p09',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Untangling Two-Part Stakeholder Feedback',
    scenario:
      'In a quarterly grant call, a funder says: "We love your youth coding attendance numbers, and please keep expanding those weekend workshops — we only need clearer outcome metrics on skill retention before renewing the full budget next year."',
    prompt: 'Order these four elements to deliver the sharpest executive paraphrase before replying with a proposal.',
    questionType: 'ordering',
    orderingItems: [
      'Invite confirmation so the funder can clarify what counts as strong retention evidence',
      'Acknowledge the positive momentum they endorsed: weekend workshops and attendance growth',
      'State the renewal condition precisely: stronger metrics showing skills stick over time',
      'Distinguish clearly that expanding attendance alone will not satisfy next year\'s review',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Grant Renewal Horizon',
      horizonLabel: 'Next 12 Months',
      items: [
        { label: 'Expand weekend workshops', window: 'Q1–Q3', priority: 'medium', startPct: 0, spanPct: 68 },
        { label: 'Collect retention metrics', window: 'Q2–Q4', priority: 'high', startPct: 25, spanPct: 60 },
        { label: 'Full budget renewal review', window: 'Q4', priority: 'critical', startPct: 82, spanPct: 18 },
      ],
    },
    accessibleDescription:
      'Twelve-month grant timeline showing ongoing workshop expansion, retention metric collection, and the Q4 budget renewal review.',
    hints: [
      'Begin by echoing what they explicitly affirmed so they feel heard in full.',
      'Follow with the exact renewal gap, then clarify the distinction between attendance and retention.',
      'End with an invitation for the funder to confirm or refine your takeaway.',
    ],
  },
  {
    id: 'al-p10',
    skillSlug: 'active-listening',
    conceptSlug: 'paraphrasing',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Reframing Personal Attack into Underlying Need',
    scenario:
      'A stressed event co-chair bursts out during rehearsal: "You never listen to anyone on logistics! You keep rearranging the registration table map on your own and then act surprised when check-in lines back up!"',
    prompt:
      'Write a 2–4 sentence non-defensive paraphrase that separates the heated tone from the core operational need, acknowledges the bottleneck impact, and asks to verify what they need going forward.',
    questionType: 'short_written',
    rubricCriteria: [
      'Stays calm and non-defensive without arguing back',
      'Reflects the underlying concern about solo layout changes causing check-in backups',
      'Checks in or invites alignment on updating the map together',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Event Rehearsal · Conflict Breakdown',
      nodes: [
        { id: 'solo', label: 'Last-minute layout edits', role: 'factor' },
        { id: 'line', label: 'Check-in line congestion', role: 'outcome' },
        { id: 'need', label: 'Shared notice before changing map', role: 'claim' },
      ],
      edges: [
        { from: 'solo', to: 'line', label: 'triggers', kind: 'implies' },
        { from: 'line', to: 'need', label: 'points to', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking last-minute layout edits to check-in congestion and an underlying need for shared notice before changes.',
    hints: [
      'Translate absolutes like "never" into the specific incident that triggered frustration.',
      'Acknowledge the real-world consequence (long check-in lines) without getting defensive.',
      'Close by verifying the shared process they want before final changes.',
    ],
  },

  // ================= CLARIFYING QUESTIONS (al-p11 .. al-p20: 3 easy, 4 medium, 3 hard) =================
  {
    id: 'al-p11',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cafeteria Menu Change Request',
    scenario:
      'A student council rep stops you and says, "Students really want healthier lunch options in the south cafeteria." You need specifics before presenting ideas to dining services.',
    prompt: 'Which clarifying question gathers the most actionable starting detail?',
    questionType: 'scenario_mcq',
    options: [
      '"Which meals or ingredients are students asking for most — for example, salads, warm grain bowls, or lower-sugar snacks?"',
      '"Should we remove pizza from Fridays starting next week?"',
      '"Do you think students would pay three dollars more per plate?"',
      '"Healthier food is hard to keep fresh, right?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Student Council · Dining Feedback',
      participants: [
        { name: 'Rico', role: 'Council Rep' },
        { name: 'Meera', role: 'Committee Lead' },
      ],
      messages: [
        {
          speaker: 'Rico',
          role: 'sender',
          text: 'Students really want healthier lunch options in the south cafeteria.',
        },
        {
          speaker: 'Meera',
          role: 'recipient',
          text: 'Clarify what "healthier" specifically looks like to students.',
        },
      ],
    },
    accessibleDescription:
      'Student council exchange where a rep requests healthier south cafeteria lunches without specifying meal types.',
    hints: [
      'Broad adjectives like "healthier" need concrete examples from the speaker.',
      'Avoid leading yes/no questions that introduce cost or menu cuts too early.',
      'Pick the prompt that opens up what students actually picture on their tray.',
    ],
  },
  {
    id: 'al-p12',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Freelance Logo Revision Email',
    scenario:
      'A local bike shop owner emails you: "Thanks for the logo drafts! Option B feels a bit too stiff for our vibe. Could you make it warmer?"',
    prompt: 'Which reply clarifies "warmer" without making assumptions?',
    questionType: 'situational_judgment',
    options: [
      '"Happy to adjust Option B — when you say \'warmer,\' are you picturing friendlier colors, softer curves in the lettering, or something else?"',
      '"Got it, I\'ll swap everything to orange and yellow right away."',
      '"I usually find navy blue looks more trustworthy for bike shops."',
      '"Should I just start over and send three brand-new logos?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'email',
      contextLabel: 'Freelance Design · Revision Thread',
      participants: [
        { name: 'Carlos', role: 'Bike Shop Owner' },
        { name: 'You', role: 'Designer' },
      ],
      messages: [
        {
          speaker: 'Carlos',
          role: 'sender',
          text: 'Option B feels a bit too stiff for our vibe. Could you make it warmer?',
        },
        {
          speaker: 'You',
          role: 'recipient',
          text: 'Ask a focused clarifying question before redesigning.',
        },
      ],
    },
    accessibleDescription:
      'Email thread where a bike shop owner asks to make Option B logo feel warmer instead of stiff.',
    hints: [
      '"Warmer" can describe palette, typography, illustration style, or spacing.',
      'Offering two gentle dimensions plus "something else" keeps the answer open.',
      'Don\'t jump straight to repainting everything orange before asking.',
    ],
  },
  {
    id: 'al-p13',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Tutoring Session Stuck Point',
    scenario:
      'During peer tutoring, a classmate sighs over a statistics worksheet and says, "I just don\'t get probability trees at all."',
    prompt: 'Select ALL open clarifying questions that help locate the exact gap.',
    questionType: 'multi_select',
    options: [
      '"Walk me through how you would start drawing the very first branch."',
      '"Which part feels fuzziest — setting up the labels, multiplying along branches, or adding outcomes?"',
      '"You didn\'t read chapter four before coming, did you?"',
      '"Show me the last example where you felt confident before getting stuck."',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Where Understanding Can Break',
      nodes: [
        { id: 'draw', label: 'Drawing branches', role: 'factor' },
        { id: 'label', label: 'Assigning probabilities', role: 'factor' },
        { id: 'mult', label: 'Multiplying paths', role: 'factor' },
        { id: 'add', label: 'Summing matching outcomes', role: 'outcome' },
      ],
      edges: [
        { from: 'draw', to: 'label', label: 'feeds', kind: 'implies' },
        { from: 'label', to: 'mult', label: 'feeds', kind: 'implies' },
        { from: 'mult', to: 'add', label: 'combines into', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Diagram breaking probability tree work into drawing branches, assigning probabilities, multiplying paths, and summing outcomes.',
    hints: [
      'A blaming question makes learners shut down instead of revealing where they are stuck.',
      'Good clarifying questions isolate the specific step in a multi-step process.',
      'Three options invite the learner to show their thinking neutrally.',
    ],
  },
  {
    id: 'al-p14',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Community Garden Watering Conflict',
    scenario:
      'Two plot neighbors disagree about the drip-irrigation timer. One says, "The beds near the fence are turning yellow because the schedule is wrong."',
    prompt: 'Order these four clarifying steps to gather full context before changing the timer.',
    questionType: 'ordering',
    orderingItems: [
      'Ask what time of day and how long they have noticed the yellowing beds',
      'Check if clogged nozzles, shade changes, or soil compaction could also be involved',
      'Thank them for flagging the issue early before the plants fail',
      'Ask what the other plot holders noticed on the same irrigation line',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Garden Issue · Clarification Flow',
      items: [
        'Compare observations on the same line',
        'Acknowledge early warning',
        'Explore non-timer causes too',
        'Gather timing and duration details',
      ],
      constraints: [
        'Welcome the report before probing details.',
        'Gather direct observations before checking alternative causes or neighboring plots.',
      ],
    },
    accessibleDescription:
      'Ordering cards showing four steps for clarifying yellowing garden beds near a shared drip-irrigation line.',
    hints: [
      'Start warmly so the neighbor feels glad they spoke up.',
      'Anchor on facts (when, how long) before broadening to neighbors and alternate causes.',
      'Exploring alternative explanations comes after understanding what the speaker observed.',
    ],
  },
  {
    id: 'al-p15',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Manager Says "Make the Deck Tighter"',
    scenario:
      'Your team lead reviews your 18-slide client pitch and says, "This has good material, just make the deck tighter before Monday morning."',
    prompt: 'Write 2–3 neutral clarifying questions that turn "tighter" into clear editing criteria (length, priority content, or audience need).',
    questionType: 'short_written',
    rubricCriteria: [
      'Asks about target slide count or presentation time limit',
      'Clarifies which core sections or messages must stay versus move to appendix',
      'Uses open, non-defensive phrasing focused on the audience/goal',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Client Pitch Deck · Current State',
      deadlineLabel: 'Review Monday 9 AM',
      tradeOffs: [
        { label: 'Slide count', impact: 'Currently 18 slides', risk: 'medium' },
        { label: 'Meeting slot', impact: 'Time cap not yet stated', risk: 'high' },
        { label: 'Key decision', impact: 'Core asks buried near slide 14', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Board summarizing an 18-slide pitch deck with an unspecified time cap and core asks near slide 14.',
    hints: [
      'Clarify constraints like how many minutes or slides the client actually has.',
      'Ask what one takeaway must stay front and center and what could move to an appendix.',
      'Keep every question curious and collaborative.',
    ],
  },
  {
    id: 'al-p16',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Non-Leading User Research Follow-Up',
    scenario:
      'A clinic patient testing a check-in tablet says, "I hesitated on the insurance photo step because I wasn\'t sure what would happen next."',
    prompt: 'Which follow-up question explores her hesitation without leading her toward a specific redesign?',
    questionType: 'scenario_mcq',
    options: [
      '"What did you expect to see or happen right after taking the photo?"',
      '"Would adding a big green \'Encrypted & Safe\' badge have solved that immediately?"',
      '"Did the camera button look too small on that screen?"',
      '"Most people skip that step — why didn\'t you just tap Next?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'review',
      contextLabel: 'Clinic Usability Session · Check-In Tablet',
      participants: [
        { name: 'Grace', role: 'Participant' },
        { name: 'Noah', role: 'UX Researcher' },
      ],
      messages: [
        {
          speaker: 'Grace',
          role: 'sender',
          text: 'I hesitated on the insurance photo step because I wasn\'t sure what would happen next.',
        },
        {
          speaker: 'Noah',
          role: 'recipient',
          text: 'Ask an unbiased question to uncover her mental model.',
        },
      ],
    },
    accessibleDescription:
      'UX interview where a participant pauses on the insurance photo step unsure what follows.',
    hints: [
      'Leading questions mention a proposed widget ("green badge", "small button") before the user does.',
      'Ask about expectations rather than defending the existing UI.',
      'Pick the prompt that lets Grace supply the answer in her own words.',
    ],
  },
  {
    id: 'al-p17',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Physical Therapy Pain Check',
    scenario:
      'A patient returning from knee surgery tells their therapist assistant, "The stretching felt weird at home this week."',
    prompt: 'Which clarifying question gives the therapist the safest, clearest picture?',
    questionType: 'situational_judgment',
    options: [
      '"Can you describe what \'weird\' felt like — for example, sharp pain, tightness, or instability — and when during the stretch it showed up?"',
      '"Sounds like normal soreness — you kept doing all three sets every day, right?"',
      '"Did it hurt worse than last Tuesday?"',
      '"You probably skipped the warm-up beforehand, didn\'t you?"',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Physical Therapy · Weekly Check-In',
      participants: [
        { name: 'Ben', role: 'Patient' },
        { name: 'Alicia', role: 'PT Assistant' },
      ],
      messages: [
        {
          speaker: 'Ben',
          role: 'sender',
          text: 'The stretching felt weird at home this week.',
        },
        {
          speaker: 'Alicia',
          role: 'recipient',
          text: 'Clarify both sensation quality and timing safely.',
        },
      ],
    },
    accessibleDescription:
      'Physical therapy check-in where a recovering knee patient describes home stretching as feeling weird.',
    hints: [
      'In safety-sensitive contexts, vague words like "weird" must be unpacked immediately.',
      'Ask about both the quality of the sensation and its exact timing.',
      'Avoid minimizing it as normal soreness or blaming the patient.',
    ],
  },
  {
    id: 'al-p18',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Vague "ASAP" Escalation From Sales',
    scenario:
      'An account executive pings your support engineering channel: "Acme needs the export bug fixed ASAP or they\'re going to freak out."',
    prompt: 'Select ALL clarifying questions that distinguish true business urgency from general stress.',
    questionType: 'multi_select',
    options: [
      '"Which specific export fails, and is there a manual workaround they can use today?"',
      '"What exact milestone or deadline creates the pressure — an executive demo, billing close, or audit?"',
      '"How many users at Acme are currently blocked by this bug?"',
      '"Why didn\'t sales warn us earlier in the quarter before promising features?"',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Support Queue · Competing Priorities',
      deadlineLabel: 'End of sprint Friday',
      members: [
        { name: 'On-Call Eng', role: 'Support Eng', workloadPct: 90, task: 'Payment webhook triage', status: 'overloaded' },
        { name: 'AE Team', role: 'Sales', workloadPct: 75, task: 'Acme Q2 renewal', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Support team board showing an overloaded on-call engineer triaging payment webhooks while Sales escalates an Acme export bug.',
    hints: [
      'Effective triage asks about scope, workaround, and real external deadline.',
      'Blame-oriented questions delay triage and raise defensiveness.',
      'Three options directly clarify impact and urgency.',
    ],
  },
  {
    id: 'al-p19',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Funneling Broad Questions to Root Cause',
    scenario:
      'A podcast co-host says, "Our last three episodes felt off somehow — listeners aren\'t sticking around past minute ten."',
    prompt: 'Order these four clarifying questions using the funnel technique (broad observation down to testable detail).',
    questionType: 'ordering',
    orderingItems: [
      'Compare drop-off timestamps against the exact moment the ad read or topic pivot starts',
      'Ask what stood out most to them when listening back to those three episodes',
      'Check whether the intro length, audio levels, or guest pacing changed recently',
      'Confirm which specific minute or segment felt noticeably different from earlier shows',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Typical Episode · Early Retention Window',
      horizonLabel: 'Minutes 0–15',
      items: [
        { label: 'Cold open & intro', window: '0–2 min', priority: 'medium', startPct: 0, spanPct: 16 },
        { label: 'Main topic setup', window: '2–8 min', priority: 'high', startPct: 16, spanPct: 40 },
        { label: 'Mid-segment drop zone', window: '8–12 min', priority: 'critical', startPct: 56, spanPct: 26 },
      ],
    },
    accessibleDescription:
      'Fifteen-minute episode timeline highlighting the intro, main topic setup, and the 8-to-12 minute retention drop zone.',
    hints: [
      'Funneling moves from open-ended impression → narrowed category → specific timestamp → root comparison.',
      'Start with the co-host\'s own broad observation before introducing specific hypotheses.',
      'End by comparing the exact timestamp against a concrete show event.',
    ],
  },
  {
    id: 'al-p20',
    skillSlug: 'active-listening',
    conceptSlug: 'clarifying-questions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Navigating Hidden Constraints in a Roommate Move',
    scenario:
      'A graduating senior says she wants to "find someone chill to take over the lease by July 1, no drama," yet she rejected the first two applicants who passed income checks.',
    prompt:
      'Write 2–3 respectful clarifying questions that surface her unspoken criteria (lifestyle, schedule, pets, or cleanliness) without sounding accusing.',
    questionType: 'short_written',
    rubricCriteria: [
      'Uses curious, non-judgmental tone without accusing her of being picky',
      'Asks about concrete living preferences or deal-breakers (noise, pets, guests, schedule, chores)',
      'Connects the criteria back to screening better matches before July 1',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Lease Handover · Stated vs. Unspoken Fit',
      nodes: [
        { id: 'stated', label: 'Stated: "Chill, no drama"', role: 'premise' },
        { id: 'pass', label: '2 income-verified applicants rejected', role: 'factor' },
        { id: 'hidden', label: 'Unspoken day-to-day preferences', role: 'claim' },
        { id: 'match', label: 'Smooth handover by July 1', role: 'outcome' },
      ],
      edges: [
        { from: 'stated', to: 'pass', label: 'too broad to filter', kind: 'questions' },
        { from: 'hidden', to: 'match', label: 'guides screening', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking the broad phrase "chill, no drama" to two rejected applicants and unspoken daily living preferences.',
    hints: [
      'Frame your question around helping her avoid wasting time on mismatched tours.',
      'Give concrete everyday anchors (quiet hours, guests, chores, pets) instead of asking "why did you say no?"',
      'Keep the tone warm and collaborative.',
    ],
  },

  // ================= NONVERBAL CUES (al-p21 .. al-p30: 3 easy, 4 medium, 3 hard) =================
  {
    id: 'al-p21',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Checking Your Own Posture in 1:1 Mentoring',
    scenario:
      'A junior club member comes to your table looking nervous to ask about leading a workshop. While she starts speaking, you glance at your phone notifications twice and keep your arms folded across your chest.',
    prompt: 'Which adjustment immediately signals full active listening?',
    questionType: 'scenario_mcq',
    options: [
      'Place the phone face down out of sight, uncross your arms, face her squarely, and maintain relaxed eye contact.',
      'Say "Keep talking, I can multitask" while reading the notification banner.',
      'Stare intensely without blinking to prove you are paying attention.',
      'Keep typing notes on your laptop so you remember every single word.',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Club Mentoring · 1:1 Table Check-In',
      participants: [
        { name: 'Sonia', role: 'Junior Member' },
        { name: 'You', role: 'Club Mentor' },
      ],
      messages: [
        {
          speaker: 'Sonia',
          role: 'sender',
          text: 'I was hoping to ask about co-leading next month\'s workshop... oh, sorry, are you busy right now?',
        },
        {
          speaker: 'You',
          role: 'recipient',
          text: 'Notice how your phone glances and closed posture affected her confidence.',
        },
      ],
    },
    accessibleDescription:
      'Mentoring dialogue where a junior member asks if the mentor is busy after noticing phone glances and closed posture.',
    hints: [
      'Active listening is communicated through attention you show, not just ears hearing.',
      'Relaxed openness beats rigid staring or multitasking.',
      'Remove the visible distraction first.',
    ],
  },
  {
    id: 'al-p22',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Hospitality Front Desk Sigh',
    scenario:
      'A hotel guest arrives late from a delayed flight. She says "Oh, a room near the elevator is fine," yet pauses with a heavy sigh, rubs her forehead, and glances at her sleeping child.',
    prompt: 'Which response acknowledges her nonverbal cue most thoughtfully?',
    questionType: 'situational_judgment',
    options: [
      '"It sounds like it\'s been a long travel day — I do have a quieter room down the hall that takes one extra minute to prep if you\'d prefer."',
      '"Great! Here is your keycard to room 202 right by the elevators."',
      '"Are you upset? You said the elevator room was fine."',
      '"Every flight gets delayed these days, so you\'re lucky we still have rooms."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Hotel Front Desk · Late Check-In',
      participants: [
        { name: 'Traveler', role: 'Guest with Sleeping Child' },
        { name: 'Desk Agent', role: 'Hospitality Staff' },
      ],
      messages: [
        {
          speaker: 'Traveler',
          role: 'sender',
          text: 'Oh, a room near the elevator is fine... (heavy sigh, rubs forehead, glances at sleeping child).',
        },
        {
          speaker: 'Desk Agent',
          role: 'recipient',
          text: 'Respond to both her words and visible fatigue.',
        },
      ],
    },
    accessibleDescription:
      'Late hotel check-in where a tired guest verbally accepts an elevator-side room while sighing and looking at her sleeping child.',
    hints: [
      'When tone and posture contradict polite words, respond gently to the need behind the words.',
      'Avoid accusing the guest of contradicting herself.',
      'Offering a quiet alternative without pressure respects her energy.',
    ],
  },
  {
    id: 'al-p23',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Video Call Attentiveness Cues',
    scenario:
      'You are moderating a remote brainstorming workshop where several quieter teammates are sharing rough ideas for the first time.',
    prompt: 'Select ALL nonverbal behaviors that encourage speakers on a video call.',
    questionType: 'multi_select',
    options: [
      'Closing unrelated browser tabs and looking near the webcam while someone speaks',
      'Using occasional brief nods or a thumbs-up reaction to signal you are tracking their point',
      'Leaving a calm 1–2 second pause after someone finishes before jumping in',
      'Interrupting mid-sentence whenever you already know how you want to finish their thought',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Remote Workshop · Listening Norms',
      deadlineLabel: '45-min brainstorm',
      members: [
        { name: 'Host', role: 'Moderator', workloadPct: 60, task: 'Track ideas & hold space', status: 'on-track' },
        { name: 'Quiet Members', role: 'Contributors', workloadPct: 40, task: 'Share early concepts', status: 'pending' },
      ],
    },
    accessibleDescription:
      'Remote workshop board highlighting moderator habits that support quieter contributors sharing early concepts.',
    hints: [
      'On video calls, tiny delays make pausing even more important so people feel heard.',
      'Visible engagement cues replace the natural energy of a shared room.',
      'Choose the three supportive behaviors and skip interruption.',
    ],
  },
  {
    id: 'al-p24',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Cultural Humility With Eye Contact',
    scenario:
      'During a cross-cultural onboarding call, a newly hired analyst consistently looks slightly downward when speaking with the senior director and pauses longer before answering questions.',
    prompt: 'Order these four responses from first to last so you interpret cues accurately rather than jumping to stereotypes.',
    questionType: 'ordering',
    orderingItems: [
      'Offer a comfortable written or chat follow-up option if extra reflection time helps them contribute',
      'Notice the pattern neutrally without labeling it dishonesty or lack of confidence',
      'Focus listening effort on the clarity and substance of the analyst\'s ideas',
      'Ask privately about communication preferences (pause time, Q&A style) as part of normal onboarding',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Cross-Cultural Cue Interpretation',
      items: [
        'Offer written reflection option',
        'Check communication preferences privately',
        'Listen to substance over stereotypes',
        'Observe pattern neutrally first',
      ],
      constraints: [
        'Avoid assuming Western eye-contact norms apply universally.',
        'Ground follow-up adjustments in what the individual actually prefers.',
      ],
    },
    accessibleDescription:
      'Ordering cards illustrating respectful interpretation of downward gaze and longer pauses in cross-cultural onboarding.',
    hints: [
      'Always suspend judgment first when observing unfamiliar body language.',
      'Listen to the actual message before adapting logistics or asking privately.',
      'End with supportive options tailored to what works best for them.',
    ],
  },
  {
    id: 'al-p25',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Theater Rehearsal Hesitation',
    scenario:
      'Right after the director assigns a risky stunt cue, the lighting tech says "Yep, totally fine" in a clipped voice while double-checking his clipboard three times and stepping away from the group.',
    prompt:
      'Write a 2–3 sentence private check-in that names the observable cue gently (without diagnosing his feelings) and invites an honest safety or readiness update.',
    questionType: 'short_written',
    rubricCriteria: [
      'References concrete observable cue (clipped tone, stepping back, or checking notes)',
      'Avoids accusing or assuming he is afraid/unwilling',
      'Gives safe, low-pressure space to raise concerns about the cue',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'workshop',
      contextLabel: 'Theater Stage · Tech Rehearsal Break',
      participants: [
        { name: 'Benji', role: 'Lighting Tech' },
        { name: 'Renee', role: 'Stage Manager' },
      ],
      messages: [
        {
          speaker: 'Benji',
          role: 'teammate',
          text: 'Yep, totally fine. (Clipped voice, re-checks clipboard three times, steps back from circle.)',
        },
        {
          speaker: 'Renee',
          role: 'mentor',
          text: 'Check in privately with care and zero pressure.',
        },
      ],
    },
    accessibleDescription:
      'Theater rehearsal break showing a lighting tech agreeing briefly while displaying clipped tone and stepping away.',
    hints: [
      'Describe what you actually noticed ("you paused / sounded rushed"), not what you guess he feels.',
      'Safety-related check-ins work best one-on-one rather than in front of the cast.',
      'Offer an easy doorway to adjust timing or ask for support.',
    ],
  },
  {
    id: 'al-p26',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Reading Silence After a Policy Slide',
    scenario:
      'During a nonprofit staff meeting, you announce a new Saturday shift rotation and ask "Any questions?" Nobody speaks for six seconds, two staffers exchange quick glances, and one closes her notebook slowly.',
    prompt: 'Which response handles the silent room most skillfully?',
    questionType: 'scenario_mcq',
    options: [
      '"I\'m noticing quiet and some thoughtful glances — let\'s take two minutes so folks can flag any scheduling bumps, or message me privately afterward."',
      '"Great, silence means everyone is happy with the new Saturday rotation!"',
      '"You have to tell me right now or don\'t complain next month."',
      '"I\'ll move on to the budget slide since nobody raised a hand."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Nonprofit All-Hands · Shift Rotation Slide',
      participants: [
        { name: 'You', role: 'Operations Coordinator' },
        { name: 'Staff Team', role: '6 Attendees' },
      ],
      messages: [
        {
          speaker: 'You',
          role: 'presenter',
          text: 'Here is the new Saturday shift rotation — any questions?',
        },
        {
          speaker: 'Room Observation',
          role: 'audience',
          text: '6 seconds of silence; two teammates exchange glances; one slowly closes her notebook.',
        },
      ],
    },
    accessibleDescription:
      'Staff meeting scene showing six seconds of silence, exchanged glances, and a closed notebook after a Saturday shift announcement.',
    hints: [
      'Silence paired with tense glances rarely signals enthusiastic agreement.',
      'Lowering social risk invites honest concerns either live or privately.',
      'Avoid pressuring individuals harshly in front of the group.',
    ],
  },
  {
    id: 'al-p27',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Dental Reception Vocal Speed Spike',
    scenario:
      'A new patient calls asking about cleaning prices and speaks noticeably faster and louder as soon as you mention "X-rays may be extra," then interrupts twice saying "Yeah, yeah, never mind."',
    prompt: 'Which response addresses the vocal shift calmly and respectfully?',
    questionType: 'situational_judgment',
    options: [
      '"Let me slow down and give you the exact fee range upfront — X-rays are optional until the dentist explains them, and we\'ll confirm cost before anything happens."',
      '"Please stop interrupting so I can read the policy sheet."',
      '"Never mind then, call back when you know your insurance."',
      '"Everything is standard pricing across town, so it shouldn\'t surprise you."',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Phone Call · Tone Shift Trigger',
      nodes: [
        { id: 'trigger', label: 'Mention of extra X-ray fee', role: 'factor' },
        { id: 'cue', label: 'Faster speech & louder tone', role: 'entity' },
        { id: 'likely', label: 'Cost uncertainty or budget stress', role: 'claim' },
        { id: 'calm', label: 'Clear upfront range restores calm', role: 'outcome' },
      ],
      edges: [
        { from: 'trigger', to: 'cue', label: 'precedes', kind: 'implies' },
        { from: 'cue', to: 'likely', label: 'signals possible', kind: 'questions' },
        { from: 'calm', to: 'likely', label: 'eases', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking the extra X-ray fee mention to faster, louder speech and the calming effect of transparent upfront costs.',
    hints: [
      'A sudden jump in speaking speed often flags anxiety or surprise — especially around money.',
      'Slowing your own cadence naturally helps lower tension on a phone call.',
      'Pair empathy with transparent, reassuring facts.',
    ],
  },
  {
    id: 'al-p28',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Distinguishing Signal From Assumption in Feedback',
    scenario:
      'In a quarterly architecture review, a senior engineer sighs softly, leans back, checks her watch once, and says "Looks workable, I guess" after you propose skipping load testing.',
    prompt: 'Select ALL disciplined listening actions that respect the cue without over-interpreting it.',
    questionType: 'multi_select',
    options: [
      'Pausing and saying, "It sounded like you hesitated on skipping load testing — what risks are on your mind?"',
      'Noticing the gap between lukewarm words ("I guess") and a high-stakes launch decision',
      'Declaring publicly in the summary email that she strongly opposes the entire roadmap',
      'Checking afterward whether she has another hard stop or deeper technical concern to discuss',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Architecture Review · Launch Risk Trade-Offs',
      deadlineLabel: 'Beta release Thursday',
      tradeOffs: [
        { label: 'Skip load testing', impact: 'Saves 2 days before beta', risk: 'high' },
        { label: 'Run targeted smoke load', impact: 'Adds 4 hours, catches bottlenecks', risk: 'low' },
        { label: 'Full soak test', impact: 'Delays beta 24 hours', risk: 'medium' },
      ],
    },
    accessibleDescription:
      'Architecture review board comparing skipping load testing (high risk), targeted smoke load (low risk), and full soak test (medium risk).',
    hints: [
      'Treat nonverbal cues as invitations to verify, never as proven verdicts.',
      'Checking her watch could mean a conflict, boredom, OR alarm about timing — ask gently.',
      'Reject writing assumptions into official records.',
    ],
  },
  {
    id: 'al-p29',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Handling Incongruent Written & Live Cues',
    scenario:
      'Over Slack, a teammate writes "Awesome idea!! Love it!" yet on the follow-up huddle she speaks quietly, keeps arms tightly crossed, and offers zero ideas when asked to own one task.',
    prompt: 'Order these four steps to handle the mismatch between enthusiastic text and hesitant live cues respectfully.',
    questionType: 'ordering',
    orderingItems: [
      'Hold space in a private 1:1 chat rather than calling out the mismatch in the group huddle',
      'Co-create a realistic scope or role that matches her actual capacity and comfort',
      'Acknowledge neutrally that enthusiasm in chat looked different from hesitation on the call and ask how she truly feels',
      'Pause before locking her name onto task assignments right after the call',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Incongruent Cue Recovery Steps',
      items: [
        'Invite private 1:1 check-in',
        'Co-design realistic role together',
        'Hold off assigning task immediately',
        'Name observation neutrally & ask',
      ],
      constraints: [
        'Protect psychological safety by avoiding public confrontation.',
        'Check reality before finalizing ownership.',
      ],
    },
    accessibleDescription:
      'Ordering cards outlining four steps to address mismatched enthusiastic Slack text and hesitant live meeting behavior.',
    hints: [
      'Do not lock someone into a commitment before clarifying visible hesitation.',
      'Move the conversation private before describing the mismatch neutrally.',
      'End with shared problem-solving rather than pressure.',
    ],
  },
  {
    id: 'al-p30',
    skillSlug: 'active-listening',
    conceptSlug: 'nonverbal-cues',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Clinic Handoff With Overwhelmed Caregiver',
    scenario:
      'While a nurse explains three post-discharge medications, a family caregiver nods rapidly saying "Okay, okay, got it" — yet keeps staring blankly at the floor, clutching her bag tightly, and cannot remember the morning pill when asked lightly.',
    prompt:
      'Write a 2–3 sentence compassionate response that relieves pressure, adapts your pacing, and verifies understanding safely using a non-shaming check.',
    questionType: 'short_written',
    rubricCriteria: [
      'Acknowledges that discharge instructions are a lot to absorb at once (removes shame)',
      'Slows down or offers a clear written/visual aid or step-by-step pacing',
      'Uses a gentle teach-back check (e.g., walking through the first morning dose together)',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Discharge Window · Cognitive Load',
      horizonLabel: 'First 24 Hours Home',
      items: [
        { label: 'Hospital discharge brief', window: 'Now (high stress)', priority: 'critical', startPct: 0, spanPct: 24 },
        { label: 'Evening dose window', window: '6:00 PM', priority: 'high', startPct: 36, spanPct: 24 },
        { label: 'Next morning doses', window: '8:00 AM', priority: 'high', startPct: 72, spanPct: 28 },
      ],
    },
    accessibleDescription:
      'Discharge timeline showing high stress at handoff followed by evening and next-morning medication windows.',
    hints: [
      'Rapid nodding under stress often reflects exhaustion, not comprehension.',
      'Normalize that three new prescriptions are hard for anyone to remember verbally.',
      'Invite a collaborative walkthrough ("teach-back") so it feels supportive, not like a quiz.',
    ],
  },

  // ================= EMPATHY & VALIDATION (al-p31 .. al-p40: 3 easy, 4 medium, 3 hard) =================
  {
    id: 'al-p31',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'First Failed Coding Interview',
    scenario:
      'A close friend texts you after an internship interview: "I froze on a basic loop question and bombed the whole thing. I feel embarrassed and honestly think I\'m not cut out for CS."',
    prompt: 'Which reply validates your friend\'s feelings most genuinely?',
    questionType: 'scenario_mcq',
    options: [
      '"That sounds really painful — freezing when you know the material is awful, especially after all the prep you put in. I\'m here if you want to vent."',
      '"At least you got an interview! Tons of people don\'t even get that far."',
      '"You just need to grind fifty more practice problems tonight so it doesn\'t happen again."',
      '"Don\'t be silly, loops are super easy, you\'ll be fine next time."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Friend Check-In · Post-Interview',
      participants: [
        { name: 'Kevin', role: 'CS Student' },
        { name: 'You', role: 'Friend' },
      ],
      messages: [
        {
          speaker: 'Kevin',
          role: 'sender',
          text: 'I froze on a basic loop question and bombed it. I feel embarrassed and not cut out for CS.',
        },
        {
          speaker: 'You',
          role: 'recipient',
          text: 'Respond with warmth before offering advice.',
        },
      ],
    },
    accessibleDescription:
      'Text exchange where a student feels embarrassed and discouraged after freezing during an internship coding interview.',
    hints: [
      'Validation acknowledges why the emotion makes sense without jumping to silver linings ("at least...").',
      'Resist giving study prescriptions before the friend feels heard.',
      'Simple presence often helps more than cheerleading.',
    ],
  },
  {
    id: 'al-p32',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Canceled Outdoor Science Fair',
    scenario:
      'Two hours before setup, severe storms force the cancelation of the school science fair. A fifth-grade student whispers, "We worked three weekends on our volcano model and nobody\'s even going to see it."',
    prompt: 'Which response shows genuine empathy without false promises?',
    questionType: 'situational_judgment',
    options: [
      '"You put so much care and weekend time into that volcano — it makes total sense to feel really disappointed right now."',
      '"Cheer up, it\'s just rain — you can stop feeling sad now."',
      '"I promise the principal will definitely reschedule the whole fair next Friday."',
      '"Well, at least you got an A on the worksheet part."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'classroom',
      contextLabel: 'School Science Fair · Storm Cancellation',
      participants: [
        { name: 'Leo', role: '5th-Grade Student' },
        { name: 'Ms. Park', role: 'Teacher' },
      ],
      messages: [
        {
          speaker: 'Leo',
          role: 'sender',
          text: 'We worked three weekends on our volcano model and nobody\'s even going to see it.',
        },
        {
          speaker: 'Ms. Park',
          role: 'mentor',
          text: 'Validate Leo\'s disappointment honestly without inventing promises.',
        },
      ],
    },
    accessibleDescription:
      'Classroom conversation where a student feels crushed that storms canceled the science fair after three weekends of work.',
    hints: [
      'Naming the effort alongside the feeling shows you truly understand why it hurts.',
      'Avoid dismissing sadness or making promises outside your control.',
      'Pick the response that honors the moment honestly.',
    ],
  },
  {
    id: 'al-p33',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Customer Support Delayed Package',
    scenario:
      'A shopper contacts chat support saying: "My daughter\'s birthday gift was promised Friday, it\'s Sunday evening, and I feel terrible showing up empty-handed."',
    prompt: 'Select ALL phrases that express sincere empathy without sounding robotic or defensive.',
    questionType: 'multi_select',
    options: [
      '"I\'m really sorry this missed her birthday — waiting on a gift that matters and coming up empty-handed is genuinely frustrating."',
      '"I understand how disappointing that delay must feel, and I want to help fix this right now."',
      '"Our carrier policy clearly states weather delays are outside our liability."',
      '"Thank you for sharing how important this gift is — let me check the exact scan location immediately."',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Order #4821 · Delivery Gap',
      horizonLabel: 'Friday to Sunday',
      items: [
        { label: 'Promised delivery date', window: 'Friday 6 PM', priority: 'high', startPct: 0, spanPct: 26 },
        { label: 'Carrier delay notice', window: 'Saturday AM', priority: 'medium', startPct: 38, spanPct: 26 },
        { label: 'Customer chat message', window: 'Sunday evening', priority: 'critical', startPct: 74, spanPct: 26 },
      ],
    },
    accessibleDescription:
      'Three-day timeline comparing the promised Friday gift delivery, Saturday delay notice, and Sunday evening support chat.',
    hints: [
      'Policy disclaimers feel cold when someone is hurt over a meaningful milestone.',
      'Good empathy names the human stake (her daughter\'s birthday) before jumping into lookup steps.',
      'Three choices sound warm and helpful.',
    ],
  },
  {
    id: 'al-p34',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Supporting a Burned-Out Volunteer Lead',
    scenario:
      'After running three consecutive food bank drives, a dedicated volunteer says, "I feel guilty even thinking about stepping back next month, like I\'m letting the whole neighborhood down."',
    prompt: 'Order these four responses from first to last to validate her warmly while keeping space for healthy boundaries.',
    questionType: 'ordering',
    orderingItems: [
      'Ask what kind of smaller handoff or break would actually feel restorative next month',
      'Acknowledge how much she cares about the neighborhood and how heavy carrying three drives in a row has been',
      'Validate that feeling torn or guilty is completely natural for someone so committed',
      'Reassure her that taking a pause protects long-term energy rather than letting people down',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Food Bank · Volunteer Load',
      deadlineLabel: 'Next drive in 4 weeks',
      members: [
        { name: 'Rosa', role: 'Lead Coordinator', workloadPct: 98, task: '3 straight drives', status: 'overloaded' },
        { name: 'Backup Crew', role: '5 Volunteers', workloadPct: 45, task: 'Sorting & pickup', status: 'available' },
      ],
    },
    accessibleDescription:
      'Team board showing lead coordinator Rosa overloaded at 98 percent after three drives while five backup volunteers sit at 45 percent.',
    hints: [
      'Start by honoring the care and effort she already invested.',
      'Normalize the emotional conflict (guilt) before gently reframing rest as sustainable.',
      'Close by asking what pace or handoff works best for her.',
    ],
  },
  {
    id: 'al-p35',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Validating Anger Without Agreeing With Blame',
    scenario:
      'A homeowner arrives at a city council office upset about street construction: "This crew ruined my morning commute for three weeks! Whoever planned this roadwork doesn\'t care about residents at all!"',
    prompt:
      'Write a 2–3 sentence empathetic response that validates the disruption and frustration without blaming coworkers or falsely agreeing that staff don\'t care.',
    questionType: 'short_written',
    rubricCriteria: [
      'Acknowledges frustration over three weeks of disrupted commutes',
      'Avoids agreeing with unfair blame ("doesn\'t care") or attacking crews',
      'Invites specifics or offers to share/follow up on the schedule or detour impact',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Civic Complaint · Emotion vs. Claim',
      nodes: [
        { id: 'impact', label: '3 weeks of commute delays', role: 'factor' },
        { id: 'feel', label: 'Valid frustration & fatigue', role: 'claim' },
        { id: 'blame', label: 'Claim: "City doesn\'t care"', role: 'premise' },
        { id: 'goal', label: 'Clear updates & smoother detour', role: 'outcome' },
      ],
      edges: [
        { from: 'impact', to: 'feel', label: 'justifies', kind: 'supports' },
        { from: 'feel', to: 'blame', label: 'spills into', kind: 'implies' },
        { from: 'feel', to: 'goal', label: 'redirects toward', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Diagram separating valid resident frustration over commute delays from the sweeping accusation that city staff do not care.',
    hints: [
      'You can validate someone\'s lived frustration without endorsing harsh generalizations.',
      'Name the three-week commute strain directly.',
      'Bridge toward what information or detour issue would help most right now.',
    ],
  },
  {
    id: 'al-p36',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Peer Design Critique Sting',
    scenario:
      'After an intense studio critique, a teammate says quietly, "I know the reviewers gave useful notes, it just stung hearing my layout called confusing after pulling two late nights."',
    prompt: 'Which response balances empathy with honest perspective?',
    questionType: 'scenario_mcq',
    options: [
      '"That really does sting, especially when you poured two late nights into it — want a break before we sort which notes actually matter?"',
      '"You shouldn\'t take critique personally; designers just have to toughen up."',
      '"The reviewers were totally wrong — your layout was already perfect."',
      '"Let\'s fix every single reviewer comment right now so you forget about it."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'review',
      contextLabel: 'Design Studio · Post-Critique Chat',
      participants: [
        { name: 'Tara', role: 'Designer' },
        { name: 'Jules', role: 'Teammate' },
      ],
      messages: [
        {
          speaker: 'Tara',
          role: 'teammate',
          text: 'The notes were useful, it just stung hearing my layout called confusing after two late nights.',
        },
        {
          speaker: 'Jules',
          role: 'teammate',
          text: 'Support Tara honestly without dismissing her effort or rejecting useful feedback.',
        },
      ],
    },
    accessibleDescription:
      'Studio conversation where a designer acknowledges critique usefulness while admitting it hurt after two late nights.',
    hints: [
      'Notice Tara already knows the feedback is useful — she needs breathing room, not a lecture.',
      'Both dismissing her pain AND pretending the critique was wrong undermine trust.',
      'Offer a pause before jumping back into edits.',
    ],
  },
  {
    id: 'al-p37',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Nurse Comforting a Worried Family Member',
    scenario:
      'Outside the recovery room, a spouse asks repeatedly, "Are you sure his heart rate monitor is supposed to beep like that? I\'m terrified something is being missed."',
    prompt: 'Which response best combines validation with calming clarity?',
    questionType: 'situational_judgment',
    options: [
      '"Waiting out here with alarms beeping is scary — I\'d feel anxious too. That chime tracks a normal reading threshold, and let\'s step in together so I can show you the exact number."',
      '"Oh, machines beep all day long — just ignore it and read a magazine."',
      '"If anything were wrong, you\'d know right away, so stop asking."',
      '"Your worry is causing extra stress right now — please sit quietly."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: 'Hospital Recovery Hall · Family Check-In',
      participants: [
        { name: 'Spouse', role: 'Family Member' },
        { name: 'Nurse', role: 'Care Team' },
      ],
      messages: [
        {
          speaker: 'Spouse',
          role: 'sender',
          text: 'Are you sure the heart rate monitor is supposed to beep like that? I\'m terrified something is missed.',
        },
        {
          speaker: 'Nurse',
          role: 'recipient',
          text: 'Validate fear first, then offer grounded clarity.',
        },
      ],
    },
    accessibleDescription:
      'Hospital recovery dialogue where a frightened spouse worries about a beeping monitor.',
    hints: [
      'In scary moments, normalizing fear immediately lowers adrenaline.',
      'Pair warmth with concrete transparency (showing the reading) rather than telling someone to ignore it.',
      'Never scold someone for asking for reassurance.',
    ],
  },
  {
    id: 'al-p38',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Empathy vs. Toxic Positivity in Layoff News',
    scenario:
      'A former colleague shares that her entire research division was unexpectedly cut: "I loved that team and spent five years building that lab. Everything feels unreal."',
    prompt: 'Select ALL responses that show grounded empathy while avoiding toxic positivity or premature problem-solving.',
    questionType: 'multi_select',
    options: [
      '"Five years of building that team doesn\'t vanish quietly — losing something you loved like that is genuinely heartbreaking."',
      '"There are no words that make a shock like this feel okay. I\'m thinking of you and happy to just listen whenever you want."',
      '"Everything happens for a reason — honestly this will probably be a blessing in disguise!"',
      '"No need to figure out your resume today. Whenever you\'re ready for practical help later, just say the word."',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Grief After Sudden Loss · Helpful vs. Hollow',
      nodes: [
        { id: 'loss', label: '5-year team unexpectedly cut', role: 'factor' },
        { id: 'valid', label: 'Honor shock & significance', role: 'option' },
        { id: 'silver', label: 'Force silver linings', role: 'option' },
        { id: 'trust', label: 'Colleague feels genuinely supported', role: 'outcome' },
      ],
      edges: [
        { from: 'loss', to: 'valid', label: 'calls for', kind: 'supports' },
        { from: 'valid', to: 'trust', label: 'builds', kind: 'implies' },
        { from: 'silver', to: 'trust', label: 'erodes', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Relationship diagram contrasting honoring loss versus forcing silver linings after a sudden team layoff.',
    hints: [
      'Toxic positivity pressures someone to skip grief and feel grateful immediately.',
      'True empathy stays present inside the shock and offers future practical help without rushing.',
      'Three options honor the weight of five years.',
    ],
  },
  {
    id: 'al-p39',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'De-Escalating Two Feuding Club Officers',
    scenario:
      'In a heated mediation, the treasurer yells "She treats my budget spreadsheet like trash!" and the events chair shoots back "He ignores every student safety request just to save twenty bucks!"',
    prompt: 'Order these four mediation steps so both officers feel validated before you negotiate rules.',
    questionType: 'ordering',
    orderingItems: [
      'Ask both officers to identify one shared goal they both want for Saturday\'s event',
      'Reflect the events chair\'s underlying value: protecting student safety during the event',
      'Pause the crosstalk calmly and affirm that both voices will get uninterrupted floor time',
      'Reflect the treasurer\'s underlying value: keeping finances transparent and accountable',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Mediation Table · Shared Goal Under Tension',
      deadlineLabel: 'Event Saturday',
      tradeOffs: [
        { label: 'Treasurer priority', impact: 'Accountable, balanced budget', risk: 'medium' },
        { label: 'Events priority', impact: 'Safe, well-equipped venue', risk: 'high' },
        { label: 'Current dynamic', impact: 'Crosstalk & personal blame', risk: 'high' },
      ],
    },
    accessibleDescription:
      'Mediation board contrasting budget accountability, student safety, and current crosstalk between two club officers.',
    hints: [
      'Set calm ground rules first before reflecting either person\'s side.',
      'Translate each attack into the positive value behind it — validate both sides neutrally.',
      'Only after both feel understood do you pivot toward their shared goal.',
    ],
  },
  {
    id: 'al-p40',
    skillSlug: 'active-listening',
    conceptSlug: 'empathy-validation',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Delivering Bad News With Active Empathy',
    scenario:
      'You must tell a hardworking junior analyst that her proposal was NOT selected for the conference — and she immediately tears up, saying, "I stayed up late all month because I thought this was finally my shot."',
    prompt:
      'Write a 2–4 sentence compassionate response that honors her hurt and effort honestly, avoids empty clichés, and leaves a supportive door open for next steps when she is ready.',
    questionType: 'short_written',
    rubricCriteria: [
      'Validates the hurt and acknowledges her month of late-night effort',
      'Holds the honest decision without false reassurance or clichés ("everything happens for a reason")',
      'Offers to review feedback or plan future opportunities when she feels ready',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'meeting',
      contextLabel: '1:1 Feedback · Conference Decision',
      participants: [
        { name: 'Riya', role: 'Junior Analyst' },
        { name: 'You', role: 'Team Lead' },
      ],
      messages: [
        {
          speaker: 'Riya',
          role: 'sender',
          text: 'I stayed up late all month because I thought this was finally my shot.',
        },
        {
          speaker: 'You',
          role: 'recipient',
          text: 'Hold compassion and honesty together without rushing her feelings.',
        },
      ],
    },
    accessibleDescription:
      'One-on-one feedback conversation where a junior analyst tears up after learning her conference proposal was not selected.',
    hints: [
      'Stay steady and warm — do not backpedal on the honest decision just to stop tears.',
      'Explicitly honor how much work she poured into it.',
      'Offer feedback debriefing only when she is ready, giving her emotional agency.',
    ],
  },

  // ================= FEEDBACK SYNTHESIS (al-p41 .. al-p50: 3 easy, 4 medium, 3 hard) =================
  {
    id: 'al-p41',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Recapping Three Study-Group Agreements',
    scenario:
      'Your calculus study group just finished a brisk 10-minute planning huddle. Before everyone packs up, you want to verify what you all agreed on.',
    prompt: 'Which closing recap best confirms shared understanding and follow-through?',
    questionType: 'scenario_mcq',
    options: [
      '"Quick recap before we head out: we\'ll solve Problems 1–6 individually by Wednesday, compare solutions Thursday at 5 PM in Library 2B, and Priya is bringing practice quizzes — sound right?"',
      '"Cool, let\'s just meet sometime later this week and see how it goes."',
      '"Hope everyone remembered what we said — good luck!"',
      '"I\'ll assume everybody does the whole problem set tonight."',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Study Group · Huddle Decisions',
      deadlineLabel: 'Quiz Friday',
      members: [
        { name: 'All Members', role: 'Group', workloadPct: 60, task: 'Problems 1–6 by Wed', status: 'on-track' },
        { name: 'Priya', role: 'Volunteer', workloadPct: 50, task: 'Bring practice quizzes Thu 5 PM', status: 'on-track' },
      ],
    },
    accessibleDescription:
      'Study group board showing Problems 1–6 due Wednesday and Priya bringing practice quizzes Thursday at 5 PM.',
    hints: [
      'Good synthesis covers WHAT, WHO, WHEN, and WHERE in one concise sentence.',
      'Closing with "sound right?" invites last-second corrections before people leave.',
      'Skip vague recaps like "sometime later this week."',
    ],
  },
  {
    id: 'al-p42',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Capturing a Customer Feature Recap',
    scenario:
      'After a 20-minute onboarding call, a café manager listed three wishes: bigger tablet text, a shift-end tip summary, and removing an unused loyalty tab.',
    prompt: 'Which follow-up email opening shows you actually listened and synthesized their priorities?',
    questionType: 'situational_judgment',
    options: [
      '"Thanks for walking through your morning rush — here are the 3 changes you flagged (larger tablet text, shift-end tip summary, hiding the unused loyalty tab). Please reply if anything looks off or needs a different priority order."',
      '"Thanks for chatting! Our team will build lots of great improvements soon."',
      '"Attached is our 14-page product brochure listing all features we sell."',
      '"Just checking in to make sure you\'re ready to upgrade your plan next week."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'email',
      contextLabel: 'Onboarding Recap · Harbor Café',
      participants: [
        { name: 'You', role: 'Customer Success' },
        { name: 'Gabe', role: 'Café Manager' },
      ],
      messages: [
        {
          speaker: 'Gabe',
          role: 'sender',
          text: 'Need bigger tablet text, a shift-end tip summary, and please hide the unused loyalty tab.',
        },
        {
          speaker: 'You',
          role: 'recipient',
          text: 'Send a concise synthesis that lets Gabe verify accuracy and priority.',
        },
      ],
    },
    accessibleDescription:
      'Onboarding recap email summarizing a café manager\'s three requested usability changes.',
    hints: [
      'Mirroring their exact three items proves active listening better than generic praise.',
      'Invite corrections AND priority ordering in one light line.',
      'Leave sales brochures out of a listening recap.',
    ],
  },
  {
    id: 'al-p43',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Checklist for a Useful Meeting Summary',
    scenario:
      'You are volunteering as note-taker for a neighborhood park cleanup committee meeting with ten attendees.',
    prompt: 'Select ALL elements that belong in an active-listening meeting synthesis note.',
    questionType: 'multi_select',
    options: [
      'Decisions agreed upon, stated neutrally in plain language',
      'Open questions or unresolved disagreements needing follow-up',
      'Specific action items with named owners and target dates',
      'A personal opinion paragraph ranking which attendees gave the smartest ideas',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Committee Recap Components',
      items: [
        'Agreed decisions',
        'Action owners & dates',
        'Open questions',
        'Neutral tone check',
      ],
      constraints: [
        'Include verifiable commitments rather than attendee rankings.',
        'Surface unresolved questions honestly so nothing gets swept aside.',
      ],
    },
    accessibleDescription:
      'Summary cards showing agreed decisions, action owners and dates, open questions, and neutral tone.',
    hints: [
      'A trustworthy summary captures decisions, owners/dates, AND unresolved questions.',
      'Grading or ranking speakers destroys neutrality and psychological safety.',
      'Select the three factual, action-focused items.',
    ],
  },
  {
    id: 'al-p44',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Synthesizing Mixed Beta-Tester Feedback',
    scenario:
      'Forty students tested your flashcard app: 18 praised fast keyboard shortcuts, 11 complained that importing CSV decks fails silently with no error message, and 4 wished for extra pastel themes.',
    prompt: 'Order these four items from first to last to present a balanced, impact-first synthesis to your team.',
    questionType: 'ordering',
    orderingItems: [
      'Highlight smaller preference requests (pastel themes) clearly as lower-priority polish',
      'Open with what worked well so strengths are preserved (18 users loved keyboard shortcuts)',
      'Propose one immediate next step: add clear CSV import error feedback and re-test next week',
      'Spotlight the highest-impact friction pattern (11 users hit silent CSV import failures)',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Beta Feedback · Next Sprint Cycle',
      horizonLabel: 'Next 7 Days',
      items: [
        { label: 'Share beta synthesis', window: 'Day 1', priority: 'high', startPct: 0, spanPct: 22 },
        { label: 'Fix silent CSV import bug', window: 'Days 2–5', priority: 'critical', startPct: 26, spanPct: 48 },
        { label: 'Re-test with affected users', window: 'Day 6–7', priority: 'high', startPct: 78, spanPct: 22 },
      ],
    },
    accessibleDescription:
      'Seven-day sprint timeline covering beta feedback synthesis, fixing silent CSV import failures, and user re-testing.',
    hints: [
      'Start by preserving validated strengths so teammates do not accidentally break what works.',
      'Move to the highest-impact blocker next, then separate minor preference requests.',
      'End with one concrete follow-through action and timeline.',
    ],
  },
  {
    id: 'al-p45',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Closing a Cross-Team Bug Triage Call',
    scenario:
      'During a 30-minute incident debrief: QA confirmed the checkout glitch only hits Safari users, Engineering needs two hours to add a fallback check, and Support wants a short status blurb before noon so anxious shoppers stop double-charging.',
    prompt:
      'Write a 2–4 sentence closing summary capturing the confirmed root scope, both team action items with timing, and an invite for anyone to flag a missed risk.',
    questionType: 'short_written',
    rubricCriteria: [
      'Captures the confirmed Safari-only checkout scope accurately',
      'Names Engineering\'s 2-hour fallback fix and Support\'s pre-noon status blurb',
      'Checks with attendees for any missed detail or risk before ending the call',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Incident Debrief · Action Tracker',
      deadlineLabel: 'Status update before noon',
      members: [
        { name: 'QA', role: 'Verification', workloadPct: 60, task: 'Confirmed Safari-only scope', status: 'on-track' },
        { name: 'Engineering', role: 'Backend', workloadPct: 85, task: 'Add fallback check (2 hrs)', status: 'pending' },
        { name: 'Support', role: 'Customer Comms', workloadPct: 75, task: 'Publish status blurb by noon', status: 'blocked', dependsOn: 'QA confirmation' },
      ],
    },
    accessibleDescription:
      'Incident board showing QA confirmed Safari-only impact, Engineering adding a 2-hour fallback check, and Support drafting a pre-noon status blurb.',
    hints: [
      'Tie every action to a clear team and time window.',
      'Include the confirmed fact (Safari-only) so Support communicates accurately.',
      'Close with a quick check-in ("Did I miss any dependency?").',
    ],
  },
  {
    id: 'al-p46',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Handling Contradictory User Quotes Honestly',
    scenario:
      'In a museum kiosk review, older visitors said "the audio clips are too quiet and short," whereas school tour guides said "loud overlapping audio makes it impossible to lead groups."',
    prompt: 'Which synthesis captures this contradiction most usefully without erasing either group?',
    questionType: 'scenario_mcq',
    options: [
      '"We heard a real trade-off: individual visitors want clearer, fuller audio, while tour guides need less room noise — options like directional speakers or headsets could serve both."',
      '"Average visitor feedback suggests kiosk audio volume is basically fine as-is."',
      '"We should just crank the volume up because older visitors always come first."',
      '"Turn off all audio permanently so tour groups aren\'t bothered."',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Museum Kiosk · Conflicting Audio Needs',
      nodes: [
        { id: 'older', label: 'Solo visitors: clearer, fuller audio', role: 'factor' },
        { id: 'guides', label: 'Tour guides: quieter gallery space', role: 'factor' },
        { id: 'tradeoff', label: 'Design options: headsets / directional audio', role: 'outcome' },
      ],
      edges: [
        { from: 'older', to: 'guides', label: 'conflicts with', kind: 'contradicts' },
        { from: 'older', to: 'tradeoff', label: 'needs solution', kind: 'supports' },
        { from: 'guides', to: 'tradeoff', label: 'constrains', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing conflicting audio needs between solo visitors and tour guides pointing toward directional audio or headsets.',
    hints: [
      'Averaging opposite complaints erases both real problems.',
      'Great synthesis names the tension clearly so the team designs around both needs.',
      'Skip answers that declare one group less important.',
    ],
  },
  {
    id: 'al-p47',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Checking Follow-Through After Listening',
    scenario:
      'Two weeks ago, warehouse staff told supervisors the barcode scanner belt clips kept snapping. Nothing changed yet, and staff stopped bringing up ideas during morning standups.',
    prompt: 'Which supervisor follow-through step rebuilds trust fastest?',
    questionType: 'situational_judgment',
    options: [
      '"Closing the loop on the belt clips you flagged: heavy-duty replacements are ordered and arrive Thursday — here\'s the PO date, and thank you for calling that out."',
      '"We\'re always listening, keep sharing ideas!" (with no update on the clips)',
      '"Why did everyone get so quiet at standup lately?"',
      '"We\'ll put all suggestions into a quarterly folder for leadership to read someday."',
    ],
    visualizationType: 'conversation',
    visualizationData: {
      setting: 'workshop',
      contextLabel: 'Warehouse Standup · Follow-Through Gap',
      participants: [
        { name: 'Supervisor', role: 'Shift Lead' },
        { name: 'Crew', role: 'Warehouse Staff' },
      ],
      messages: [
        {
          speaker: 'Two Weeks Ago',
          role: 'teammate',
          text: 'Crew reported barcode scanner belt clips kept snapping mid-shift.',
        },
        {
          speaker: 'Today',
          role: 'mentor',
          text: 'Visible silence during standups — close the loop concretely.',
        },
      ],
    },
    accessibleDescription:
      'Warehouse standup context showing two weeks of silence after staff reported snapping scanner clips.',
    hints: [
      'Listening without visible follow-through teaches people that speaking up changes nothing.',
      'Name the exact issue raised and share a concrete date/status.',
      'Specific accountability beats vague encouragement.',
    ],
  },
  {
    id: 'al-p48',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Reconciling Unresolved Dissent in Final Notes',
    scenario:
      'Four of five product council members support shipping an auto-renewal toggle on Monday, while the privacy lead strongly objects that the consent text is not ready and refuses to sign off yet.',
    prompt: 'Select ALL practices required for an honest, high-trust decision synthesis.',
    questionType: 'multi_select',
    options: [
      'Record the 4–1 split and explicitly document the privacy lead\'s consent-text objection',
      'State clearly what condition must be checked before Monday\'s release decision is finalized',
      'Write "The council unanimously approved Monday\'s launch" to keep morale positive',
      'Assign an owner and deadline to draft and review revised consent wording',
    ],
    visualizationType: 'team-board',
    visualizationData: {
      title: 'Product Council · Launch Readiness',
      deadlineLabel: 'Target launch Monday',
      members: [
        { name: '4 Council Members', role: 'Product / Eng / Growth', workloadPct: 70, task: 'Approve Monday launch', status: 'on-track' },
        { name: 'Privacy Lead', role: 'Compliance', workloadPct: 80, task: 'Blocked on consent text', status: 'blocked' },
      ],
    },
    accessibleDescription:
      'Council board showing four members approving Monday launch while the privacy lead is blocked on consent text.',
    hints: [
      'Erasing dissent in meeting notes destroys trust and creates compliance blind spots.',
      'Document minority objections cleanly alongside the concrete resolution path.',
      'Three options maintain transparency and accountability.',
    ],
  },
  {
    id: 'al-p49',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Structuring an Executive Town-Hall Listening Brief',
    scenario:
      'You facilitated three listening circles with 45 clinic nurses covering burnout, shift handoffs, and supply shortages. Now you must brief the hospital director in 5 minutes.',
    prompt: 'Order these four brief sections from first to last for maximum clarity and credibility.',
    questionType: 'ordering',
    orderingItems: [
      'Recommend two near-term pilot actions with owners and a 30-day report-back date',
      'State the top 3 recurring themes across all circles, anchored with frequency and concrete examples',
      'Clarify sample context upfront (3 circles, 45 nurses, dates) plus confidentiality promise',
      'Flag one unresolved trade-off requiring executive budget authority to unblock',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Executive Brief · 5-Minute Structure',
      horizonLabel: '0–5 Minutes',
      items: [
        { label: 'Context & themes', window: 'Min 0–2', priority: 'high', startPct: 0, spanPct: 40 },
        { label: 'Key trade-off / escalation', window: 'Min 2–3.5', priority: 'critical', startPct: 42, spanPct: 28 },
        { label: 'Pilots & 30-day loop', window: 'Min 3.5–5', priority: 'high', startPct: 72, spanPct: 28 },
      ],
    },
    accessibleDescription:
      'Five-minute executive briefing timeline covering context and themes, key trade-off escalation, and 30-day pilot actions.',
    hints: [
      'Anchor credibility first (who spoke, how many, confidentiality).',
      'Summarize recurring themes before escalating the trade-off only leadership can fund.',
      'Close with pilots and a promised report-back date so nurses see follow-through.',
    ],
  },
  {
    id: 'al-p50',
    skillSlug: 'active-listening',
    conceptSlug: 'feedback-synthesis',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    scenarioTitle: 'Closing the Loop on Feedback You Cannot Act On',
    scenario:
      'Neighborhood parents asked your city library to stay open until 11 PM on weeknights. After checking with facilities, staffing budgets cap closing at 8 PM this year — though you can expand Saturday hours by two hours and launch a quiet homework drop-in corner.',
    prompt:
      'Write a 2–4 sentence transparent follow-through note that confirms you heard their 11 PM request, explains the staffing constraint honestly without excuses, shares what IS possible instead, and invites input on the alternative.',
    questionType: 'short_written',
    rubricCriteria: [
      'Acknowledges the parents\' request for 11 PM weeknight hours directly',
      'Explains the staffing/budget constraint transparently and respectfully',
      'Offers the concrete alternative (extra Saturday hours / homework corner) and invites feedback',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Library Hours Request · Constraint & Alternative',
      nodes: [
        { id: 'ask', label: 'Parent request: 11 PM weeknights', role: 'premise' },
        { id: 'cap', label: 'Constraint: Staffing budget caps at 8 PM', role: 'factor' },
        { id: 'alt', label: 'Alternative: +2 hrs Sat & homework corner', role: 'option' },
        { id: 'trust', label: 'Maintains community trust', role: 'outcome' },
      ],
      edges: [
        { from: 'cap', to: 'ask', label: 'limits', kind: 'blocks' },
        { from: 'alt', to: 'trust', label: 'shows honest effort', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Relationship diagram linking the 11 PM request, 8 PM staffing cap, and alternative Saturday hours plus homework corner.',
    hints: [
      'Being honest when the answer is "no" preserves more trust than vague stalling.',
      'Pair the real constraint with what you CAN deliver right now.',
      'Invite parents to shape the alternative (for example, which Saturday hours matter most).',
    ],
  },
];
