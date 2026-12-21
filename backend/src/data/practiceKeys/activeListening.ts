import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Server-side authoritative answer keys for Active Listening (al-q1..al-q5 + al-p01..al-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const ACTIVE_LISTENING_ALL_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= DIAGNOSTIC (al-q1 .. al-q5) =================
  'al-q1': {
    questionId: 'al-q1',
    questionType: 'scenario_mcq',
    correctOption:
      '"So you want to confirm whether yesterday\'s refill matches the updated dose your doctor prescribed on Tuesday — did I get that right?"',
    explanation:
      'Restating the patient\'s exact worry in plain words and asking for confirmation prevents dosage mix-ups before touching the chart.',
    reasoningSteps: [
      'Spot the core concern linking Tuesday\'s dose change to yesterday\'s refill.',
      'Reject responses that dismiss the worry or defend the system defensively.',
      'Close with a brief accuracy check inviting correction if anything was missed.',
    ],
    partialOptions: {
      '"Are you sure it was the blue pill and not the cholesterol tablet?"':
        'Checks a specific detail, yet skips confirming the patient\'s core concern about the dose change first.',
    },
  },
  'al-q2': {
    questionId: 'al-q2',
    questionType: 'situational_judgment',
    correctOption:
      '"Which section or chart feels hardest to scan first when someone sees it for the first time?"',
    explanation:
      'An open question anchored to first-glance experience unpacks vague feedback like "crowded" before anyone guesses layout changes.',
    reasoningSteps: [
      'Recognize "crowded" is ambiguous and could mean density, hierarchy, or labels.',
      'Avoid pitching specific fixes (deleting charts, dark mode) or getting defensive.',
      'Ask an open question targeting where a first-time reviewer loses clarity.',
    ],
  },
  'al-q3': {
    questionId: 'al-q3',
    questionType: 'multi_select',
    correctOption: 'Track flat tone vs. baseline, quick "it\'s fine" after extra load, and camera-off shift',
    correctOptions: [
      'The contrast between her usual engaged tone and today\'s flat delivery',
      'Saying "it\'s fine" right after accepting extra high-risk work with no questions',
      'Turning her camera off immediately after agreeing to take on the migration',
    ],
    explanation:
      'Reliable active listening tracks observable shifts against a person\'s baseline rather than leaping to unproven assumptions like quitting.',
    reasoningSteps: [
      'Compare Maya\'s flat delivery and withdrawal against her usual engaged baseline.',
      'Note the timing right after taking on extra high-risk work at 95% workload.',
      'Exclude mind-reading conclusions ("intends to quit") not supported by evidence.',
    ],
  },
  'al-q4': {
    questionId: 'al-q4',
    questionType: 'ordering',
    correctOption:
      'Let parent finish → Validate frustration → Summarize clinic error neutrally → Offer rebooking choice',
    correctOrder: [
      'Pause and let the parent finish explaining how hard it was to get here without interrupting',
      'Validate the frustration and exhaustion of traveling with a sick child only to hit a scheduling mix-up',
      'Summarize the clinic error clearly without blaming the parent or making excuses',
      'Ask whether a same-day nurse triage slot or an early morning opening works better for them',
    ],
    explanation:
      'Parents under stress hear logistics best only after getting uninterrupted space, genuine empathy, and an honest summary of what went wrong.',
    reasoningSteps: [
      'Give uninterrupted floor time before speaking.',
      'Validate the physical and emotional toll of traveling with a sick toddler.',
      'Own the scheduling mistake neutrally without excuses or blame.',
      'End with a choice so the parent regains control over rebooking.',
    ],
  },
  'al-q5': {
    questionId: 'al-q5',
    questionType: 'short_written',
    correctOption:
      'Neutral closing synthesis naming Elena\'s rain risk, Marcus\'s foot traffic/space concern, and Priya\'s 3 PM rack-haul limit, setting a single venue decision cutoff, and inviting confirmation.',
    explanation:
      'High-stakes synthesis preserves every speaker\'s constraint fairly, anchors action to a clear cutoff time, and checks for accuracy before the room disperses.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Reflects all three stakeholder concerns',
        keywords: ['rain', 'weather', 'indoor', 'traffic', 'space', 'volunteer', 'rack', 'haul', 'move', 'twice', '3 pm', '3pm', 'elena', 'marcus', 'priya'],
        weight: 40,
      },
      {
        label: 'Proposes concrete decision checkpoint or cutoff',
        keywords: ['decide', 'decision', 'call', 'cutoff', 'deadline', 'before', 'checkpoint', 'check', 'final', 'forecast', 'noon', '2 pm', '2pm', '3 pm', '3pm', 'time', 'once'],
        weight: 30,
      },
      {
        label: 'Invites group confirmation',
        keywords: ['right', 'miss', 'confirm', 'agree', 'sound', 'capture', 'fair', 'accurate', 'anything else', 'else', 'everyone'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Summarize all three competing needs neutrally without favoring one speaker.',
      'Propose a clear time cutoff before setup so volunteers only move racks once.',
      'Close with an accuracy check inviting anyone to flag missed constraints.',
    ],
    uncertaintyNote:
      'Automated rubric feedback verifies coverage of the three constraints, a decision checkpoint, and confirmation language. Many strong phrasings work, so treat this as coaching feedback.',
  },

  // ================= PARAPHRASING (al-p01 .. al-p10) =================
  'al-p01': {
    questionId: 'al-p01',
    questionType: 'scenario_mcq',
    correctOption:
      '"Sounds like late voice chats on Monday and Wednesday nights are making it hard to sleep before your 8 AM lab quizzes — is that right?"',
    explanation:
      'Reflecting the specific nights and sleep impact shows care without exaggerating the roommate\'s request or brushing it off.',
    reasoningSteps: [
      'Connect Tuesday/Thursday 8 AM quizzes to the preceding Monday/Wednesday nights accurately.',
      'Avoid distorting a specific request into "stop playing completely."',
      'End with a brief confirmation question before proposing solutions.',
    ],
    partialOptions: {
      '"I\'ll try to be quieter, though my friends are usually pretty loud anyway."':
        'Offers goodwill, yet hedges responsibility and skips confirming the exact nights.',
    },
  },
  'al-p02': {
    questionId: 'al-p02',
    questionType: 'situational_judgment',
    correctOption:
      '"Got it — your new password works on mobile, and the lock-out only happens when signing into the VPN on your laptop. Did I catch that correctly?"',
    explanation:
      'Mirroring the working versus failing condition saves troubleshooting time and reassures the intern you actually listened.',
    reasoningSteps: [
      'Preserve the diagnostic contrast (mobile works vs. laptop VPN fails).',
      'Avoid blaming typos or reinstalling software before checking the shared facts.',
      'Invite confirmation before moving into troubleshooting.',
    ],
  },
  'al-p03': {
    questionId: 'al-p03',
    questionType: 'multi_select',
    correctOption: 'Confirm peanut-free, egg-free portion, standard vanilla remainder, and separate labels',
    correctOptions: [
      'Some cupcakes must avoid peanuts and at least a portion needs to be egg-free',
      'Standard vanilla cupcakes are fine for the remaining guests',
      'All boxes or trays should carry separate allergen labels',
    ],
    explanation:
      'Accurate paraphrasing echoes only facts the speaker actually stated and never invents unverified safety certifications.',
    reasoningSteps: [
      'Include both allergen requirements (peanut and egg-free portion).',
      'Preserve the standard vanilla preference and separate labeling instruction.',
      'Reject adding a gluten-free claim the customer never asked for.',
    ],
  },
  'al-p04': {
    questionId: 'al-p04',
    questionType: 'ordering',
    correctOption:
      'Listen to chart example → Restate outlier filtering → Note prior color mismatch → Check extra preprocessing',
    correctOrder: [
      'Listen through the advisor\'s full example of a problem chart without interrupting',
      'Restate the specific definition you heard: filtering power-flicker outliers before graphing',
      'Note briefly that previous effort focused on styling colors so both sides share context',
      'Check whether any other preprocessing steps like unit conversion belong in "cleaning"',
    ],
    explanation:
      'Good alignment starts by hearing the concrete example in full, mirroring the core definition, briefly reconciling past effort, and checking for hidden extras.',
    reasoningSteps: [
      'Hear the full example before speaking so no detail is cut short.',
      'State the advisor\'s actual meaning ("removing outlier drops") in your own words.',
      'Clarify why prior work went to colors without sounding defensive.',
      'Ask if related preprocessing steps are also expected.',
    ],
  },
  'al-p05': {
    questionId: 'al-p05',
    questionType: 'short_written',
    correctOption:
      'Balanced paraphrase noting the student accepts the two-hour finals cap, feels frustrated being removed when the next slot is unbooked, and checks accuracy.',
    explanation:
      'Preserving both agreement and objection shows genuine listening instead of flattening nuanced feedback into a simple complaint.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Acknowledges acceptance of 2-hour cap',
        keywords: ['two-hour', '2-hour', 'two hour', '2 hour', 'cap', 'limit', 'finals', 'makes sense', 'understand', 'okay with', 'fine with', 'accept'],
        weight: 35,
      },
      {
        label: 'Captures frustration over empty next slot',
        keywords: ['kick', 'boot', 'leave', 'presentation', 'empty', 'unbooked', 'nobody', 'next slot', 'grace', 'frustrat', 'bug', 'unused'],
        weight: 35,
      },
      {
        label: 'Ends with accuracy check',
        keywords: ['right', 'correct', 'accurate', 'fair', 'capture', 'sound', 'miss', 'did i'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Mirror what the student agrees with (the finals cap makes sense).',
      'Reflect the exact pain point (losing the room when the next slot is empty).',
      'Close by asking if you summarized their point accurately.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for balanced acknowledgment, exact pain point, and confirmation wording.',
  },
  'al-p06': {
    questionId: 'al-p06',
    questionType: 'scenario_mcq',
    correctOption:
      '"So after a surprise expense throws off the chart, seeing it makes you avoid the app for a few weeks — is that fair to say?"',
    explanation:
      'Sticking strictly to the user\'s own cause-and-effect chain yields trustworthy UX insights without biasing them toward your feature ideas.',
    reasoningSteps: [
      'Trace the participant\'s stated cycle: surprise bill → blown chart → 3-week avoidance.',
      'Reject options that pitch features ("AI auto-balancer"), judge habits, or invent color complaints.',
      'Ask neutrally whether the summary fits their experience.',
    ],
  },
  'al-p07': {
    questionId: 'al-p07',
    questionType: 'situational_judgment',
    correctOption:
      '"So the issue shows up specifically when braking downhill after wet weather, with a brief spongy feel before the brakes catch — did I miss anything?"',
    explanation:
      'Capturing exact qualifying conditions and pedal sensation ensures the mechanic inspects the real symptom without dismissing safety concerns.',
    reasoningSteps: [
      'Include the qualifier ("downhill after wet weather") and the exact feel ("spongy before gripping").',
      'Avoid guessing repairs or dismissing brake symptoms before inspection.',
      'Ask for any missed detail before writing the ticket.',
    ],
  },
  'al-p08': {
    questionId: 'al-p08',
    questionType: 'multi_select',
    correctOption: 'Reflect openness to banner, exact regulator condition, and ask to confirm accuracy',
    correctOptions: [
      '"You\'re open to running the referral banner once eligibility terms sit clearly alongside the claim."',
      '"The core risk is using \'guaranteed cash\' without adjacent eligibility details that satisfy regulator audits."',
      '"Did I capture both your openness to the banner and the exact wording condition accurately?"',
    ],
    explanation:
      'Non-defensive paraphrasing preserves what a stakeholder supports alongside the specific constraint blocking sign-off.',
    reasoningSteps: [
      'Echo Legal\'s stated intent (open to running the banner).',
      'State the exact compliance risk ("guaranteed cash" without adjacent eligibility rules).',
      'Exclude exaggerated statements claiming the whole campaign was rejected.',
    ],
  },
  'al-p09': {
    questionId: 'al-p09',
    questionType: 'ordering',
    correctOption:
      'Affirm workshop praise → State retention condition → Distinguish attendance vs. retention → Invite confirmation',
    correctOrder: [
      'Acknowledge the positive momentum they endorsed: weekend workshops and attendance growth',
      'State the renewal condition precisely: stronger metrics showing skills stick over time',
      'Distinguish clearly that expanding attendance alone will not satisfy next year\'s review',
      'Invite confirmation so the funder can clarify what counts as strong retention evidence',
    ],
    explanation:
      'Executive paraphrasing confirms the affirmed strengths first, isolates the binding condition, separates activity from outcome, and invites crisp clarification.',
    reasoningSteps: [
      'Begin with what the funder praised so positive alignment is clear.',
      'Pinpoint the exact renewal requirement (retention metrics).',
      'Clarify explicitly that growth in headcount alone won\'t cover the gap.',
      'Close by asking what evidence would satisfy their retention bar.',
    ],
  },
  'al-p10': {
    questionId: 'al-p10',
    questionType: 'short_written',
    correctOption:
      'Calm paraphrase translating the outburst into the operational concern (unannounced table-map edits causing check-in backups) and asking to align on shared updates.',
    explanation:
      'Defusing heated language works best when you stay steady, ignore personal barbs, name the real operational impact, and verify the teamwork norm needed.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Stays calm and non-defensive',
        keywords: ['hear', 'understand', 'frustrat', 'stress', 'fair', 'sorry', 'want to', 'make sense', 'step back', 'appreciate'],
        weight: 30,
      },
      {
        label: 'Names layout changes and check-in backup impact',
        keywords: ['table', 'map', 'layout', 'registr', 'check-in', 'line', 'back', 'change', 'solo', 'own', 'update', 'notice', 'loop'],
        weight: 40,
      },
      {
        label: 'Checks in on aligning together going forward',
        keywords: ['together', 'before', 'align', 'confirm', 'right', 'agree', 'process', 'going forward', 'next', 'share', 'check'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Lower the temperature by refusing to argue over "never."',
      'Reflect the specific operational pain (layout edits causing registration bottlenecks).',
      'Ask to confirm how to coordinate future changes together.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for calm tone, operational accuracy, and forward alignment.',
  },

  // ================= CLARIFYING QUESTIONS (al-p11 .. al-p20) =================
  'al-p11': {
    questionId: 'al-p11',
    questionType: 'scenario_mcq',
    correctOption:
      '"Which meals or ingredients are students asking for most — for example, salads, warm grain bowls, or lower-sugar snacks?"',
    explanation:
      'Offering neutral examples opens up what "healthier" means concretely without jumping to price hikes or menu cuts.',
    reasoningSteps: [
      'Notice "healthier" means different things to different students.',
      'Avoid leading yes/no questions tied to removing pizza or raising prices.',
      'Invite concrete examples students actually want to eat.',
    ],
  },
  'al-p12': {
    questionId: 'al-p12',
    questionType: 'situational_judgment',
    correctOption:
      '"Happy to adjust Option B — when you say \'warmer,\' are you picturing friendlier colors, softer curves in the lettering, or something else?"',
    explanation:
      'Unpacking a subjective word like "warmer" with open possibilities saves wasted revision rounds while keeping the client in the driver\'s seat.',
    reasoningSteps: [
      'Recognize subjective design words need concrete visual anchors.',
      'Include "or something else" so the client isn\'t boxed into your two guesses.',
      'Hold off redesigning until the direction is clear.',
    ],
    partialOptions: {
      '"Should I just start over and send three brand-new logos?"':
        'Respectful of client taste, yet skips clarifying a focused tweak on Option B.',
    },
  },
  'al-p13': {
    questionId: 'al-p13',
    questionType: 'multi_select',
    correctOption: 'Ask learner to walk through first branch, name fuzziest step, and locate last confident example',
    correctOptions: [
      '"Walk me through how you would start drawing the very first branch."',
      '"Which part feels fuzziest — setting up the labels, multiplying along branches, or adding outcomes?"',
      '"Show me the last example where you felt confident before getting stuck."',
    ],
    explanation:
      'Supportive clarifying questions isolate the exact breakdown step while keeping the student comfortable sharing where they got lost.',
    reasoningSteps: [
      'Invite the student to demonstrate thinking safely.',
      'Break the multi-step concept into clear stages to pinpoint confusion.',
      'Reject shaming questions that assume laziness.',
    ],
  },
  'al-p14': {
    questionId: 'al-p14',
    questionType: 'ordering',
    correctOption:
      'Thank for early flag → Ask timing & duration → Compare neighboring plots → Check alternative causes',
    correctOrder: [
      'Thank them for flagging the issue early before the plants fail',
      'Ask what time of day and how long they have noticed the yellowing beds',
      'Ask what the other plot holders noticed on the same irrigation line',
      'Check if clogged nozzles, shade changes, or soil compaction could also be involved',
    ],
    explanation:
      'Effective fact-finding begins warmly, collects direct observations, broadens to shared context, and only then tests alternative hypotheses.',
    reasoningSteps: [
      'Appreciate the neighbor speaking up early.',
      'Gather concrete facts about when and how long yellowing appeared.',
      'Compare across other beds sharing the same line.',
      'Explore non-timer causes before altering everyone\'s schedule.',
    ],
  },
  'al-p15': {
    questionId: 'al-p15',
    questionType: 'short_written',
    correctOption:
      'Curiously worded clarifying questions asking about target meeting time/slide count and which core messages must stay vs. move to appendix.',
    explanation:
      'Turning "make it tighter" into concrete time limits and priority trade-offs prevents guesswork and extra rounds of rewrites.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Asks about slide count or time limit',
        keywords: ['slide', 'minute', 'time', 'length', 'long', 'target', 'how many', 'short', 'cap', 'trim', 'cut'],
        weight: 35,
      },
      {
        label: 'Clarifies priority sections vs. appendix',
        keywords: ['keep', 'stay', 'must', 'core', 'priority', 'appendix', 'move', 'focus', 'message', 'takeaway', 'section', 'important'],
        weight: 35,
      },
      {
        label: 'Uses open, audience-focused tone',
        keywords: ['client', 'audience', 'goal', 'want', 'should', 'what', 'which', 'help', 'prefer', 'expect'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Pin down hard constraints (minutes or target slide count).',
      'Ask which core decision/story must stay visible versus moving to appendix.',
      'Phrase every prompt neutrally around the client\'s goal.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for time/length constraints, priority clarification, and open phrasing.',
  },
  'al-p16': {
    questionId: 'al-p16',
    questionType: 'scenario_mcq',
    correctOption:
      '"What did you expect to see or happen right after taking the photo?"',
    explanation:
      'Asking about expectations uncovers the user\'s mental model without planting solutions or criticizing how they used the screen.',
    reasoningSteps: [
      'Spot leading phrases in distractors ("green Encrypted badge", "too small").',
      'Reject defensive nudging ("why didn\'t you just tap Next?").',
      'Select the open prompt inviting Grace\'s own expectations.',
    ],
  },
  'al-p17': {
    questionId: 'al-p17',
    questionType: 'situational_judgment',
    correctOption:
      '"Can you describe what \'weird\' felt like — for example, sharp pain, tightness, or instability — and when during the stretch it showed up?"',
    explanation:
      'Unpacking vague physical cues into sensation type and exact timing protects patient safety without dismissing discomfort.',
    reasoningSteps: [
      'Clarify sensation quality (sharp, tight, unstable) because each implies different risk.',
      'Ask when in the motion it appears to give the PT actionable data.',
      'Avoid normalizing unexamined pain or blaming warm-up habits.',
    ],
  },
  'al-p18': {
    questionId: 'al-p18',
    questionType: 'multi_select',
    correctOption: 'Clarify exact export/workaround, real external deadline, and blocked user count',
    correctOptions: [
      '"Which specific export fails, and is there a manual workaround they can use today?"',
      '"What exact milestone or deadline creates the pressure — an executive demo, billing close, or audit?"',
      '"How many users at Acme are currently blocked by this bug?"',
    ],
    explanation:
      'Structured triage clarifies blast radius, workaround viability, and real external deadlines instead of escalating blame.',
    reasoningSteps: [
      'Determine whether an immediate workaround buys time.',
      'Identify the true external event driving urgency.',
      'Count affected users and reject blaming Sales for earlier promises.',
    ],
  },
  'al-p19': {
    questionId: 'al-p19',
    questionType: 'ordering',
    correctOption:
      'Open impression → Specific minute/segment → Recent format changes → Compare drop-off to event',
    correctOrder: [
      'Ask what stood out most to them when listening back to those three episodes',
      'Confirm which specific minute or segment felt noticeably different from earlier shows',
      'Check whether the intro length, audio levels, or guest pacing changed recently',
      'Compare drop-off timestamps against the exact moment the ad read or topic pivot starts',
    ],
    explanation:
      'Funnel questioning starts wide so you don\'t bias the speaker, narrows to a specific segment, tests recent changes, and checks concrete timestamp alignment.',
    reasoningSteps: [
      'Open with the co-host\'s unfiltered impression.',
      'Narrow down to the specific segment or minute.',
      'Explore concrete production changes that could explain the shift.',
      'Cross-check listener drop-off data against exact show events.',
    ],
  },
  'al-p20': {
    questionId: 'al-p20',
    questionType: 'short_written',
    correctOption:
      'Respectful clarifying questions asking about concrete day-to-day preferences (quiet hours, guests, chores, pets, schedules) to improve screening before July 1.',
    explanation:
      'Warm, specific questions turn vague phrases like "chill" into practical criteria without accusing the roommate of being unfair.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Uses curious, non-judgmental framing',
        keywords: ['help', 'screen', 'match', 'better', 'save time', 'want', 'make sure', 'comfort', 'important', 'curious', 'prefer', 'avoid'],
        weight: 30,
      },
      {
        label: 'Asks about concrete living criteria',
        keywords: ['noise', 'quiet', 'hour', 'sleep', 'schedule', 'guest', 'clean', 'chore', 'pet', 'smoke', 'cook', 'routine', 'lifestyle', 'deal-breaker', 'dealbreaker'],
        weight: 40,
      },
      {
        label: 'Connects criteria to July 1 lease handover',
        keywords: ['july', 'applicant', 'tour', 'lease', 'handover', 'move', 'next', 'find', 'who', 'fit', 'reject', 'two'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Frame the question around helping find a great fit smoothly.',
      'Offer everyday living examples (noise, guests, chores, pets, schedule).',
      'Connect back to screening future applicants before July 1.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for supportive framing, concrete lifestyle criteria, and tie-in to the lease handover.',
  },

  // ================= NONVERBAL CUES (al-p21 .. al-p30) =================
  'al-p21': {
    questionId: 'al-p21',
    questionType: 'scenario_mcq',
    correctOption:
      'Place the phone face down out of sight, uncross your arms, face her squarely, and maintain relaxed eye contact.',
    explanation:
      'Visible attention lowers hesitation quickly; open posture and removing phone distractions show the speaker has your full focus.',
    reasoningSteps: [
      'Remove the notification distraction completely instead of pretending to multitask.',
      'Open posture (uncrossed arms, facing squarely) signals approachability.',
      'Relaxed eye contact beats rigid staring or typing behind a laptop screen.',
    ],
  },
  'al-p22': {
    questionId: 'al-p22',
    questionType: 'situational_judgment',
    correctOption:
      '"It sounds like it\'s been a long travel day — I do have a quieter room down the hall that takes one extra minute to prep if you\'d prefer."',
    explanation:
      'Warmly honoring her fatigue and offering a quiet option lets the guest reconsider without feeling awkward or challenged.',
    reasoningSteps: [
      'Read the mismatch between polite words ("elevator is fine") and nonverbal exhaustion.',
      'Avoid putting her on the spot ("you said it was fine").',
      'Offer a concrete, low-friction alternative with empathy.',
    ],
  },
  'al-p23': {
    questionId: 'al-p23',
    questionType: 'multi_select',
    correctOption: 'Close extra tabs, nod/react briefly, and leave a 1–2 second pause after speakers finish',
    correctOptions: [
      'Closing unrelated browser tabs and looking near the webcam while someone speaks',
      'Using occasional brief nods or a thumbs-up reaction to signal you are tracking their point',
      'Leaving a calm 1–2 second pause after someone finishes before jumping in',
    ],
    explanation:
      'On video calls, visible focus, subtle affirmation, and intentional pauses prevent talking over quieter teammates.',
    reasoningSteps: [
      'Look near the webcam and drop distractions so speakers feel seen.',
      'Give gentle visual encouragement while they share early ideas.',
      'Account for call latency with calm pauses; never interrupt mid-thought.',
    ],
  },
  'al-p24': {
    questionId: 'al-p24',
    questionType: 'ordering',
    correctOption:
      'Notice neutrally → Focus on substance → Ask preferences privately → Offer written option',
    correctOrder: [
      'Notice the pattern neutrally without labeling it dishonesty or lack of confidence',
      'Focus listening effort on the clarity and substance of the analyst\'s ideas',
      'Ask privately about communication preferences (pause time, Q&A style) as part of normal onboarding',
      'Offer a comfortable written or chat follow-up option if extra reflection time helps them contribute',
    ],
    explanation:
      'Cultural humility suspends assumptions about eye contact and pause length, listens to substance first, and adapts collaboratively.',
    reasoningSteps: [
      'Suspend judgment instead of applying a single cultural stereotype.',
      'Judge contribution by clarity and substance rather than gaze.',
      'Ask privately about preferences without singling them out publicly.',
      'Offer flexible participation options if helpful.',
    ],
  },
  'al-p25': {
    questionId: 'al-p25',
    questionType: 'short_written',
    correctOption:
      'Gentle private check-in naming the observable cue (clipped tone / re-checking clipboard / stepping back) without diagnosing feelings, offering safe space to flag cue readiness or safety concerns.',
    explanation:
      'Effective check-ins stick to observable cues, stay private, and make speaking up about safety feel easy and respected.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Names concrete observable cue',
        keywords: ['tone', 'voice', 'clipboard', 'check', 'pause', 'quick', 'step', 'hesitat', 'fast', 'quiet', 'rushed', 'notice', 'sound'],
        weight: 35,
      },
      {
        label: 'Avoids diagnosing or accusing',
        keywords: ['private', 'aside', 'one-on-one', 'quick chat', 'check in', 'no pressure', 'just wanted', 'want to make sure', 'okay', 'comfortable'],
        weight: 30,
      },
      {
        label: 'Invites honest safety/readiness input',
        keywords: ['safe', 'ready', 'concern', 'support', 'adjust', 'stunt', 'cue', 'change', 'honest', 'help', 'question', 'risk', 'timing'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Pull Benji aside privately rather than questioning him in front of the cast.',
      'Anchor on observable behavior rather than guessing his emotion.',
      'Invite honest feedback on timing, support, or safety without pressure.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for concrete cue observation, respectful phrasing, and safe invitation to share.',
  },
  'al-p26': {
    questionId: 'al-p26',
    questionType: 'scenario_mcq',
    correctOption:
      '"I\'m noticing quiet and some thoughtful glances — let\'s take two minutes so folks can flag any scheduling bumps, or message me privately afterward."',
    explanation:
      'Naming the quiet warmly and offering both live and private channels lowers social risk so real concerns surface before rollout.',
    reasoningSteps: [
      'Never mistake silence and tense glances for enthusiastic buy-in.',
      'Avoid scolding or pressuring reluctant speakers publicly.',
      'Give both immediate space and a private path to respond.',
    ],
  },
  'al-p27': {
    questionId: 'al-p27',
    questionType: 'situational_judgment',
    correctOption:
      '"Let me slow down and give you the exact fee range upfront — X-rays are optional until the dentist explains them, and we\'ll confirm cost before anything happens."',
    explanation:
      'Slowing your own pace and removing surprise costs addresses the likely stress behind the patient\'s sudden vocal spike.',
    reasoningSteps: [
      'Notice faster, louder speech right after mentioning extra fees.',
      'Lower tension by slowing cadence rather than reprimanding interruptions.',
      'Offer transparent pricing and consent reassurance.',
    ],
  },
  'al-p28': {
    questionId: 'al-p28',
    questionType: 'multi_select',
    correctOption: 'Ask gently about load-test risk, notice lukewarm phrasing, and check afterward privately',
    correctOptions: [
      'Pausing and saying, "It sounded like you hesitated on skipping load testing — what risks are on your mind?"',
      'Noticing the gap between lukewarm words ("I guess") and a high-stakes launch decision',
      'Checking afterward whether she has another hard stop or deeper technical concern to discuss',
    ],
    explanation:
      'Disciplined listeners treat body language as a prompt to verify gently — never as proof to stamp onto public emails.',
    reasoningSteps: [
      'Notice the mismatch between lukewarm words and risky launch scope.',
      'Invite her actual concern openly and follow up privately if timing was tight.',
      'Reject putting an unverified assumption into the written summary.',
    ],
  },
  'al-p29': {
    questionId: 'al-p29',
    questionType: 'ordering',
    correctOption:
      'Pause task assignment → Invite private 1:1 → Name mismatch neutrally → Co-create realistic role',
    correctOrder: [
      'Pause before locking her name onto task assignments right after the call',
      'Hold space in a private 1:1 chat rather than calling out the mismatch in the group huddle',
      'Acknowledge neutrally that enthusiasm in chat looked different from hesitation on the call and ask how she truly feels',
      'Co-create a realistic scope or role that matches her actual capacity and comfort',
    ],
    explanation:
      'Checking mismatch privately before finalizing ownership protects psychological safety and prevents reluctant commitments that stall later.',
    reasoningSteps: [
      'Hold off assigning ownership until hesitation is understood.',
      'Move the check-in private so she feels safe speaking candidly.',
      'Describe both observations neutrally without accusation.',
      'End by shaping a realistic role together.',
    ],
  },
  'al-p30': {
    questionId: 'al-p30',
    questionType: 'short_written',
    correctOption:
      'Compassionate response normalizing that discharge info is heavy, slowing down with a written/visual aid, and inviting a gentle teach-back walkthrough of the first morning dose.',
    explanation:
      'Under stress, rapid nodding hides overload. Slowing down with clear written support and non-shaming teach-back keeps patients safe.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Normalizes overwhelm without shaming',
        keywords: ['lot', 'much', 'overwhelm', 'normal', 'absorb', 'remember', 'stress', 'heavy', 'easy to miss', 'okay', 'no rush', 'slow down'],
        weight: 35,
      },
      {
        label: 'Offers clear pacing or written/visual aid',
        keywords: ['write', 'written', 'card', 'chart', 'sheet', 'list', 'step by step', 'one at a time', 'together', 'color', 'note', 'schedule'],
        weight: 30,
      },
      {
        label: 'Uses gentle teach-back check',
        keywords: ['walk', 'morning', 'show', 'explain back', 'own words', 'practice', 'double-check', 'review', 'first dose', 'make sure', 'clear'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Reassure the caregiver that three new prescriptions are tough to memorize verbally.',
      'Provide written visual steps and slow your speaking speed.',
      'Invite a warm teach-back walkthrough of tomorrow morning\'s dose.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for non-shaming validation, visual/pacing adjustment, and collaborative teach-back.',
  },

  // ================= EMPATHY & VALIDATION (al-p31 .. al-p40) =================
  'al-p31': {
    questionId: 'al-p31',
    questionType: 'scenario_mcq',
    correctOption:
      '"That sounds really painful — freezing when you know the material is awful, especially after all the prep you put in. I\'m here if you want to vent."',
    explanation:
      'True validation sits with the hurt and honors effort instead of tossing silver linings or rushing into study homework.',
    reasoningSteps: [
      'Name the specific sting (freezing despite preparing hard).',
      'Skip "at least..." comparisons and premature problem-solving.',
      'Offer calm presence without forcing immediate optimism.',
    ],
  },
  'al-p32': {
    questionId: 'al-p32',
    questionType: 'situational_judgment',
    correctOption:
      '"You put so much care and weekend time into that volcano — it makes total sense to feel really disappointed right now."',
    explanation:
      'Honoring Leo\'s effort and naming disappointment validates his real feelings honestly without inventing promises you cannot guarantee.',
    reasoningSteps: [
      'Connect the sadness directly to three weekends of proud effort.',
      'Reject dismissing his feelings or inventing unconfirmed rescheduling promises.',
      'Give honest warmth that fits a real moment of loss.',
    ],
  },
  'al-p33': {
    questionId: 'al-p33',
    questionType: 'multi_select',
    correctOption: 'Name missed birthday impact, validate disappointment, and thank customer while checking scan',
    correctOptions: [
      '"I\'m really sorry this missed her birthday — waiting on a gift that matters and coming up empty-handed is genuinely frustrating."',
      '"I understand how disappointing that delay must feel, and I want to help fix this right now."',
      '"Thank you for sharing how important this gift is — let me check the exact scan location immediately."',
    ],
    explanation:
      'Warm support names what matters emotionally to the customer before moving promptly to action — skipping cold liability disclaimers.',
    reasoningSteps: [
      'Acknowledge the personal meaning of a missed birthday gift.',
      'Pair empathy with immediate, helpful investigation.',
      'Exclude cold policy disclaimers that sound defensive.',
    ],
  },
  'al-p34': {
    questionId: 'al-p34',
    questionType: 'ordering',
    correctOption:
      'Honor care & effort → Validate guilt naturally → Reframe rest as sustainable → Ask restorative handoff',
    correctOrder: [
      'Acknowledge how much she cares about the neighborhood and how heavy carrying three drives in a row has been',
      'Validate that feeling torn or guilty is completely natural for someone so committed',
      'Reassure her that taking a pause protects long-term energy rather than letting people down',
      'Ask what kind of smaller handoff or break would actually feel restorative next month',
    ],
    explanation:
      'Supporting a burned-out contributor starts by honoring their dedication, normalizing guilt, reframing boundaries kindly, and restoring agency over rest.',
    reasoningSteps: [
      'See the weight of three consecutive drives first.',
      'Normalize guilt instead of saying "don\'t feel guilty."',
      'Reframe stepping back as protecting future sustainability.',
      'Invite her to shape a doable handoff or pause.',
    ],
  },
  'al-p35': {
    questionId: 'al-p35',
    questionType: 'short_written',
    correctOption:
      'Empathetic note validating three weeks of commute frustration without endorsing the claim that staff don\'t care, bridging to concrete detour/schedule follow-up.',
    explanation:
      'You can validate genuine disruption fully without throwing coworkers under the bus or confirming sweeping accusations.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Validates commute disruption/frustration',
        keywords: ['frustrat', 'three week', '3 week', 'commute', 'disrupt', 'delay', 'tough', 'hard', 'understand', 'morning', 'exhaust', 'stress'],
        weight: 35,
      },
      {
        label: 'Maintains neutrality without blaming staff',
        keywords: ['staff', 'crew', 'team', 'care', 'goal', 'safety', 'share', 'hear', 'working', 'plan', 'impact'],
        weight: 30,
      },
      {
        label: 'Offers follow-up or schedule/detour clarity',
        keywords: ['schedule', 'update', 'detour', 'timeline', 'follow up', 'check', 'share', 'specific', 'help', 'when', 'next', 'route'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Acknowledge how tiring three weeks of morning delays truly is.',
      'Stay steady without agreeing that staff "don\'t care."',
      'Bridge toward sharing schedule details or escalating specific detour trouble.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for frustration validation, respectful neutrality, and actionable bridge.',
  },
  'al-p36': {
    questionId: 'al-p36',
    questionType: 'scenario_mcq',
    correctOption:
      '"That really does sting, especially when you poured two late nights into it — want a break before we sort which notes actually matter?"',
    explanation:
      'Honoring the emotional sting while keeping useful feedback intact supports Tara without hardening her or lying about the critique.',
    reasoningSteps: [
      'Validate the sting tied to two late nights of effort.',
      'Reject both dismissiveness ("toughen up") and false flattery ("reviewers were wrong").',
      'Offer a breather before revisiting edits.',
    ],
  },
  'al-p37': {
    questionId: 'al-p37',
    questionType: 'situational_judgment',
    correctOption:
      '"Waiting out here with alarms beeping is scary — I\'d feel anxious too. That chime tracks a normal reading threshold, and let\'s step in together so I can show you the exact number."',
    explanation:
      'Normalizing fear and pairing warmth with direct visual reassurance lowers panic far better than brushing off repeated questions.',
    reasoningSteps: [
      'Validate why monitor sounds feel frightening while waiting outside.',
      'Explain clearly what the chime signals instead of saying "ignore it."',
      'Invite the spouse to see the live reading together.',
    ],
  },
  'al-p38': {
    questionId: 'al-p38',
    questionType: 'multi_select',
    correctOption: 'Honor 5-year loss, hold space without hollow words, and offer future help unhurriedly',
    correctOptions: [
      '"Five years of building that team doesn\'t vanish quietly — losing something you loved like that is genuinely heartbreaking."',
      '"There are no words that make a shock like this feel okay. I\'m thinking of you and happy to just listen whenever you want."',
      '"No need to figure out your resume today. Whenever you\'re ready for practical help later, just say the word."',
    ],
    explanation:
      'Grounded empathy lets someone feel grief over sudden loss without rushing them toward forced gratitude ("blessing in disguise").',
    reasoningSteps: [
      'Honor the scale of losing a five-year team and mission.',
      'Offer calm listening now and unhurried practical help later.',
      'Exclude toxic positivity forcing a silver lining.',
    ],
  },
  'al-p39': {
    questionId: 'al-p39',
    questionType: 'ordering',
    correctOption:
      'Pause crosstalk → Validate treasurer value → Validate events value → Ask shared goal',
    correctOrder: [
      'Pause the crosstalk calmly and affirm that both voices will get uninterrupted floor time',
      'Reflect the treasurer\'s underlying value: keeping finances transparent and accountable',
      'Reflect the events chair\'s underlying value: protecting student safety during the event',
      'Ask both officers to identify one shared goal they both want for Saturday\'s event',
    ],
    explanation:
      'De-escalation stabilizes safety first, validates each person\'s positive core value neutrally, and only then bridges toward shared purpose.',
    reasoningSteps: [
      'Calm the crosstalk so each person knows they will be heard.',
      'Translate budget tension into accountability and safety tension into protection.',
      'Bridge toward one shared goal for Saturday\'s event.',
    ],
  },
  'al-p40': {
    questionId: 'al-p40',
    questionType: 'short_written',
    correctOption:
      'Warm, honest response honoring her month of late-night effort and hurt without clichés or false promises, offering to review feedback whenever she feels ready.',
    explanation:
      'Delivering hard news kindly means holding honesty and compassion side by side — acknowledging real grief while keeping next steps on her timeline.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'Honors hurt and month of late-night effort',
        keywords: ['sorry', 'disappoint', 'hurt', 'hard', 'effort', 'late night', 'month', 'work', 'care', 'mean', 'understand', 'tough', 'sting'],
        weight: 40,
      },
      {
        label: 'Avoids false promises/clichés while holding truth',
        keywords: ['decision', 'wish', 'honest', 'not selected', 'know how much', 'valid', 'take time', 'moment', 'okay to feel', 'space'],
        weight: 25,
      },
      {
        label: 'Offers future feedback/support when ready',
        keywords: ['ready', 'feedback', 'review', 'next', 'future', 'support', 'talk', 'whenever', 'walk through', 'plan', 'another', 'here'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Pause gently and acknowledge her disappointment and late nights.',
      'Stay honest about the selection result without empty clichés.',
      'Offer a feedback debrief whenever she feels ready.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for validation of effort, steady honesty, and unhurried next-step support.',
  },

  // ================= FEEDBACK SYNTHESIS (al-p41 .. al-p50) =================
  'al-p41': {
    questionId: 'al-p41',
    questionType: 'scenario_mcq',
    correctOption:
      '"Quick recap before we head out: we\'ll solve Problems 1–6 individually by Wednesday, compare solutions Thursday at 5 PM in Library 2B, and Priya is bringing practice quizzes — sound right?"',
    explanation:
      'Crisp synthesis locks in tasks, owners, times, and location — then checks everyone\'s memory before dispersing.',
    reasoningSteps: [
      'Verify the recap covers what (Problems 1–6), when (Wed & Thu 5 PM), where (Library 2B), and who (Priya).',
      'End with a quick check inviting corrections.',
      'Skip vague closures that invite missed expectations.',
    ],
  },
  'al-p42': {
    questionId: 'al-p42',
    questionType: 'situational_judgment',
    correctOption:
      '"Thanks for walking through your morning rush — here are the 3 changes you flagged (larger tablet text, shift-end tip summary, hiding the unused loyalty tab). Please reply if anything looks off or needs a different priority order."',
    explanation:
      'Echoing the exact three requested changes and inviting priority corrections turns a quick call into reliable shared alignment.',
    reasoningSteps: [
      'Name all three items concisely in Gabe\'s own words.',
      'Invite corrections and priority ranking rather than pitching unrelated brochures.',
      'Leave sales pushes out of a listening recap.',
    ],
  },
  'al-p43': {
    questionId: 'al-p43',
    questionType: 'multi_select',
    correctOption: 'Include neutral decisions, unresolved open questions, and owned dated action items',
    correctOptions: [
      'Decisions agreed upon, stated neutrally in plain language',
      'Open questions or unresolved disagreements needing follow-up',
      'Specific action items with named owners and target dates',
    ],
    explanation:
      'Trustworthy meeting notes capture outcomes, open threads, and accountability while staying strictly neutral toward participants.',
    reasoningSteps: [
      'Keep agreed decisions and unresolved questions both visible.',
      'Attach named owners and dates to every commitment.',
      'Exclude subjective rankings of attendees.',
    ],
  },
  'al-p44': {
    questionId: 'al-p44',
    questionType: 'ordering',
    correctOption:
      'Preserve strengths → Spotlight high-impact bug → Group low-priority polish → Propose next step',
    correctOrder: [
      'Open with what worked well so strengths are preserved (18 users loved keyboard shortcuts)',
      'Spotlight the highest-impact friction pattern (11 users hit silent CSV import failures)',
      'Highlight smaller preference requests (pastel themes) clearly as lower-priority polish',
      'Propose one immediate next step: add clear CSV import error feedback and re-test next week',
    ],
    explanation:
      'Impact-first synthesis protects validated strengths, elevates the biggest failure pattern, separates cosmetic wishes, and sets one clear follow-up test.',
    reasoningSteps: [
      'Open with strengths so the team keeps what already delights users.',
      'Prioritize silent failures over minor visual wishes.',
      'Close with a specific fix and re-test window.',
    ],
  },
  'al-p45': {
    questionId: 'al-p45',
    questionType: 'short_written',
    correctOption:
      'Concise debrief closing stating confirmed Safari-only scope, Engineering\'s 2-hour fallback check, Support\'s pre-noon status blurb, and an invite to flag missed risks.',
    explanation:
      'Actionable incident recaps pin down verified facts, assign clear owners with deadlines, and check for blind spots before people leave.',
    minWords: 12,
    rubricCriteria: [
      {
        label: 'States confirmed Safari-only scope',
        keywords: ['safari', 'only', 'scope', 'confirm', 'checkout', 'glitch', 'browser', 'qa'],
        weight: 35,
      },
      {
        label: 'Names both team actions and timing',
        keywords: ['engineer', 'two hour', '2 hour', '2-hour', 'fallback', 'support', 'noon', 'blurb', 'status', 'update', 'message'],
        weight: 35,
      },
      {
        label: 'Checks for missed details or risks',
        keywords: ['miss', 'risk', 'depend', 'anything', 'right', 'confirm', 'correct', 'flag', 'else', 'before we'],
        weight: 30,
      },
    ],
    reasoningSteps: [
      'Anchor on the verified fact (Safari-only impact).',
      'Pair Engineering (2 hrs) and Support (before noon) explicitly.',
      'Close with a quick check for hidden dependencies or risks.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for verified scope, both timed team commitments, and final risk check.',
  },
  'al-p46': {
    questionId: 'al-p46',
    questionType: 'scenario_mcq',
    correctOption:
      '"We heard a real trade-off: individual visitors want clearer, fuller audio, while tour guides need less room noise — options like directional speakers or headsets could serve both."',
    explanation:
      'Strong synthesis preserves real contradictions instead of averaging them away, opening creative solutions that respect both audiences.',
    reasoningSteps: [
      'Recognize why "volume is average" hides two opposing complaints.',
      'Represent both solo visitors and tour guides fairly.',
      'Point toward design options that satisfy both needs.',
    ],
  },
  'al-p47': {
    questionId: 'al-p47',
    questionType: 'situational_judgment',
    correctOption:
      '"Closing the loop on the belt clips you flagged: heavy-duty replacements are ordered and arrive Thursday — here\'s the PO date, and thank you for calling that out."',
    explanation:
      'Visible, dated follow-through proves that raising issues leads to real action, restoring team willingness to speak up.',
    reasoningSteps: [
      'Reconnect directly to the specific belt-clip issue staff reported.',
      'Give concrete proof (order placed, Thursday arrival, PO date).',
      'Thank the crew without scolding their recent silence.',
    ],
  },
  'al-p48': {
    questionId: 'al-p48',
    questionType: 'multi_select',
    correctOption: 'Document 4–1 split, record pre-launch condition, and assign consent-text owner & deadline',
    correctOptions: [
      'Record the 4–1 split and explicitly document the privacy lead\'s consent-text objection',
      'State clearly what condition must be checked before Monday\'s release decision is finalized',
      'Assign an owner and deadline to draft and review revised consent wording',
    ],
    explanation:
      'Honest synthesis never fakes unanimity; recording dissent with a clear resolution path keeps decisions trustworthy and compliant.',
    reasoningSteps: [
      'Reflect the true 4–1 vote and exact privacy objection.',
      'State the gate condition plus owner and deadline to resolve it.',
      'Reject writing "unanimously approved."',
    ],
  },
  'al-p49': {
    questionId: 'al-p49',
    questionType: 'ordering',
    correctOption:
      'Establish context → Present top 3 themes → Escalate budget trade-off → Recommend pilots & 30-day loop',
    correctOrder: [
      'Clarify sample context upfront (3 circles, 45 nurses, dates) plus confidentiality promise',
      'State the top 3 recurring themes across all circles, anchored with frequency and concrete examples',
      'Flag one unresolved trade-off requiring executive budget authority to unblock',
      'Recommend two near-term pilot actions with owners and a 30-day report-back date',
    ],
    explanation:
      'Executives act confidently when briefed on source credibility first, recurring evidence next, blockers needing their authority, and owned pilots with a report-back date.',
    reasoningSteps: [
      'Establish scope and confidentiality upfront.',
      'Present recurring themes with concrete examples.',
      'Isolate the budget trade-off requiring executive action.',
      'End with near-term pilots and a 30-day loop back to nurses.',
    ],
  },
  'al-p50': {
    questionId: 'al-p50',
    questionType: 'short_written',
    correctOption:
      'Transparent closing note confirming the 11 PM request was heard, stating the 8 PM staffing budget constraint honestly, sharing Saturday hours + homework corner alternative, and inviting parent input.',
    explanation:
      'Honest "no, here\'s why, and here\'s what we can do" communication earns far more community trust than silence or vague promises.',
    minWords: 14,
    rubricCriteria: [
      {
        label: 'Acknowledges 11 PM weeknight request',
        keywords: ['11 pm', '11pm', 'weeknight', 'late', 'evening', 'request', 'asked', 'heard', 'library'],
        weight: 30,
      },
      {
        label: 'Explains 8 PM staffing/budget constraint transparently',
        keywords: ['8 pm', '8pm', 'staff', 'budget', 'limit', 'cap', 'constraint', 'cannot', "can't", 'unable', 'this year', 'funding', 'cost'],
        weight: 35,
      },
      {
        label: 'Shares concrete alternative and invites input',
        keywords: ['saturday', 'two hour', '2 hour', 'extra', 'homework', 'corner', 'quiet', 'instead', 'input', 'feedback', 'think', 'prefer', 'help', 'work best'],
        weight: 35,
      },
    ],
    reasoningSteps: [
      'Confirm directly that the parents\' 11 PM request was heard and checked.',
      'State the staffing budget limit plainly without blaming or stalling.',
      'Share the Saturday expansion and homework corner, inviting parents to shape details.',
    ],
    uncertaintyNote:
      'Automated rubric feedback checks for request acknowledgment, honest constraint explanation, and collaborative alternative.',
  },
};
