import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Communication practice questions (comm-p01 .. comm-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const COMMUNICATION_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= CLARITY (p01 .. p05) =================
  'comm-p01': {
    questionId: 'comm-p01',
    questionType: 'scenario_mcq',
    correctOption: '"Return soldering irons to Rack B, coil charging cables into Bin 2, and switch off the power strip before locking up."',
    explanation: 'Concrete actions paired with exact storage locations eliminate guesswork and let any member verify cleanup quickly.',
    reasoningSteps: [
      'Spot why the original sign failed: "properly" is subjective and leaves tool destinations unstated.',
      'Compare options for observable, checkable instructions vs. scolding or reminders.',
      'Select the version naming exact actions and storage spots (Rack B, Bin 2, power strip).',
    ],
    partialOptions: {
      '"Remember the lab expectations we covered during orientation week."': 'Polite, yet relies on memory instead of putting concrete steps where the task happens.',
    },
  },
  'comm-p02': {
    questionId: 'comm-p02',
    questionType: 'ordering',
    correctOption: 'Welcome/context → Starter task & due day → Exhibitor checklist link → Point of contact',
    correctOrder: [
      'Welcome them and briefly state what the team is preparing for',
      'Assign one small, specific starter task with its due day',
      'Link directly to the shared exhibitor checklist document',
      'Name one point of contact to ping if anything feels confusing',
    ],
    explanation: 'New volunteers act fastest when oriented with context first, then given one concrete starter task, the link needed to complete it, and a friendly person to ask when stuck.',
    reasoningSteps: [
      'Open with warmth and context so the newcomer understands the team goal.',
      'State one clear starter task with a deadline so they know what to do first.',
      'Provide the exact reference link immediately after the task it supports.',
      'Close with a named contact to lower friction if questions arise.',
    ],
  },
  'comm-p03': {
    questionId: 'comm-p03',
    questionType: 'multi_select',
    correctOption: 'Replace "ballpark Friday", "touch base offline", and "hit a home run" with literal, time-zoned wording',
    correctOptions: [
      'Replace "ballpark Friday" with "estimate by Friday, May 16 (17:00 UTC)"',
      'Replace "let\'s touch base offline" with "let\'s discuss this in a short message thread after the meeting"',
      'Replace "hit a home run on the demo" with "the demo met all three client goals"',
    ],
    explanation: 'Replacing sports metaphors and vague idioms with literal wording plus explicit UTC times prevents misunderstandings across global teams. Sarcasm translates poorly in written updates.',
    reasoningSteps: [
      'Identify phrases that depend on regional idioms or missing time zones.',
      'Verify each proposed replacement preserves meaning in plain, literal language.',
      'Exclude adding sarcasm because tone cues are easily misread internationally.',
    ],
  },
  'comm-p04': {
    questionId: 'comm-p04',
    questionType: 'short_written',
    correctOption: 'Plain-language note explaining that clicking rapidly paused requests briefly to keep the site reliable for all customers, and advising owners to wait a moment and refresh once.',
    explanation: 'Non-technical audiences need cause, reassuring purpose, and one simple next action — without HTTP error jargon.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Explains rapid requests plainly',
        keywords: ['too many', 'fast', 'quick', 'rapid', 'clicks', 'refresh', 'requests', 'same time', 'once', 'rush'],
        weight: 35,
      },
      {
        label: 'Explains protection/reliability purpose',
        keywords: ['protect', 'safe', 'pause', 'online', 'crash', 'slow', 'smooth', 'overload', 'everyone', 'customers', 'running', 'steady'],
        weight: 35,
      },
      {
        label: 'Gives simple next step',
        keywords: ['wait', 'moment', 'second', 'minute', 'try again', 'refresh once', 'pause', 'normal', 'calm'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Translate "HTTP 429" into what the user actually did (many quick clicks/refreshes).',
      'Reassure owners that the brief pause protects booking stability for real customers.',
      'End with one calm action (wait a few seconds and refresh once).',
    ],
    uncertaintyNote: 'Automated rubric grading checks for plain cause, reliability rationale, and next step. Everyday analogies vary widely, so treat this feedback as coaching guidance rather than a final score.',
  },
  'comm-p05': {
    questionId: 'comm-p05',
    questionType: 'situational_judgment',
    correctOption: '"I\'ll tackle the failing invoice exports first (unblocks billing today), fix the help-page typo next, and share review mockups tomorrow at 10 AM — let me know by 4:30 PM if any risk overrides that order."',
    explanation: 'Proposing an impact-based order with clear timestamps and a short override window turns three vague "ASAP" requests into an aligned plan without overpromising.',
    reasoningSteps: [
      'Evaluate real user/business impact: failing billing exports block revenue today, whereas mockups serve a Friday review.',
      'Avoid vague promises ("everything ASAP") or dumping the decision entirely back on stakeholders.',
      'State the proposed sequence, exact ETA, and a brief window for stakeholders to correct any hidden risk.',
    ],
    partialOptions: {
      '"Please decide amongst yourselves which task is actually urgent and let me know."': 'Surfaces the conflict honestly, yet misses the chance to propose a helpful default order based on impact.',
    },
  },

  // ================= ACTIVE LISTENING (p06 .. p10) =================
  'comm-p06': {
    questionId: 'comm-p06',
    questionType: 'situational_judgment',
    correctOption: '"We\'re moving pretty fast — Priya, it sounded like you were about to raise a point earlier. Want to walk through it together or check it after this problem?"',
    explanation: 'Gently noting the cue and giving Priya a choice of how to re-enter respects her comfort while keeping her voice included.',
    reasoningSteps: [
      'Notice both verbal ("never mind") and nonverbal (closing notebook) signals of hesitation.',
      'Avoid putting her on the spot harshly or dismissing her cue to move faster.',
      'Offer a calm, low-pressure invitation with two comfortable ways to share.',
    ],
  },
  'comm-p07': {
    questionId: 'comm-p07',
    questionType: 'scenario_mcq',
    correctOption: '"I\'m sorry you saw a duplicate charge for lunch — can you share the order time or receipt number so I can check both charges right away?"',
    explanation: 'Mirroring the real issue (duplicate charge, not app login) shows you actually heard the user and gets the exact detail needed to resolve it.',
    reasoningSteps: [
      'Filter past the broad frustration ("app is broken") to the concrete issue (two lunch charges).',
      'Acknowledge the frustration briefly without brushing it off.',
      'Ask for the minimum actionable detail to investigate immediately.',
    ],
  },
  'comm-p08': {
    questionId: 'comm-p08',
    questionType: 'multi_select',
    correctOption: 'Ask open-ended prompts grounded in her words and competing week-one factors',
    correctOptions: [
      '"You mentioned the reminders felt overwhelming — can you walk me through the last one you ignored?"',
      '"What else was competing for your attention during that first week?"',
    ],
    explanation: 'Neutral follow-ups build directly on what the participant actually said and explore context without planting a preferred feature or diagnosis.',
    reasoningSteps: [
      'Reject leading prompts that suggest a solution ("dark-mode theme") or presuppose the cause ("calendar view").',
      'Keep prompts anchored in Maya\'s exact statement about reminders and her broader week-one context.',
    ],
  },
  'comm-p09': {
    questionId: 'comm-p09',
    questionType: 'ordering',
    correctOption: 'Pause → Acknowledge frustration → Paraphrase objection → Ask open question',
    correctOrder: [
      'Pause and let them finish sharing without interrupting',
      'Acknowledge the frustration of putting in hard effort',
      'Paraphrase the client\'s specific objection to confirm accuracy',
      'Ask an open question about what part they want to explore or change first',
    ],
    explanation: 'Effective reflective listening gives space first, validates emotion before debating facts, checks accuracy through paraphrasing, and only then opens next steps.',
    reasoningSteps: [
      'Begin by letting the speaker finish fully without jumping in.',
      'Validate the emotional weight so they know they were heard.',
      'Confirm factual accuracy by paraphrasing the client\'s objection.',
      'End with an open question that restores agency as they plan next steps.',
    ],
  },
  'comm-p10': {
    questionId: 'comm-p10',
    questionType: 'situational_judgment',
    correctOption: '"I\'m noticing we\'re zooming in on details we previously signed off on — is there a bigger concern about how ready the page feels for Thursday\'s launch?"',
    explanation: 'When feedback circles back to previously approved micro-details right before launch, calmly naming the pattern invites the underlying hesitation into the open.',
    reasoningSteps: [
      'Recognize the mismatch: a senior reviewer revisiting already-approved pixels signals possible launch anxiety.',
      'Avoid shutting down feedback defensively or blindly tweaking minor spacing without context.',
      'Check neutrally for the larger concern so the real risk can be addressed directly.',
    ],
  },

  // ================= TONE (p11 .. p15) =================
  'comm-p11': {
    questionId: 'comm-p11',
    questionType: 'scenario_mcq',
    correctOption: '"Hey, final checks are waiting on PR #42. Could you share an ETA or let me know if anything is blocking you?"',
    explanation: 'Framing the note around the shared dependency and asking for an ETA or blocker keeps urgency crisp without personal blame.',
    reasoningSteps: [
      'Remove accusatory wording ("holding everyone up") and harsh punctuation ("??").',
      'Keep the real timeline dependency visible rather than hiding urgency ("no rush").',
      'Ask a direct, supportive question that invites an ETA or blocker.',
    ],
  },
  'comm-p12': {
    questionId: 'comm-p12',
    questionType: 'multi_select',
    correctOption: 'Include specific appreciation and a pressure-free invitation to future showcases',
    correctOptions: [
      '"Thank you for sharing concrete before-and-after case study tips — three students already revised their intros tonight."',
      '"We\'d love to keep you posted on the spring showcase if you\'re interested — no obligation at all."',
    ],
    explanation: 'Warm volunteer thank-you notes highlight specific impact and leave the door open politely without piling on critiques or extra favors.',
    reasoningSteps: [
      'Look for concrete evidence that the speaker\'s time made a difference.',
      'Keep follow-up invitations warm and completely optional.',
      'Exclude lukewarm wording ("I guess") and unsolicited demands for more time.',
    ],
  },
  'comm-p13': {
    questionId: 'comm-p13',
    questionType: 'situational_judgment',
    correctOption: '"Adding ticket payments would be a great next phase! For this week\'s launch, keeping scope on the event calendar keeps us on schedule. I\'d be glad to estimate the payment add-on for Phase 2 once we review launch feedback."',
    explanation: 'A "yes, later" boundary protects this week\'s deadline and budget while showing enthusiasm for the client\'s idea.',
    reasoningSteps: [
      'Acknowledge the value of the requested feature before declining it for this launch.',
      'Tie the boundary to protecting Thursday\'s promised schedule rather than frustration.',
      'Offer a clear, professional path forward (Phase 2 estimate).',
    ],
  },
  'comm-p14': {
    questionId: 'comm-p14',
    questionType: 'short_written',
    correctOption: 'Brief, accountable apology owning the time-zone mix-up, respecting the mentor\'s time, and offering two explicit reschedule windows with time zones.',
    explanation: 'Strong apologies are direct, excuse-free, empathetic to the other person\'s lost time, and make rebooking effortless.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Direct ownership and apology',
        keywords: ['sorry', 'apologize', 'my mistake', 'mixed up', 'time zone', 'misread', 'missed', 'fault', 'ownership'],
        weight: 35,
      },
      {
        label: 'Respects mentor\'s time',
        keywords: ['time', 'waiting', 'inconvenience', 'busy', 'appreciate', 'patience', 'schedule', 'thank you', 'thanks'],
        weight: 30,
      },
      {
        label: 'Concrete reschedule options with time zone',
        keywords: ['pst', 'est', 'utc', 'tuesday', 'wednesday', 'thursday', 'friday', 'monday', 'am', 'pm', 'reschedule', 'rebook', 'available', 'slot'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Start with a plain apology and own the time-zone error without long excuses.',
      'Acknowledge that you respect their busy schedule and thank them for waiting.',
      'Offer concrete replacement times with explicit time zones so replying takes seconds.',
    ],
    uncertaintyNote: 'Automated rubric checks cover ownership, respect, and explicit reschedule details. Multiple polite email phrasings are valid; treat scores as formative feedback.',
  },
  'comm-p15': {
    questionId: 'comm-p15',
    questionType: 'scenario_mcq',
    correctOption: 'Label comment severity clearly (e.g., "Blocking:" vs. "Optional idea:") paired with a brief, respectful "why" explaining reader or user impact.',
    explanation: 'Explicit severity tags satisfy direct communicators seeking clarity, while short impact rationales supply the warmth and context indirect communicators value.',
    reasoningSteps: [
      'Recognize both risks: soft hints obscure mandatory fixes, while blunt notes sting newer teammates.',
      'Avoid forcing only one cultural extreme or abandoning written reviews.',
      'Pair clear priority labels with respectful rationale so everyone reads intent accurately.',
    ],
  },

  // ================= PRESENTATION (p16 .. p20) =================
  'comm-p16': {
    questionId: 'comm-p16',
    questionType: 'ordering',
    correctOption: 'Hook/problem → Live walkthrough → Measured results → Clear ask',
    correctOrder: [
      'Hook the audience with a real commuter problem they recognize',
      'Show a quick live walkthrough of how the alert solves the problem',
      'Share measured pilot results showing how much time riders saved',
      'State the clear next step or ask for judges and pilot partners',
    ],
    explanation: 'High-impact short pitches establish why the problem matters, show the working solution, back it with evidence, and finish with a crisp ask.',
    reasoningSteps: [
      'Open with a relatable problem so judges immediately care.',
      'Follow with the live solution walkthrough while attention peaks.',
      'Anchor claims with measured evidence from riders.',
      'Close decisively with a concrete next step.',
    ],
  },
  'comm-p17': {
    questionId: 'comm-p17',
    questionType: 'scenario_mcq',
    correctOption: '"We haven\'t load-tested at 50,000 yet — we validated up to 300 users cleanly, and our next milestone is running a stress test with caching before campus-wide rollout."',
    explanation: 'Stating your real test boundary honestly alongside a concrete verification plan builds far more credibility than bluffing.',
    reasoningSteps: [
      'Never claim unverified scale — technical judges detect overclaiming quickly.',
      'Separate verified facts (300 users tested) from future plans (load test + caching).',
      'Keep tone composed, constructive, and forward-looking.',
    ],
  },
  'comm-p18': {
    questionId: 'comm-p18',
    questionType: 'multi_select',
    correctOption: 'Use concise headline bullets, move dense tables to appendix, and highlight key chart points',
    correctOptions: [
      'Replace each dense paragraph with a single headline takeaway and up to 3 short bullets',
      'Move supporting methodology tables into an appendix slide for Q&A',
      'Highlight the one number or bar you want the audience to notice on each chart',
    ],
    explanation: 'Minimal text, visual callouts, and appendix depth keep listeners focused on your spoken argument without sacrificing rigor during Q&A.',
    reasoningSteps: [
      'Keep slides scannable in under 5 seconds so audiences listen instead of reading.',
      'Preserve detailed evidence in an appendix rather than deleting it.',
      'Reject shrinking fonts because smaller text lowers comprehension further.',
    ],
  },
  'comm-p19': {
    questionId: 'comm-p19',
    questionType: 'short_written',
    correctOption: 'Concise bridge recapping that students struggle to find open study rooms, introducing Omar, and setting up the live room-finder map demo.',
    explanation: 'Strong speaker handoffs weave the narrative together instead of abruptly resetting attention.',
    minWords: 10,
    rubricCriteria: [
      {
        label: 'Connects back to survey finding/problem',
        keywords: ['survey', 'finding', 'study room', 'open', 'room', 'struggle', 'students', 'hard', 'problem', 'need', 'find'],
        weight: 35,
      },
      {
        label: 'Introduces Omar clearly',
        keywords: ['omar', 'teammate', 'partner', 'hand', 'pass', 'turn', 'next', 'over to'],
        weight: 30,
      },
      {
        label: 'Previews the live demo/map',
        keywords: ['demo', 'live', 'map', 'room-finder', 'finder', 'show', 'walk', 'solution', 'built', 'app', 'tool'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Echo the user pain point proved by the survey in a few words.',
      'Pass the stage explicitly to Omar by name.',
      'Tell the audience what Omar is about to demonstrate on screen.',
    ],
    uncertaintyNote: 'Automated rubric checks verify the problem recap, speaker handoff, and demo preview. Natural spoken transitions can vary widely in phrasing.',
  },
  'comm-p20': {
    questionId: 'comm-p20',
    questionType: 'situational_judgment',
    correctOption: 'Keep the problem, core result, and one memorable example; jump past background history and offer full slides via a QR link afterward.',
    explanation: 'Cutting secondary context while keeping core takeaways and speaking calmly delivers far more value than rushing every slide.',
    reasoningSteps: [
      'Protect intelligibility — speed-talking causes listeners to retain almost nothing.',
      'Prioritize stakes, headline result, and one memorable story over chronological history.',
      'Make deeper material available asynchronously via QR or slide link.',
    ],
  },

  // ================= WRITTEN UPDATES (p21 .. p25) =================
  'comm-p21': {
    questionId: 'comm-p21',
    questionType: 'scenario_mcq',
    correctOption: '"Yesterday: finished search filter UI. Today: connecting API. Blocker: waiting on staging API key from Priya by noon."',
    explanation: 'Structured Yesterday / Today / Blocker lines let teammates verify progress and act on blockers in seconds.',
    reasoningSteps: [
      'Check whether a busy mentor can instantly identify progress, next action, and blocker.',
      'Notice naming both the missing artifact (staging API key), owner (Priya), and deadline (noon).',
      'Eliminate vague updates, narrative rambling, and single-word posts with no context.',
    ],
  },
  'comm-p22': {
    questionId: 'comm-p22',
    questionType: 'ordering',
    correctOption: 'Status headline → Metrics snapshot → Top risks/owners → Decisions requested',
    correctOrder: [
      'Bottom-line status headline (On Track / At Risk / Delayed)',
      'Detailed metrics and milestone progress snapshot',
      'Top risks or blockers with current mitigation owners',
      'Specific decisions or approvals requested from the director',
    ],
    explanation: 'Busy executives scan health first, skim supporting metrics, inspect exceptions/risks, and close on the exact action needed from them.',
    reasoningSteps: [
      'Open with overall health so readers instantly know whether to worry.',
      'Back the headline with compact milestone/metric context.',
      'Surface risks with named owners to show active management.',
      'End with clear decisions or approvals requested.',
    ],
  },
  'comm-p23': {
    questionId: 'comm-p23',
    questionType: 'short_written',
    correctOption: 'Clear announcement stating ticket registration moves to Thursday at 5 PM due to a quick payment-form fix, apologizing briefly, and promising a reminder ping.',
    explanation: 'Member-facing delay notes should lead with the revised date, explain the reason plainly without technical jargon, and tell people how they will be reminded.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'States revised date and time clearly',
        keywords: ['thursday', '5 pm', '5:00', 'thu', 'moved', 'shift', 'new', 'open'],
        weight: 40,
      },
      {
        label: 'Plain reason & brief apology',
        keywords: ['payment', 'bug', 'fix', 'issue', 'checkout', 'smooth', 'test', 'sorry', 'apolog'],
        weight: 30,
      },
      {
        label: 'States reminder or follow-up channel',
        keywords: ['remind', 'email', 'chat', 'message', 'notify', 'update', 'ping', 'post', 'announce', 'alert', 'link'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Lead with the new opening time (Thursday at 5 PM) so readers never miss it.',
      'State briefly why it shifted in reassuring, non-technical terms.',
      'Tell members how you will notify them when tickets go live.',
    ],
    uncertaintyNote: 'Automated rubric feedback checks for the revised time, plain reason, and reminder plan. Tone and formatting naturally vary across club styles.',
  },
  'comm-p24': {
    questionId: 'comm-p24',
    questionType: 'multi_select',
    correctOption: 'Reproduction steps, expected vs. actual behavior, and device/OS/app version',
    correctOptions: [
      'Exact numbered steps to reproduce the crash',
      'Expected behavior vs. actual crash observed',
      'Device, OS, and app version used during testing',
    ],
    explanation: 'Reproducible bug tickets combine exact steps, expected vs. actual outcomes, and environment details while avoiding guesswork or blame.',
    reasoningSteps: [
      'Ask what an engineer actually needs to reproduce and isolate the crash quickly.',
      'Select factual details (steps, expected/actual, environment version).',
      'Exclude speculating about who caused the regression.',
    ],
  },
  'comm-p25': {
    questionId: 'comm-p25',
    questionType: 'situational_judgment',
    correctOption: '"Status: Investigating. Checkout submissions have been failing since 14:10 UTC (browse/search still work). Root cause is not yet confirmed. Engineers are checking recent deploys and gateway logs. Next update at 14:45 UTC."',
    explanation: 'Calm, structured incident updates communicate verified scope, acknowledge unknowns honestly, note active investigation, and lock in the next update timestamp.',
    reasoningSteps: [
      'Share facts early rather than staying silent or speculating on root cause.',
      'Clarify blast radius (checkout down vs. browse/search unaffected).',
      'Commit to a concrete next-update time (14:45 UTC) to manage stakeholder anxiety.',
    ],
  },

  // ================= FEEDBACK (p26 .. p30) =================
  'comm-p26': {
    questionId: 'comm-p26',
    questionType: 'scenario_mcq',
    correctOption: '"This date format appears in three places. Extracting a shared helper could make future format tweaks easier — thoughts?"',
    explanation: 'Describing the observation neutrally, explaining maintenance impact, and asking for the author\'s thoughts keeps reviews constructive.',
    reasoningSteps: [
      'Target the code artifact rather than labeling the author ("sloppy").',
      'Explain why extracting a helper helps the team later.',
      'Avoid staying silent on real maintenance friction or taking over their PR unilaterally.',
    ],
  },
  'comm-p27': {
    questionId: 'comm-p27',
    questionType: 'situational_judgment',
    correctOption: '"Thanks for being direct. Would adding specific milestone dates and measurable success targets help, or is there another area that felt unclear?"',
    explanation: 'Thanking the reviewer and offering concrete hypotheses turns vague criticism into actionable revision criteria.',
    reasoningSteps: [
      'Set aside defensiveness about hours spent drafting the slides.',
      'Avoid overreacting by scrapping everything blindly.',
      'Ask a targeted follow-up offering 1–2 concrete upgrades to diagnose what is missing.',
    ],
  },
  'comm-p28': {
    questionId: 'comm-p28',
    questionType: 'ordering',
    correctOption: 'Situation → Behavior → Impact → Collaborative next step',
    correctOrder: [
      '"During yesterday\'s client workshop Q&A,"',
      '"you jumped in before Nina and Theo finished answering twice."',
      '"I noticed we missed two useful budget details they were about to share."',
      '"Could we agree to pause after each answer so everyone gets a chance to add context?"',
    ],
    explanation: 'The SBI + Next Step sequence grounds feedback in a specific moment, states observable behavior, explains real impact, and builds a shared agreement.',
    reasoningSteps: [
      'Anchor the feedback in the specific meeting (Situation).',
      'State only observable facts without mind-reading motives (Behavior).',
      'Describe the concrete effect on the meeting outcome (Impact).',
      'Close with a collaborative habit for next time (Next Step).',
    ],
  },
  'comm-p29': {
    questionId: 'comm-p29',
    questionType: 'short_written',
    correctOption: 'Supportive feedback praising the strong researched examples, noting that fast slide-reading made key points harder for listeners to absorb, and recommending one practical rehearsal tweak.',
    explanation: 'Balancing genuine praise with one specific, impact-linked focus area helps nervous presenters improve without losing confidence.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Names a concrete strength',
        keywords: ['strong', 'great', 'good', 'clear', 'helpful', 'loved', 'liked', 'research', 'example', 'examples', 'well-researched'],
        weight: 30,
      },
      {
        label: 'Notes fast reading/pacing & audience impact',
        keywords: ['fast', 'speed', 'pace', 'pacing', 'read', 'reading', 'slide', 'eye', 'audience', 'listener', 'follow', 'absorb', 'keep up', 'rush'],
        weight: 40,
      },
      {
        label: 'Suggests one practical rehearsal tweak',
        keywords: ['pause', 'breath', 'cue', 'card', 'note', 'slow', 'practice', 'rehearse', 'bullet', 'trim', 'cut', 'try', 'tip', 'suggest', 'look up'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Start with what genuinely worked (researched examples) so the speaker knows what to keep.',
      'Describe the observable pacing/reading habit and how listeners experience it.',
      'Offer one manageable adjustment to test in the next run-through.',
    ],
    uncertaintyNote: 'Automated rubric checks detect strength, impact-linked pacing feedback, and a practical tip. Warm coaching tones differ naturally between mentors.',
  },
  'comm-p30': {
    questionId: 'comm-p30',
    questionType: 'multi_select',
    correctOption: 'State critique stage/questions up front, separate blockers from taste tweaks, and close with a 2–3 item action recap',
    correctOptions: [
      'Have the presenter state the decision stage (early concept vs. final polish) and 1–2 questions up front',
      'Separate high-impact structural blockers from minor personal taste tweaks',
      'Close with a 2-minute recap listing the top 2–3 changes the owner will act on',
    ],
    explanation: 'Scoping the critique stage, prioritizing blockers over preference tweaks, and confirming top next actions keeps team reviews sharp and energizing.',
    reasoningSteps: [
      'Constrain feedback to what actually matters at the current stage.',
      'Distinguish essential fixes from subjective preferences.',
      'Close with clear ownership instead of leaving presenters with 20 unranked comments.',
    ],
  },

  // ================= NEGOTIATION (p31 .. p35) =================
  'comm-p31': {
    questionId: 'comm-p31',
    questionType: 'scenario_mcq',
    correctOption: '"Hi Team B! Our hardware lead returns Monday afternoon. Would you be open to swapping for Wednesday? We\'d happily share our rehearsal room booking Monday or treat your team to coffee."',
    explanation: 'Honest context, a polite ask, and a small gesture of reciprocity respect the other team\'s schedule and invite a fair win-win swap.',
    reasoningSteps: [
      'State the genuine logistical reason without acting entitled.',
      'Ask Team B first instead of going behind their backs to the professor.',
      'Offer modest reciprocity to acknowledge the convenience they are granting.',
    ],
  },
  'comm-p32': {
    questionId: 'comm-p32',
    questionType: 'situational_judgment',
    correctOption: '"To guarantee everything works smoothly for Sunday\'s rush, I can ship a polished 1-page launch site with menu, hours, and pre-order link by Saturday night, then deliver the full 6-page site and photos over the next two weeks. Does that phased plan work for you?"',
    explanation: 'Phased delivery satisfies the real deadline need (reopening morning visibility) while keeping quality high and workload honest.',
    reasoningSteps: [
      'Separate Sunday\'s must-have info (menu, hours, pre-order link) from longer-term polish.',
      'Protect trust by avoiding impossible overnight promises or abrupt refusals.',
      'Invite confirmation on the two-stage timeline.',
    ],
  },
  'comm-p33': {
    questionId: 'comm-p33',
    questionType: 'multi_select',
    correctOption: 'Identify urgent parts, test backup printer fit, and stagger overnight/daytime prints',
    correctOptions: [
      'Ask each team which specific parts are urgent for Friday vs. testable later',
      'Check whether smaller parts from either team fit on the benchtop backup printer',
      'Compare exact print-hour needs to build a staggered overnight/daytime schedule',
    ],
    explanation: 'Uncovering true urgency, using idle backup capacity, and staggering machine hours expands options for both teams instead of locking into a zero-sum fight.',
    reasoningSteps: [
      'Move past the fixed position ("we need 48 hours") to real priorities.',
      'Look for unused resources (small benchtop printer) and timing flexibility.',
      'Reject hoarding the machine secretly, which destroys lab trust.',
    ],
  },
  'comm-p34': {
    questionId: 'comm-p34',
    questionType: 'short_written',
    correctOption: 'Concise proposal surfacing the Friday vs. QA risk, offering Option A (ship core checkout Friday, promo codes Monday) vs. Option B (delay both to Monday), and recommending Option A.',
    explanation: 'Effective scope negotiations pair risk transparency with two concrete options and a clear recommendation grounded in user safety.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'States trade-off or risk clearly',
        keywords: ['friday', 'qa', 'test', 'testing', 'risk', 'bug', 'quality', 'discount', 'promo', 'two days', 'rush', 'broken', 'delay', 'checkout'],
        weight: 30,
      },
      {
        label: 'Offers two concrete choices',
        keywords: ['option', 'monday', 'either', 'defer', 'ship core', 'split', 'phase', 'both', 'alternative', 'delay', 'choice'],
        weight: 40,
      },
      {
        label: 'Gives a clear recommendation',
        keywords: ['recommend', 'suggest', 'prefer', 'best', 'advise', 'propose', 'reliable', 'safe', 'protect', 'core'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Name why shipping promo codes Friday risks customer-facing checkout errors.',
      'Present two concrete options with exact dates (split launch vs. delay both).',
      'State your recommendation clearly so the lead can approve quickly.',
    ],
    uncertaintyNote: 'Automated rubric checks verify trade-off framing, explicit options, and a recommendation. Exact phrasing and ordering vary legitimately across leaders.',
  },
  'comm-p35': {
    questionId: 'comm-p35',
    questionType: 'situational_judgment',
    correctOption: '"Here are two options that fit the new budget: (A) keep all workshops with simpler catering and local speakers, or (B) keep keynote quality and trim attendance cap by 20%. Which better serves the department\'s main goal this year?"',
    explanation: 'Presenting two realistic, goal-aligned options keeps the conversation strategic and respects both the constraint and the decision-maker.',
    reasoningSteps: [
      'Accept the verified budget constraint rather than issuing ultimatums or ignoring limits.',
      'Translate the 25% cut into clear trade-offs (reach vs. keynote depth).',
      'Ask the department head to weigh in on which outcome matters most.',
    ],
  },

  // ================= AUDIENCE ADAPTATION (p36 .. p40) =================
  'comm-p36': {
    questionId: 'comm-p36',
    questionType: 'scenario_mcq',
    correctOption: '"Think of it like cooking a dish from scratch versus keeping a tray ready at the counter: the first load builds it, then later views reuse the saved copy for a while."',
    explanation: 'An accurate everyday analogy gives a newcomer immediate intuition without hiding the truth or burying them in backend jargon.',
    reasoningSteps: [
      'Check the audience profile: curious high-school intern on day two.',
      'Avoid jargon dumps (LRU, read replicas, TTL) and dismissive brush-offs.',
      'Choose the concrete analogy accurately capturing first-build vs. reused copy.',
    ],
  },
  'comm-p37': {
    questionId: 'comm-p37',
    questionType: 'scenario_mcq',
    correctOption: '"Heads up: fake \'Vendor Invoice\' emails are going around today. Please don\'t click links or enter passwords — hover to check the sender address, and forward anything odd to helpdesk@library.edu."',
    explanation: 'Busy non-technical staff need the exact lure name, one fast check, and one easy reporting address — not protocol jargon or dense policies.',
    reasoningSteps: [
      'Account for context: staff scan email briefly between helping patrons.',
      'Name the recognizable scam clue ("Vendor Invoice") and safe action.',
      'Avoid overly technical SMTP terms and vague slogans.',
    ],
  },
  'comm-p38': {
    questionId: 'comm-p38',
    questionType: 'short_written',
    correctOption: 'Bar chart of monthly workshop attendance showing steady growth from 25 in January and 40 in February to a peak of 55 in March, then a slight dip to 50 in April.',
    explanation: 'Good chart alt-text pairs chart purpose, overall pattern, and exact anchor values concisely for screen-reader users.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Identifies chart subject (attendance by month)',
        keywords: ['attendance', 'workshop', 'month', 'monthly', 'bar chart', 'chart', 'students'],
        weight: 30,
      },
      {
        label: 'Captures overall trend accurately',
        keywords: ['rose', 'rise', 'grew', 'grow', 'increase', 'climb', 'peak', 'highest', 'dip', 'drop', 'fell', 'slightly', 'steady'],
        weight: 35,
      },
      {
        label: 'Includes key numbers (25, 40, 55, 50)',
        keywords: ['25', '55', '50', '40', 'jan', 'mar', 'apr', 'feb'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'State clearly what the chart displays (monthly workshop attendance).',
      'Summarize the visual trend in plain words (rose to a March peak, dipped slightly in April).',
      'Anchor the description with exact figures so listeners get full data parity.',
    ],
    uncertaintyNote: 'Automated rubric checks confirm subject, trend, and numeric anchors. Different concise sentence structures work equally well for accessibility.',
  },
  'comm-p39': {
    questionId: 'comm-p39',
    questionType: 'ordering',
    correctOption: 'Business impact → Plain root cause → 3 key metrics → Technical appendix link',
    correctOrder: [
      'Lead with the estimated revenue/conversion impact of fixing slow mobile loads',
      'Summarize the plain-language root cause (oversized mobile images on checkout)',
      'Show the 3 key data points comparing mobile vs. desktop load times',
      'Link to the full technical benchmark and SQL appendix for engineers',
    ],
    explanation: 'Executive memos follow an inverted pyramid: impact and decision stakes first, plain explanation second, key proof third, and technical depth linked at the bottom.',
    reasoningSteps: [
      'Lead with why sponsors care financially/strategically (conversion impact).',
      'Give the non-technical root cause in one clear line.',
      'Back it with a tight 3-number comparison.',
      'Preserve engineering rigor via a linked appendix instead of crowding the main memo.',
    ],
  },
  'comm-p40': {
    questionId: 'comm-p40',
    questionType: 'situational_judgment',
    correctOption: '"Great question — in short, we automatically refresh those keys every 90 days to keep customer data safe if anything is ever exposed. I\'ll follow up with you right after this session to walk through the detailed policy and edge cases."',
    explanation: 'Translating the key takeaway for the whole room while offering a dedicated deep dive respects both non-technical staff and the specialist.',
    reasoningSteps: [
      'Serve the majority room first with a clear one-sentence plain takeaway.',
      'Validate the specialist\'s question instead of brushing it off.',
      'Move deep cryptographic mechanics to a quick post-session follow-up.',
    ],
  },

  // ================= DOCUMENTATION (p41 .. p45) =================
  'comm-p41': {
    questionId: 'comm-p41',
    questionType: 'scenario_mcq',
    correctOption: 'Add a short "Prerequisites" block at the top listing Python 3.11 and include the exact step to copy `.env.example` to `.env` before running setup.',
    explanation: 'Surfacing prerequisites up front and providing exact setup commands removes recurring friction for every new contributor.',
    reasoningSteps: [
      'Look at the exact failure reported: missing Python version and missing `.env` setup step.',
      'Place prerequisites before Step 1 so contributors catch issues immediately.',
      'Fix the canonical guide rather than repeating verbal answers in chat.',
    ],
  },
  'comm-p42': {
    questionId: 'comm-p42',
    questionType: 'ordering',
    correctOption: 'Context → Options Considered → Final Decision → Consequences & Trade-offs',
    correctOrder: [
      'Context (the team size, timeline, and reporting need driving the choice)',
      'Options Considered (live warehouse vs. nightly CSV snapshots vs. manual spreadsheets)',
      'Final Decision (CSV snapshots chosen for semester v1)',
      'Consequences & Trade-offs (what becomes easier and what limitations we accept)',
    ],
    explanation: 'Decision records read clearly when they move from constraints, to alternatives weighed, to the final choice, to the trade-offs accepted.',
    reasoningSteps: [
      'Capture the situation and constraints first so future teams know why options were narrowed.',
      'List realistic alternatives evaluated before revealing the winner.',
      'Record the decision explicitly.',
      'End with honest pros, cons, and revisit triggers.',
    ],
  },
  'comm-p43': {
    questionId: 'comm-p43',
    questionType: 'multi_select',
    correctOption: 'Step-by-step runbook, key contacts, and known Monday gotchas',
    correctOptions: [
      'Step-by-step runbook with links to every sheet, template, and dashboard used',
      'List of key contacts (who approves numbers, who owns the data feed)',
      'Known gotchas and recurring mistakes to watch for each Monday',
    ],
    explanation: 'Self-sufficient handovers bundle exact workflow links, human contacts, and hard-won pitfalls so the successor succeeds without chasing the departing intern.',
    reasoningSteps: [
      'Ask what breaks if the departing intern is completely unreachable next Monday.',
      'Include process links, approvers/owners, and subtle pitfalls.',
      'Reject relying solely on informal DMs.',
    ],
  },
  'comm-p44': {
    questionId: 'comm-p44',
    questionType: 'short_written',
    correctOption: 'Blameless summary reporting 90 minutes of paused QA (10:00–11:30 AM), noting the root cause was easy confusion between local and staging targets, and committing to a concrete safeguard.',
    explanation: 'Strong post-mortems quantify impact neutrally, focus on systemic gaps rather than blaming individuals, and assign tangible prevention guardrails.',
    minWords: 15,
    rubricCriteria: [
      {
        label: 'Documents impact window neutrally',
        keywords: ['90', 'minute', 'hour', '10:00', '11:30', 'qa', 'paused', 'halted', 'staging', 'impact', 'downtime', 'restored'],
        weight: 30,
      },
      {
        label: 'Blameless systemic cause',
        keywords: ['local', 'staging', 'script', 'confus', 'easy', 'environment', 'label', 'warning', 'credential', 'permission', 'missing', 'without', 'cause'],
        weight: 35,
      },
      {
        label: 'Concrete prevention safeguard',
        keywords: ['confirm', 'prompt', 'guardrail', 'check', 'separate', 'read-only', 'block', 'prevent', 'backup', 'flag', 'warning', 'role', 'access', 'restrict', 'add'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'State objectively what was impacted and how long restoration took.',
      'Describe why the system made local vs. staging easy to mix up — avoid naming or shaming a person.',
      'Commit to one enforceable technical or process safeguard.',
    ],
    uncertaintyNote: 'Automated rubric checks look for impact window, neutral root cause, and prevention safeguard. Blameless wording varies naturally across engineering teams.',
  },
  'comm-p45': {
    questionId: 'comm-p45',
    questionType: 'scenario_mcq',
    correctOption: 'Confirm the official rule once, update the single canonical handbook page with an owner and "last updated" date, and replace the other two copies with links pointing to that page.',
    explanation: 'Maintaining one authoritative page and turning duplicates into links permanently eliminates drift between stale copies.',
    reasoningSteps: [
      'Diagnose the systemic flaw: copying the same deadline into three places guarantees version drift.',
      'Avoid adding a fourth message or relying on verbal reminders.',
      'Establish one canonical page with an owner, update timestamp, and inbound links.',
    ],
  },

  // ================= CONFLICT RESOLUTION (p46 .. p50) =================
  'comm-p46': {
    questionId: 'comm-p46',
    questionType: 'situational_judgment',
    correctOption: '"Hey, I\'m having trouble focusing on midterm prep when calls are on speaker at night. Could we agree on headphones after 8 PM or use the lounge for speaker calls?"',
    explanation: 'An "I" statement describing personal impact plus two workable options keeps tone respectful and encourages cooperation.',
    reasoningSteps: [
      'State the problem around your study need instead of attacking Jordan\'s character.',
      'Avoid silent resentment or extreme demands (canceling all meetings).',
      'Offer two realistic compromises that respect both roommates.',
    ],
  },
  'comm-p47': {
    questionId: 'comm-p47',
    questionType: 'situational_judgment',
    correctOption: '"Let\'s pause this thread here — written back-and-forth makes tone tough to read. @A and @B, can we take 10 minutes on a quick call at 3 PM to agree on one naming rule, then post the final choice back here?"',
    explanation: 'Moving heated text exchanges to a brief neutral call protects psychological safety in the public channel while driving toward a documented decision.',
    reasoningSteps: [
      'Recognize that public sarcasm cools fastest when moved off-thread to live conversation.',
      'Stay impartial without lecturing either teammate publicly.',
      'Close the loop by bringing the agreed naming convention back to the channel.',
    ],
  },
  'comm-p48': {
    questionId: 'comm-p48',
    questionType: 'scenario_mcq',
    correctOption: 'Review the lab log and contribution notes together, compare against the agreed authorship criteria, and document each person\'s role transparently (including equal-contribution notes if appropriate).',
    explanation: 'Anchoring authorship disputes in shared evidence and agreed criteria keeps resolution fair, repeatable, and respectful.',
    reasoningSteps: [
      'Replace subjective loudness or chance (coin flip) with verifiable records.',
      'Evaluate contributions against criteria agreed upon for the project.',
      'Recognize distinct roles clearly (or equal contribution when supported).',
    ],
  },
  'comm-p49': {
    questionId: 'comm-p49',
    questionType: 'situational_judgment',
    correctOption: '"We\'ve missed the last two Friday handoffs, which pushed our team into weekend catch-up. Before escalating dates, could we meet Tuesday to uncover what\'s blocking delivery and set a realistic buffer or checkpoint?"',
    explanation: 'Stating the repeated pattern and its concrete impact calmly — then inviting joint problem-solving before executive escalation — preserves trust while holding accountability.',
    reasoningSteps: [
      'Name the observable pattern (two missed Friday handoffs) and real cost (weekend catch-up).',
      'Give the partner team a direct conversation before escalating over their heads.',
      'Propose a concrete safeguard (earlier checkpoint or buffer) for the next three months.',
    ],
    partialOptions: {
      'CC their VP immediately saying "Your team is unreliable and ruining our launch."': 'Raises visibility of a real risk, yet attacks character and burns rapport needed for three more months of collaboration.',
    },
  },
  'comm-p50': {
    questionId: 'comm-p50',
    questionType: 'situational_judgment',
    correctOption: '"It sounds like Support needs predictable response times for customers and Engineering needs protected focus. Could we agree on severity tiers — critical outages get immediate attention, while standard bugs flow into a reserved 15% sprint buffer reviewed together weekly?"',
    explanation: 'Naming both legitimate needs and translating them into severity tiers plus reserved capacity replaces friction with a sustainable shared system.',
    reasoningSteps: [
      'Surface both sides\' valid goals fairly so neither team feels dismissed.',
      'Avoid binary rules that starve either customer urgency or sprint reliability.',
      'Propose a repeatable operating process (severity tiers + 15% buffer + weekly review).',
    ],
  },
};
