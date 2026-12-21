import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Leadership practice questions (lead-p01 .. lead-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const LEADERSHIP_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= PRIORITIZATION (p01 .. p05) =================
  'lead-p01': {
    questionId: 'lead-p01',
    questionType: 'scenario_mcq',
    correctOption: 'Resolve the intake booking mix-up first, protect core clinic care, and defer the flyer redesign and closet cleanup',
    explanation: 'Active patient delays carry immediate real-world impact, whereas next-quarter flyers and closet organizing can safely wait.',
    reasoningSteps: [
      'Separate urgent items harming people today from long-horizon or optional tasks.',
      'Reject equal-split allocations because severity varies dramatically across tasks.',
      'Protect core clinic service first and formally defer lower-impact work.',
    ],
    partialOptions: {
      'Put 8 hours on the flyer redesign, 8 on the closets, and 8 on the booking mix-up so every request gets equal progress': 'Feels fair on paper, yet delays resolving an active patient bottleneck for low-urgency work.',
    },
  },
  'lead-p02': {
    questionId: 'lead-p02',
    questionType: 'ordering',
    correctOption: 'Power strip → Judge tablet Wi-Fi → Sponsor banner → Sparkling water cans',
    correctOrder: [
      'Replace the tripped power strip serving the registration desk laptops',
      'Verify the live judge check-in tablet works on event Wi-Fi',
      'Straighten the sponsor banner on the hallway wall',
      'Arrange leftover sparkling water cans by flavor',
    ],
    explanation: 'Fixing registration power unblocks the earliest hard deadline (T−10 min), judge Wi-Fi supports the next workflow, and visual/refreshment touches belong last.',
    reasoningSteps: [
      'Identify the hard blocker at the earliest milestone: registration opens in 35 minutes and needs power.',
      'Verify operational readiness for the next milestone (judge check-in tablet).',
      'Handle visible sponsor presentation before minor beverage sorting.',
    ],
  },
  'lead-p03': {
    questionId: 'lead-p03',
    questionType: 'multi_select',
    correctOption: 'Protect chilled cargo, stop traffic for the oil spill, and triage the stalled conveyor',
    correctOptions: [
      'Unblock the inbound refrigerated truck before perishable cargo crosses its safe-temperature window',
      'Pause forklift traffic in Aisle 4 immediately to clear a reported oil spill',
      'Triage the stalled main conveyor belt so outbound orders do not miss carrier cutoff',
    ],
    explanation: 'Safety hazards, perishable loss, and outbound carrier cutoffs all require immediate shift focus; painting the breakroom waits until peak week ends.',
    reasoningSteps: [
      'Flag physical safety risk first (Aisle 4 fluid spill with active forklifts).',
      'Flag irreversible loss and deadline failure (refrigerated truck and stalled conveyor).',
      'Exclude breakroom painting as non-urgent during 95% peak capacity.',
    ],
  },
  'lead-p04': {
    questionId: 'lead-p04',
    questionType: 'situational_judgment',
    correctOption: 'Authorize the roof repair immediately to protect irreplaceable archives, share the cost impact openly, and sequence kiosks ahead of lounge furniture in the next budget cycle',
    explanation: 'Preventing irreversible water damage to historic maps outranks visible comfort upgrades, and explaining the sequence keeps both department heads respected.',
    reasoningSteps: [
      'Assess irreversibility: water damage destroys irreplaceable 1920s archives permanently.',
      'Avoid popularity polls or postponing urgent repairs to dodge conflict.',
      'Approve the leak repair openly and give a transparent future sequence for patron upgrades.',
    ],
    partialOptions: {
      'Delay all three purchases until next fiscal year so neither department head feels slighted': 'Avoids favoring one peer temporarily, yet lets active roof damage worsen over another year.',
    },
  },
  'lead-p05': {
    questionId: 'lead-p05',
    questionType: 'short_written',
    correctOption: 'Defer the $15k staff retreat and trim $10k across non-core scope/timing (or defer non-critical HVAC extras) to reach the $25k cut while protecting the Mobile Clinic Van and core After-School Tutoring.',
    explanation: 'Strong budget leadership hits the exact $25k shortfall, protects core community impact and safety, and explains trade-offs transparently.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Identifies concrete cuts or deferrals totaling at least $25,000',
        keywords: ['25,000', '25k', 'retreat', '15k', '15,000', '10k', '10,000', 'defer', 'cut', 'trim', 'pause', 'reduce', 'phase'],
        weight: 35,
      },
      {
        label: 'Protects essential services and critical facility safety',
        keywords: ['clinic', 'van', 'mobile', 'tutoring', 'students', 'patients', 'hvac', 'safety', 'essential', 'core', 'mission', 'protect', 'keep'],
        weight: 35,
      },
      {
        label: 'Explains impact-based reasoning or stakeholder communication',
        keywords: ['because', 'impact', 'priority', 'trade-off', 'communicate', 'transparent', 'board', 'staff', 'revisit', 'quarter', 'justify', 'preserve'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Confirm the math required: $100k down to $75k means removing $25k.',
      'Pause discretionary spending ($15k retreat) before touching vital services.',
      'Bridge the remaining $10k with a staged reduction or partial deferral while keeping core care and student tutoring running.',
    ],
    uncertaintyNote: 'Multiple valid $25k mixes exist (e.g., partial tutoring trim vs HVAC phasing). Automated rubric checks look for concrete math, protected core mission, and clear rationale.',
  },

  // ================= DELEGATION (p06 .. p10) =================
  'lead-p06': {
    questionId: 'lead-p06',
    questionType: 'scenario_mcq',
    correctOption: 'Share the template, show one completed day, agree on a 4 PM check-in, and ask them to flag mismatches',
    explanation: 'Pairing a worked example, single clear owner, and lightweight checkpoint lets Sonia take real ownership without silent errors.',
    reasoningSteps: [
      'Match available capacity (Sonia at 45%) to relieve an overloaded lead (95%).',
      'Provide clarity through a template and one worked day rather than raw emails.',
      'Set a single check-in time to catch mismatches before the 5 PM cutoff.',
    ],
  },
  'lead-p07': {
    questionId: 'lead-p07',
    questionType: 'situational_judgment',
    correctOption: '"That’s your call as issue lead — stay within our style guide and bring me in if a print-deadline conflict pops up."',
    explanation: 'Granting real decision rights inside clear style-guide boundaries builds confidence and speeds up the newsroom.',
    reasoningSteps: [
      'Spot the difference between delegating tasks and delegating ownership.',
      'Offer clear guardrails (existing style guide) so quality remains consistent.',
      'Limit escalations to genuine deadline conflicts rather than every creative detail.',
    ],
  },
  'lead-p08': {
    questionId: 'lead-p08',
    questionType: 'ordering',
    correctOption: 'Define outcome & constraints → Select owner with capacity → Agree on check-ins → Debrief & recognize',
    correctOrder: [
      'Define the target outcome, budget limit, and insurance constraints clearly',
      'Select an owner whose skills fit and confirm they have real calendar capacity',
      'Agree on two milestone check-ins before the shipping truck departs',
      'Hold a short debrief after delivery to capture lessons and recognize ownership',
    ],
    explanation: 'Clarifying outcomes and constraints first makes owner selection realistic, milestone check-ins manage risk, and a post-delivery debrief locks in growth.',
    reasoningSteps: [
      'Clarify exact goals, budget, and insurance constraints before assigning anyone.',
      'Pick a qualified owner who genuinely has bandwidth.',
      'Schedule light checkpoints aligned with Week 2/5 risks.',
      'Debrief afterward to reinforce learning and acknowledge ownership.',
    ],
  },
  'lead-p09': {
    questionId: 'lead-p09',
    questionType: 'multi_select',
    correctOption: 'Pair with a checklist, grant backup sign-off authority, and rotate quarterly refreshers',
    correctOptions: [
      'Pair the senior technician with a second trained staffer to co-run the next two audits using a written checklist',
      'Grant the backup explicit sign-off authority when the primary lead is out of office',
      'Rotate a short refresher walkthrough each quarter so two backups stay fluent',
    ],
    explanation: 'Cross-training, written steps, clear backup authority, and periodic refreshers remove the single-person failure mode safely.',
    reasoningSteps: [
      'Identify why last month failed: undocumented knowledge and no backup authority.',
      'Combine hands-on pairing with explicit authorization when primary lead is absent.',
      'Keep backup skills fresh with light quarterly refreshers.',
    ],
  },
  'lead-p10': {
    questionId: 'lead-p10',
    questionType: 'short_written',
    correctOption: 'Validate her high quality bar and acknowledge her fatigue, explain that silently rewriting prevents her team from learning expectations and keeps her the bottleneck, and suggest sharing clear criteria up front plus reviewing an early outline instead of rewriting late drafts.',
    explanation: 'Strong coaching helps new managers shift from individual heroics to scalable leadership without dismissing their pride in quality.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Acknowledges her quality drive or exhaustion constructively',
        keywords: ['care', 'quality', 'standard', 'high bar', 'exhaust', 'burnout', 'tired', 'late', 'understand', 'appreciate', 'hard'],
        weight: 30,
      },
      {
        label: 'Explains why silent rewriting harms team growth and creates a bottleneck',
        keywords: ['bottleneck', 'learn', 'grow', 'feedback', 'rewrite', 'redo', 'silent', 'scale', 'depend', 'never know', 'confidence', 'morale'],
        weight: 35,
      },
      {
        label: 'Proposes a concrete delegation habit (criteria, early draft review, or feedback loop)',
        keywords: ['outline', 'early', 'criteria', 'example', 'rubric', 'check-in', 'draft', 'feedback', 'walkthrough', 'review', 'standard', 'template'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Lead with empathy so she feels supported rather than scolded.',
      'Name the twin costs of silent rewriting: her burnout and her team’s stalled learning.',
      'Replace late-night edits with one scalable habit like early-outline reviews.',
    ],
    uncertaintyNote: 'Coaching tone varies naturally. Automated scoring checks empathy, bottleneck insight, and a practical delegation habit.',
  },

  // ================= DECISION-MAKING (p11 .. p15) =================
  'lead-p11': {
    questionId: 'lead-p11',
    questionType: 'scenario_mcq',
    correctOption: 'Set a clear cutoff time (6 PM tonight), define objective wind/lightning triggers, and share who makes the final call',
    explanation: 'Time-boxed decisions anchored to objective safety triggers prevent frantic morning guesswork for 40 vendors and shoppers.',
    reasoningSteps: [
      'Notice the real constraint: vendors need lead time before loading trucks.',
      'Replace vague waiting or group-chat votes with measurable wind/lightning criteria.',
      'Name the decision owner and exact cutoff time clearly.',
    ],
  },
  'lead-p12': {
    questionId: 'lead-p12',
    questionType: 'ordering',
    correctOption: 'Confirm safety & alert engineering → Gather facts → Select workaround → Brief guests & log follow-up',
    correctOrder: [
      'Confirm no guests are trapped inside and alert building engineering immediately',
      'Gather quick facts: estimated repair window, accessibility needs, and upper-floor check-ins',
      'Select the immediate workaround (open staff service elevator + ground-floor bell assistance)',
      'Brief guests honestly on the wait, offer the escorted service elevator or stairs, and log follow-up actions',
    ],
    explanation: 'Real-time incident decisions always secure human safety first, collect essential facts second, choose a clear workaround third, and communicate transparently fourth.',
    reasoningSteps: [
      'Verify nobody is trapped and summon engineering immediately.',
      'Size up accessibility requirements and expected downtime before choosing a fix.',
      'Commit to one workable alternative (escorted service elevator + lobby assistance).',
      'Update waiting guests clearly and log follow-up maintenance tracking.',
    ],
  },
  'lead-p13': {
    questionId: 'lead-p13',
    questionType: 'situational_judgment',
    correctOption: 'Take the reversible 30-day single-branch pilot with clear success metrics before committing multi-year budget',
    explanation: 'Because a three-year contract carries a steep cancellation penalty and key mobile workflows remain untested, choosing the reversible pilot buys real evidence cheaply.',
    reasoningSteps: [
      'Classify the choice: locked 3-year contract = hard to reverse; 30-day pilot = low-risk test.',
      'Do not chase an 18% discount on an unvalidated daily workflow.',
      'Define success criteria upfront so the pilot yields a crisp go/no-go decision.',
    ],
    partialOptions: {
      'Run another six months of committee demos before testing anything live': 'Avoids lock-in safely, yet wastes half a year on slides instead of running a quick real-world pilot.',
    },
  },
  'lead-p14': {
    questionId: 'lead-p14',
    questionType: 'multi_select',
    correctOption: 'Independent rubric scoring, blinded initial review, and written tie-breaker rationales',
    correctOptions: [
      'Score applicants against written, weighted criteria independently before group debate',
      'Remove identifying names during initial rubric review to curb halo bias',
      'Record brief written rationale notes for every tie-breaker and borderline choice',
    ],
    explanation: 'Structured independent scoring, anonymizing early review, and documenting borderline calls protect fairness against loud voices and meeting fatigue.',
    reasoningSteps: [
      'Prevent anchoring bias by collecting individual scores before discussion.',
      'Minimize personal favoritism via blinded review and written rationale records.',
      'Reject letting a vocal member override criteria for personal acquaintances.',
    ],
  },
  'lead-p15': {
    questionId: 'lead-p15',
    questionType: 'scenario_mcq',
    correctOption: 'Time-box a 48-hour check on printer failure frequency and manual fallback, make a documented call as decision owner, and align on disagree-and-commit',
    explanation: 'Short targeted evidence breaks circular opinion debates; documented decision ownership and disagree-and-commit move execution forward cleanly.',
    reasoningSteps: [
      'Recognize three weeks of deadlock signals opinion looping, not lack of discussion.',
      'Pull concrete failure-rate and fallback data inside a strict 48-hour box.',
      'Make a transparent call as owner and invite full execution support.',
    ],
  },

  // ================= COACHING (p16 .. p20) =================
  'lead-p16': {
    questionId: 'lead-p16',
    questionType: 'situational_judgment',
    correctOption: 'Offer a 10-minute dry run where she explains the key points, give one practical tip, and sit nearby as backup if she wants it',
    explanation: 'Brief realistic rehearsal plus one focused tip converts anxiety into readiness while letting Nora genuinely earn the win.',
    reasoningSteps: [
      'Avoid rescuing Nora permanently—she needs safe reps to grow.',
      'Provide a low-stakes dry run focused on clarity, not an overwhelming checklist.',
      'Offer calm nearby backup without taking over the room.',
    ],
  },
  'lead-p17': {
    questionId: 'lead-p17',
    questionType: 'scenario_mcq',
    correctOption: 'Co-design a stretch goal—letting her plan one seasonal floor reset with budget guardrails and scheduled feedback',
    explanation: 'Aligning a bounded stretch opportunity directly to Tessa’s stated interest builds loyalty, skill, and future store-lead readiness.',
    reasoningSteps: [
      'Note Tessa asked specifically for growth toward store-lead responsibilities.',
      'Avoid punishing strong execution with extra unrelated stockroom chores.',
      'Provide clear budget limits and feedback checkpoints around her new project.',
    ],
  },
  'lead-p18': {
    questionId: 'lead-p18',
    questionType: 'ordering',
    correctOption: 'Name moment/setting → Describe observable words → Explain client impact → Co-create next phrase',
    correctOrder: [
      'Name the specific moment and setting (yesterday’s 2 PM townhouse review)',
      'Describe the observable words spoken without labeling the intern’s personality',
      'Explain the impact on client trust and how the room shifted afterward',
      'Co-create one phrase or approach they will use next time a client raises cost limits',
    ],
    explanation: 'Using Situation → Behavior → Impact → Forward Action keeps feedback concrete, fair, and immediately usable at Friday’s revision.',
    reasoningSteps: [
      'Anchor the conversation in the exact meeting so memory matches.',
      'State only observable words rather than judging attitude.',
      'Connect words to client trust impact.',
      'Close collaboratively with a concrete phrase to practice Friday.',
    ],
  },
  'lead-p19': {
    questionId: 'lead-p19',
    questionType: 'multi_select',
    correctOption: 'Give prompt private examples, balance skill praise with clear expectation, and suggest a concrete turn-taking habit',
    correctOptions: [
      'Address it privately soon after an observed meeting using concrete examples rather than vague labels',
      'Acknowledge the genuine value of his technical insights while clearly stating the team expectation not to interrupt',
      'Suggest a concrete habit—such as inviting junior voices first and noting his thoughts to share second',
    ],
    explanation: 'Pairing respect for expertise with clear private accountability and a practical replacement habit corrects interrupting without alienating a strong contributor.',
    reasoningSteps: [
      'Correct the behavior privately and promptly using real examples.',
      'Keep standards universal—technical brilliance never excuses shutting down peers.',
      'Give a concrete meeting habit he can practice right away.',
    ],
  },
  'lead-p20': {
    questionId: 'lead-p20',
    questionType: 'short_written',
    correctOption: 'Open warmly by noting his strong prior track record, factually mention the two missed internal checkpoints and quieter stand-ups, ask openly what has been getting in the way, and offer support to address it together.',
    explanation: 'Effective 1:1 check-ins pair factual observations with curiosity rather than assuming laziness or apathy before hearing context.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'References the specific observed shift factually (missed deadlines or quieter meetings)',
        keywords: ['missed', 'deadline', 'checkpoint', 'stand-up', 'quiet', 'weeks', 'shift', 'noticed', 'change', 'consistent', 'prior'],
        weight: 35,
      },
      {
        label: 'Uses curious, non-accusatory phrasing without assuming motive',
        keywords: ['curious', 'check in', 'wanted to ask', 'how are you', 'everything okay', 'wondering', 'notice', 'no judgment', 'understand', 'context'],
        weight: 35,
      },
      {
        label: 'Invites the analyst to share context and explores support needed',
        keywords: ['support', 'help', 'way', 'blocker', 'workload', 'share', 'what can', 'together', 'talk', 'need'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Contrast observed facts against Kenji’s strong prior baseline.',
      'Stay genuinely curious since root cause (workload, burnout, personal strain) is unknown.',
      'End with an open invitation asking how you can help.',
    ],
    uncertaintyNote: 'Empathy can be phrased many natural ways. Automated checks verify factual framing, curiosity, and openness to support.',
  },

  // ================= TRANSPARENCY (p21 .. p25) =================
  'lead-p21': {
    questionId: 'lead-p21',
    questionType: 'scenario_mcq',
    correctOption: 'Share the exact delay today, explain the compressed audio check plan, and confirm the contingency if setup slips',
    explanation: 'Prompt factual notice gives the cast and venue director time to adjust rehearsal plans calmly instead of getting blindsided on opening night.',
    reasoningSteps: [
      'Recognize that delaying disclosure leaves everyone fewer recovery options.',
      'Pair the bad news with concrete times (1–3 PM arrival) and backup readiness.',
      'Refuse blame-shifting or false reassurance.',
    ],
  },
  'lead-p22': {
    questionId: 'lead-p22',
    questionType: 'situational_judgment',
    correctOption: '"We’re pushing the new portal launch to Friday to fix a display glitch so your balances show accurately. Existing phone and office payments stay open in the meantime."',
    explanation: 'Families trust updates that clearly state the new date, explain how the delay protects accuracy, and give a working interim option.',
    reasoningSteps: [
      'Reject vague notices that spark dozens of anxious phone calls.',
      'Never ship knowingly wrong financial balances.',
      'Cover all three essentials: revised date, clear reason, interim payment path.',
    ],
  },
  'lead-p23': {
    questionId: 'lead-p23',
    questionType: 'multi_select',
    correctOption: 'State $92k vs $120k plainly, clarify funded vs deferred items, and share campaign lessons',
    correctOptions: [
      'State the exact $92,000 total raised alongside the $120,000 goal plainly',
      'Explain clearly which programs remain fully funded and which project (field lights) is deferred',
      'Share two concrete lessons learned to improve next year’s campaign outreach',
    ],
    explanation: 'Unspun numbers, honest impact boundaries, and concrete lessons build donor credibility for the long run; truncating the chart axis erodes trust.',
    reasoningSteps: [
      'Include exact figures without hiding the $28k shortfall.',
      'Reassure donors that active leagues remain funded while naming deferred lights.',
      'Reject misleading chart axes that disguise the gap.',
    ],
  },
  'lead-p24': {
    questionId: 'lead-p24',
    questionType: 'ordering',
    correctOption: 'Brief staff first → Send resident mailers/SMS → Open launch-week hotline → Share 30-day review',
    correctOrder: [
      'Brief drivers and dispatch staff first so they can answer resident questions accurately',
      'Deliver clear mailers and SMS alerts explaining why the route changed, exact start date, and what stays the same',
      'Open a dedicated hotline/form during launch week for quick correction of missed stops',
      'Post a 30-day follow-up sharing missed-pickup trends and any route tweaks made',
    ],
    explanation: 'Aligning frontline teams first prevents conflicting answers, advance notice prepares residents, launch support catches hiccups, and a 30-day follow-up closes the accountability loop.',
    reasoningSteps: [
      'Equip internal drivers and dispatchers before public announcements.',
      'Explain rationale, date, and unchanged rules clearly to residents ahead of Week 3.',
      'Provide active feedback channels during the first live switch.',
      'Report back transparently at day 30 with real outcomes.',
    ],
  },
  'lead-p25': {
    questionId: 'lead-p25',
    questionType: 'short_written',
    correctOption: 'Acknowledge plainly that two open roles are frozen for the quarter, clarify which lower-priority projects will pause to match realistic 75% capacity, and commit to sharing the next hiring review update at the end of Q3.',
    explanation: 'Teams handle tough staffing news far better when leaders pair candor with visible scope cuts and a concrete revisit date.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'States the hiring freeze plainly and factually without false promises',
        keywords: ['freeze', 'frozen', 'two roles', 'open roles', 'quarter', 'constraint', 'honest', 'rumor', 'confirmed', 'pause hiring', 'not filling'],
        weight: 35,
      },
      {
        label: 'Specifies how scope/workload will be adjusted to protect team capacity',
        keywords: ['pause', 'defer', 'scope', 'cut', 'workload', 'capacity', 'burnout', 'protect', 'prioritize', 'stop', 'reduce', 'focus', 'adjust'],
        weight: 35,
      },
      {
        label: 'Includes a clear review checkpoint or next update date',
        keywords: ['q3', 'revisit', 'review', 'update', 'next quarter', 'check back', 'date', 'end of', 'milestone', 'month'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Address rumors directly with confirmed facts.',
      'Match expectations to actual headcount (75% capacity) by naming work paused.',
      'Set a firm checkpoint (end of Q3) so the team knows when decisions reopen.',
    ],
    uncertaintyNote: 'Effective leadership updates vary in style. Automated checks look for candid freeze confirmation, scope adjustment, and a review checkpoint.',
  },

  // ================= SCOPE-MANAGEMENT (p26 .. p30) =================
  'lead-p26': {
    questionId: 'lead-p26',
    questionType: 'scenario_mcq',
    correctOption: 'Acknowledge the idea warmly, explain that adding video delays the 6 core episodes, and offer to quote it as a post-festival Phase 2',
    explanation: 'Warmly parking extra scope in Phase 2 protects the promised 6 audio episodes and keeps sponsor trust intact.',
    reasoningSteps: [
      'Compare added work (+24 hrs) against existing buffer (only 6 hrs).',
      'Avoid overnight heroics or quietly cutting promised episodes.',
      'Frame the boundary positively as a Phase 2 opportunity.',
    ],
  },
  'lead-p27': {
    questionId: 'lead-p27',
    questionType: 'situational_judgment',
    correctOption: 'Walk through the exact cost, rigging-hour trade-off, and safety limit; offer two doable options (keep florals or add accent draping at entry only) for written sign-off',
    explanation: 'Transparent options grounded in real rigging limits keep the event safe, satisfy the client’s taste where feasible, and lock decisions in writing.',
    reasoningSteps: [
      'Check objective safety and labor limits first—rigging crew is fully booked.',
      'Offer feasible partial alternatives instead of either blindly agreeing or snapping.',
      'Confirm the final choice in writing before event day.',
    ],
  },
  'lead-p28': {
    questionId: 'lead-p28',
    questionType: 'multi_select',
    correctOption: 'Use a Phase 2 parking lot, trade-off checks for additions, and weekly in-scope/deferred updates',
    correctOptions: [
      'Keep a visible "Phase 2 Parking Lot" list so new pages are captured without disrupting the first 10',
      'Route any addition through a brief trade-off check: swap an equal-size page out, extend the date, or defer',
      'Share a short weekly status listing what is in scope and what is deferred',
    ],
    explanation: 'Visible parking lots, explicit swap-or-extend rules, and recurring status summaries stop informal hallway scope creep calmly.',
    reasoningSteps: [
      'Capture extra requests openly without letting them bump core commitments.',
      'Require explicit trade-offs whenever scope grows.',
      'Reinforce boundaries weekly so no one is surprised at Week 4.',
    ],
  },
  'lead-p29': {
    questionId: 'lead-p29',
    questionType: 'ordering',
    correctOption: 'Centralize queue → Estimate effort/print impact → Sponsor yes/no → Publish locked schedule',
    correctOrder: [
      'Log every new request in one shared queue instead of editing ad hoc across email threads',
      'Estimate exact design hours, proofreading effort, and printer-deadline impact for each request',
      'Obtain a single yes/no call from the executive sponsor weighing print date vs added pages',
      'Publish the updated locked schedule and archive deferred pieces for the digital edition',
    ],
    explanation: 'Good change control collects all requests together, quantifies combined impact, secures one clear executive decision, and locks the final plan.',
    reasoningSteps: [
      'Stop scattered email edits by centralizing every addition into one queue.',
      'Measure cumulative hours and print-cutoff risk.',
      'Bring clear trade-offs to the single sponsor for approval.',
      'Communicate the locked print scope and route deferred items to digital.',
    ],
  },
  'lead-p30': {
    questionId: 'lead-p30',
    questionType: 'short_written',
    correctOption: 'Explain calmly that the designers are committed to tomorrow’s noon signage cutoff, then offer Option A (a streamlined one-page handout if a non-critical item shifts) or Option B (shipping the interactive handout digitally right after Thursday’s show) and recommend Option B to protect print quality.',
    explanation: 'Executives respond best to calm constraint framing paired with crisp choices and a clear recommendation.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'States the impact on committed signage or deadline factually',
        keywords: ['signage', 'printer', 'tomorrow', 'noon', 'cutoff', 'deadline', 'designers', 'booked', 'capacity', 'impact', 'risk', 'delay'],
        weight: 35,
      },
      {
        label: 'Offers two concrete options (e.g., simplified one-pager vs post-show digital asset, or swapping scope)',
        keywords: ['option', 'either', 'one-page', 'simple', 'swap', 'after', 'post-show', 'digital', 'follow-up', 'alternative', 'two'],
        weight: 35,
      },
      {
        label: 'Maintains respectful tone and asks for confirmation/decision',
        keywords: ['recommend', 'prefer', 'please', 'confirm', 'let me know', 'which', 'happy to', 'goal', 'decide', 'call', 'thank'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Anchor on the objective printer deadline (tomorrow 12:00), not personal pushback.',
      'Give two executable choices preserving core booth readiness.',
      'State your recommendation cleanly and invite a fast decision.',
    ],
    uncertaintyNote: 'Trade-off notes can be phrased concisely in many ways. Automated checks verify constraint clarity, two options, and collaborative tone.',
  },

  // ================= MORALE (p31 .. p35) =================
  'lead-p31': {
    questionId: 'lead-p31',
    questionType: 'scenario_mcq',
    correctOption: 'Defer non-urgent wellness checks where possible, arrange staggered recovery time off, and call out specific teamwork moments personally',
    explanation: 'Real rest and specific appreciation directly relieve post-surge exhaustion, whereas slogans and packed schedules deepen resentment.',
    reasoningSteps: [
      'Match recovery effort to the real load (98% fatigue after a +40% emergency weekend).',
      'Use flexible routine check slots to buy staggered breathing room.',
      'Replace generic slogans with genuine, specific recognition.',
    ],
  },
  'lead-p32': {
    questionId: 'lead-p32',
    questionType: 'situational_judgment',
    correctOption: 'Pause internal non-urgent meetings this week, grant recovery flex days, and adjust next month’s pitch intake so crunch stops being the default',
    explanation: 'Sustainable leadership relieves acute exhaustion right away and fixes the pitch-intake rhythm causing repeated burnout.',
    reasoningSteps: [
      'Treat brain fog and thoughts of calling in sick as serious early warnings.',
      'Address both immediate recovery (flex days, fewer meetings) and root cause (intake pacing).',
      'Skip token swag that ignores workload reality.',
    ],
  },
  'lead-p33': {
    questionId: 'lead-p33',
    questionType: 'multi_select',
    correctOption: 'Celebrate visible milestones, recognize unseen support roles, and cap shifts sustainably',
    correctOptions: [
      'Break the build into visible milestones (e.g., framing done, roof sealed) and celebrate each with quick team photos',
      'Spotlight behind-the-scenes roles like tool prep and lunch setup—not only flashy carpentry',
      'Cap shifts at manageable 4-hour blocks with water breaks so newcomers return willingly',
    ],
    explanation: 'Small milestones show momentum, inclusive shout-outs validate quiet contributors, and humane shift caps sustain repeat participation.',
    reasoningSteps: [
      'Counter "endless project" fatigue with frequent milestone celebrations.',
      'Broaden recognition beyond the most visible roles.',
      'Protect physical stamina and avoid shaming absent volunteers.',
    ],
  },
  'lead-p34': {
    questionId: 'lead-p34',
    questionType: 'scenario_mcq',
    correctOption: 'Issue a crisp follow-up correction in the shared channel and next all-hands explicitly crediting the associate’s specific work',
    explanation: 'Because the omission happened publicly, a prompt, matter-of-fact public correction repairs trust and reinforces fairness across the whole team.',
    reasoningSteps: [
      'Match the visibility of the correction to the visibility of the error.',
      'Describe the associate’s specific contribution cleanly without dramatic blame.',
      'Do not delay six months or bury the slide.',
    ],
  },
  'lead-p35': {
    questionId: 'lead-p35',
    questionType: 'short_written',
    correctOption: 'Acknowledge plainly that losing a five-month project hurts and their frustration is completely understandable, highlight the real user insights and reusable prototypes they built, and outline the next priority and transition check-in this week.',
    explanation: 'Teams rebound faster after cancellations when leaders validate grief honestly, rescue meaning from the work, and restore clarity on next steps.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Validates the team’s effort and honest disappointment without toxic positivity',
        keywords: ['disappoint', 'hard', 'hurt', 'frustrat', 'proud', 'effort', 'five months', 'understand', 'real', 'tough', 'deflating'],
        weight: 35,
      },
      {
        label: 'Highlights transferable value, learning, or reusable assets created',
        keywords: ['learn', 'insight', 'research', 'interview', 'prototype', 'reuse', 'value', 'skill', 'not wasted', 'asset', 'carry forward'],
        weight: 35,
      },
      {
        label: 'Clarifies concrete next steps or support for transitioning to new priorities',
        keywords: ['next', 'transit', 'move', 'plan', 'week', 'focus', 'transition', 'meeting', 'support', 'chapter', 'priority'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Skip forced cheerfulness and validate real emotional investment first.',
      'Name concrete enduring value (interviews, reusable components, stronger skills).',
      'Reduce lingering uncertainty by pointing clearly to next steps.',
    ],
    uncertaintyNote: 'Authentic tone takes many forms. Automated checks look for empathy, salvaged value/learning, and clear next steps.',
  },

  // ================= CROSS-TEAM-ALIGNMENT (p36 .. p40) =================
  'lead-p36': {
    questionId: 'lead-p36',
    questionType: 'scenario_mcq',
    correctOption: 'Create a shared whiteboard/text ETA check-in 30 minutes before arrival with agreed handoff ownership',
    explanation: 'A lightweight 30-minute ETA signal bridges the handoff blind spot cleanly so perishable produce moves straight into cold storage.',
    reasoningSteps: [
      'Diagnose the root gap: unshared arrival time vs expected 11 AM cutoff.',
      'Prefer simple real-time coordination over blame memos or cutting volunteer breaks.',
      'Assign clear receiving ownership at arrival.',
    ],
  },
  'lead-p37': {
    questionId: 'lead-p37',
    questionType: 'ordering',
    correctOption: 'Shared "ready" definition → Map dependencies → Publish single calendar/owners → Biweekly blocker syncs',
    correctOrder: [
      'Confirm one shared definition of "ready to see first patient" across all three leads',
      'Map every cross-team dependency (e.g., power outlets before desk setup, Wi-Fi before intake tablets)',
      'Publish one shared milestone calendar naming a single owner per handoff',
      'Run brief biweekly syncs focused strictly on blockers and cross-team handoffs until opening day',
    ],
    explanation: 'Alignment starts with shared success criteria, exposes upstream-downstream dependencies, creates one source of truth with owners, and maintains momentum with blocker-focused syncs.',
    reasoningSteps: [
      'Align on the exact finish line before sequencing work.',
      'Surface physical/digital handoff links across Facilities, IT, and Nursing.',
      'Assign single owners inside one visible calendar.',
      'Keep ongoing syncs tightly focused on handoff blockers.',
    ],
  },
  'lead-p38': {
    questionId: 'lead-p38',
    questionType: 'multi_select',
    correctOption: 'Support sign-off, internal FAQ readiness, and post-launch spike tracking',
    correctOptions: [
      'Include Support sign-off on customer-facing policy wording at least one week before launch',
      'Share an internal FAQ and edge-case escalation guide before the campaign goes live',
      'Run a quick post-launch check tracking ticket spikes against forecast',
    ],
    explanation: 'Early policy sign-off, frontline FAQ readiness, and post-launch ticket review keep Marketing promises matched to Support capacity.',
    reasoningSteps: [
      'Bring customer-facing Support into review before banners go live.',
      'Equip agents with edge-case answers prior to launch day.',
      'Measure real ticket impact afterward to calibrate future promos.',
    ],
  },
  'lead-p39': {
    questionId: 'lead-p39',
    questionType: 'situational_judgment',
    correctOption: 'Replace both conflicting silo bonuses with a shared north-star metric pairing on-time safe arrivals and pre-trip checks, co-owned by both leads',
    explanation: 'When incentives directly contradict each other, only realigning the shared outcome metric resolves the conflict sustainably.',
    reasoningSteps: [
      'Spot the systemic flaw: Dispatch wins on speed alone while Maintenance wins on zero road issues.',
      'Avoid dumping that contradiction onto frontline drivers.',
      'Tie both leads to one balanced outcome combining safety and reliability.',
    ],
  },
  'lead-p40': {
    questionId: 'lead-p40',
    questionType: 'short_written',
    correctOption: 'Frame the stalled cross-hub referrals neutrally, propose standardizing core shared fields while preserving space for needed local notes, and suggest piloting the draft with all three directors for feedback before rollout.',
    explanation: 'Cross-branch alignment succeeds when leaders solve shared client friction while inviting skeptical local leaders into co-design.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Frames the shared problem (stalled referrals or duplicate work) neutrally without blaming a hub',
        keywords: ['referral', 'duplicate', 'client', 'friction', 'stall', 'shared', 'consistent', 'form', 'data', 'branches', 'hubs'],
        weight: 35,
      },
      {
        label: 'Proposes a standardized core paired with local input/flexibility or pilot testing',
        keywords: ['core', 'standard', 'shared', 'local', 'pilot', 'test', 'flexibility', 'notes', 'addon', 'tailor', 'draft', 'combine'],
        weight: 35,
      },
      {
        label: 'Invites directors into a clear collaborative next step or feedback window',
        keywords: ['feedback', 'review', 'director', 'input', 'together', 'sync', 'meet', 'week', 'co-design', 'adjust', 'next step'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Avoid declaring one hub "right" and two "wrong."',
      'Standardize only what cross-hub referrals need while respecting genuine local context.',
      'Use a brief pilot and review window to build genuine buy-in.',
    ],
    uncertaintyNote: 'Alignment memos vary in wording. Automated scoring checks neutral problem framing, core+flex/pilot design, and collaborative next step.',
  },

  // ================= RISK-OWNERSHIP (p41 .. p45) =================
  'lead-p41': {
    questionId: 'lead-p41',
    questionType: 'scenario_mcq',
    correctOption: 'Assign one named technical owner to run a live switchover test during Friday setup and confirm sign-off time',
    explanation: 'Named ownership plus live rehearsal testing turns hopeful assumptions into verified stage readiness while fix time still exists.',
    reasoningSteps: [
      'Catch diffusion of responsibility ("team responsibility" means nobody owns it).',
      'Test live during Friday setup rather than trusting vendor assumptions.',
      'Lock a concrete sign-off timestamp well before Saturday night.',
    ],
  },
  'lead-p42': {
    questionId: 'lead-p42',
    questionType: 'multi_select',
    correctOption: 'Qualify a backup supplier, set a longer reorder trigger, and assign weekly lead-time monitoring',
    correctOptions: [
      'Qualify a secondary domestic supplier for a small backup run even if unit cost is slightly higher',
      'Set a clear inventory reorder trigger accounting for the longer delay buffer',
      'Assign one operations owner to monitor shipping lead times weekly and trigger the backup early',
    ],
    explanation: 'Backup capacity, realistic reorder buffers, and single-owner monitoring reduce single-supplier risk before roasting halts.',
    reasoningSteps: [
      'Eliminate single-point failure via a pre-qualified secondary supplier.',
      'Adjust reorder thresholds to match real 14-day port variability.',
      'Reject hiding risks from sales to preserve false optimism.',
    ],
  },
  'lead-p43': {
    questionId: 'lead-p43',
    questionType: 'situational_judgment',
    correctOption: 'Own the error openly with the client right away, propose honoring the quote or sharing a clear fair option, and add a two-line pre-approval checklist internally',
    explanation: 'Leaders own mistakes they signed off on, protect teammates who catch gaps early, and build simple safeguards against repeats.',
    reasoningSteps: [
      'Reject surprise billing, cutting food quality silently, or blaming the coordinator.',
      'Contact the client quickly with honest accountability and fair options.',
      'Install a tiny checklist safeguard for future quote approvals.',
    ],
  },
  'lead-p44': {
    questionId: 'lead-p44',
    questionType: 'ordering',
    correctOption: 'Quarantine samples → Investigate temperature curve → Notify sponsors factually → Log fix & threshold',
    correctOrder: [
      'Quarantine affected samples from active study use immediately until stability is verified',
      'Investigate the temperature curve and physical logs to determine exact drift duration and peak',
      'Notify the study sponsors and quality lead factually with affected lot counts and verification ETA',
      'Record the root-cause finding, sensor calibration fix, and updated alert threshold in the incident log',
    ],
    explanation: 'Containment prevents compromised samples from entering trials, log analysis establishes accurate facts, sponsors receive reliable updates, and preventive fixes harden monitoring.',
    reasoningSteps: [
      'Contain potential harm first (quarantine affected lots immediately).',
      'Establish exact duration and peak from data logs.',
      'Brief sponsors and QA with verified counts and ETA.',
      'Document root cause and tighten calibration/alerts.',
    ],
  },
  'lead-p45': {
    questionId: 'lead-p45',
    questionType: 'short_written',
    correctOption: 'Flag a concrete launch-day risk (such as riders missing unmarked temporary stops at rush hour), set a clear warning trigger (e.g., missed boards or >15-min delays), name an on-site owner (Transit Ops Lead), and define a fallback (staffed ambassador sign deployment + live alert blast).',
    explanation: 'Actionable pre-mortems pair a vivid failure mode with an observable trigger, named owner, and ready-to-run fallback.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Identifies a realistic detour failure mode (e.g., missed signage, bottleneck stop, wheelchair access)',
        keywords: ['sign', 'stop', 'confus', 'rider', 'delay', 'wheelchair', 'access', 'traffic', 'bottleneck', 'rush', 'miss', 'crowd'],
        weight: 35,
      },
      {
        label: 'States a measurable trigger/monitoring signal and named owner',
        keywords: ['trigger', 'if', 'minute', 'monitor', 'owner', 'lead', 'manager', 'supervisor', 'assign', 'exceed', 'complaint', 'threshold'],
        weight: 35,
      },
      {
        label: 'Provides a concrete mitigation or fallback action',
        keywords: ['fallback', 'backup', 'deploy', 'staff', 'ambassador', 'alert', 'shuttle', 'reroute', 'spare', 'switch', 'notify'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Pick one specific rush-hour failure point rather than vague worry.',
      'Tie activation to an unambiguous threshold plus named owner.',
      'Describe the immediate backup action ready to execute.',
    ],
    uncertaintyNote: 'Many valid transit risks fit this prompt. Automated checks verify a specific failure mode, trigger/owner, and concrete fallback.',
  },

  // ================= VISION-SETTING (p46 .. p50) =================
  'lead-p46': {
    questionId: 'lead-p46',
    questionType: 'scenario_mcq',
    correctOption: '"By next spring, pair 80 local high-school students with consistent mentors so at least 85% complete a career-readiness capstone they feel proud of."',
    explanation: 'Great visions paint a vivid human outcome paired with a concrete timeframe and measurable goal volunteers can rally behind.',
    reasoningSteps: [
      'Spot empty buzzwords ("synergistic, world-class") that guide zero real decisions.',
      'Connect effort directly to student growth and proud capstone outcomes.',
      'Anchor ambition to clear numbers (80 students, 85%, next spring).',
    ],
  },
  'lead-p47': {
    questionId: 'lead-p47',
    questionType: 'ordering',
    correctOption: 'Anchor "why" & values → Quarterly milestones → 6-week pilot → Scale with guidelines',
    correctOrder: [
      'Articulate the "why" and anchor the vision in preserving investigative depth in faster mobile formats',
      'Translate the vision into three clear quarterly milestones co-owned by desk editors',
      'Run a focused 6-week pilot on two beats with visible metrics and editorial autonomy',
      'Scale what works across beats while sharing reader feedback and refining editorial guidelines',
    ],
    explanation: 'Change visions stick when leaders protect core identity first, co-own concrete milestones second, prove value in a focused pilot third, and scale lessons fourth.',
    reasoningSteps: [
      'Address editors’ core fear first: digital-first preserves investigative quality.',
      'Convert big direction into tangible quarterly goals.',
      'De-risk the shift via a two-beat 6-week pilot.',
      'Roll out proven practices broadly with updated guidelines.',
    ],
  },
  'lead-p48': {
    questionId: 'lead-p48',
    questionType: 'multi_select',
    correctOption: 'Outcome targets, explicit Year-1 non-goals, and quarterly review checkpoints',
    correctOptions: [
      'Concrete outcome targets (e.g., cut single-use cafeteria trays 60% by Year 2)',
      'Explicit non-goals or phased trade-offs so teams know what NOT to tackle in Year 1',
      'A quarterly review checkpoint allowing clubs and staff to adjust based on real waste audits',
    ],
    explanation: 'Measurable targets, clear boundaries on what waits, and scheduled check-ins convert a broad sustainability charter into real campus action.',
    reasoningSteps: [
      'Require observable metrics tied to realistic timelines.',
      'Include explicit non-goals to prevent scattering effort.',
      'Exclude unfunded multi-department promises with no owner.',
    ],
  },
  'lead-p49': {
    questionId: 'lead-p49',
    questionType: 'situational_judgment',
    correctOption: 'Connect the check directly to the clinic’s core promise—earning vulnerable patients’ trust with their private stories—and ask staff to help streamline clunky screens',
    explanation: 'Tying rules to human trust motivates genuine ownership, while inviting workflow feedback respects frontline reality.',
    reasoningSteps: [
      'Move past compliance threats toward shared patient-care purpose.',
      'Keep the safeguard firm—never wink at skipping privacy steps.',
      'Invite staff input on reducing unnecessary click friction.',
    ],
  },
  'lead-p50': {
    questionId: 'lead-p50',
    questionType: 'short_written',
    correctOption: 'Tie accessibility directly to reaching every family in our mission rather than treating it as overhead, propose proving impact through the $35k Year-1 phase (digital + top 2 centers) before committing Year 2, and candidly note one expansion initiative paced slightly slower in exchange.',
    explanation: 'Skeptical boards back multi-year investments when leaders pair mission purpose, phased proof points, and transparent trade-offs.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Connects accessibility directly to core mission, reach, or inclusion impact',
        keywords: ['mission', 'include', 'inclusion', 'reach', 'families', 'access', 'everyone', 'community', 'serve', 'barrier', 'core', 'values'],
        weight: 35,
      },
      {
        label: 'Presents a concrete phased Year-1 milestone or measurable target',
        keywords: ['year 1', 'phase', '35k', '35,000', 'top 2', 'two sites', 'digital', 'pilot', 'milestone', 'prove', 'audit', 'measure'],
        weight: 35,
      },
      {
        label: 'Acknowledges the real budget/priority trade-off candidly',
        keywords: ['trade-off', 'slow', 'defer', 'cost', 'budget', 'balance', 'pace', 'in exchange', '80k', '80,000', 'short-term', 'honest'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Anchor the pitch in mission reach—who is currently left out?',
      'Lower perceived risk with a measurable $35k Year-1 phase before Year 2.',
      'Earn board credibility by acknowledging the pacing trade-off honestly.',
    ],
    uncertaintyNote: 'Persuasive board pitches vary widely. Automated checks verify mission link, phased Year-1 milestone, and candid trade-off.',
  },
};
