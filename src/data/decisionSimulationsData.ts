export interface SimulationClue {
  id: string;
  label: string;
  detail: string;
}

export interface SimulationChoice {
  id: string;
  label: string;
  outcomeId: string;
  outcomeTitle: string;
  consequence: string;
  scorePct: number;
  tradeoffNote: string;
}

export interface DecisionSimulation {
  id: string;
  skillSlug: string;
  skillName: string;
  title: string;
  brief: string;
  clues: SimulationClue[];
  choices: SimulationChoice[];
}

export const DECISION_SIMULATIONS: DecisionSimulation[] = [
  {
    id: 'sim-ba-profit',
    skillSlug: 'business-analytics',
    skillName: 'Business Analytics',
    title: 'Rising Sales, Falling Profit',
    brief:
      'Your e-commerce store celebrated record sales growth this quarter, yet cash in the bank fell sharply. Inspect the evidence panels before deciding.',
    clues: [
      { id: 'revenue', label: 'Revenue', detail: 'Revenue climbed +38% ($120K → $165K), driven by a site-wide 30% promo code.' },
      { id: 'expenses', label: 'Expenses', detail: 'Shipping & ad spend rose +44% ($30K → $43K) because free shipping applied to tiny orders.' },
      { id: 'orders', label: 'Customer Orders', detail: 'Order count jumped +60%, but average order value fell from $60 to $46.' },
      { id: 'costs', label: 'Product Costs', detail: 'Supplier unit cost remained steady at $28 per order.' },
    ],
    choices: [
      {
        id: 'tier-promo',
        label: 'Replace flat 30% promo with a $75 minimum-order bundle',
        outcomeId: 'balanced-recovery',
        outcomeTitle: 'Margin Recovery (+14 pts)',
        consequence: 'Average order value climbs back above $72, free shipping becomes profitable, and repeat orders remain steady.',
        scorePct: 95,
        tradeoffNote: 'Order count may dip slightly in week 1, while net cash improves immediately.',
      },
      {
        id: 'cut-ads',
        label: 'Keep the 30% promo and pause all paid ads temporarily',
        outcomeId: 'partial-stabilize',
        outcomeTitle: 'Partial Cost Relief',
        consequence: 'Ad cash burn stops right away, but each discounted order still carries thin unit margin.',
        scorePct: 75,
        tradeoffNote: 'Reasonable short-term stopgap, though unit economics remain strained.',
      },
      {
        id: 'double-promo',
        label: 'Extend the 30% promo to 40% to push volume even higher',
        outcomeId: 'margin-crisis',
        outcomeTitle: 'Losses Accelerate',
        consequence: 'Orders spike again, but effective revenue per order falls near product cost.',
        scorePct: 25,
        tradeoffNote: 'High volume magnifies negative unit margin.',
      },
    ],
  },
  {
    id: 'sim-comm-delay',
    skillSlug: 'communication',
    skillName: 'Communication',
    title: 'Client Release Delay Briefing',
    brief: 'A key API dependency broke two days before a client demo. Inspect team context and decide how to brief the client.',
    clues: [
      { id: 'impact', label: 'Demo Impact', detail: 'Live sync is delayed; read-only walkthrough works smoothly.' },
      { id: 'eta', label: 'Recovery ETA', detail: 'Backend patch verified for Thursday morning.' },
    ],
    choices: [
      {
        id: 'transparent-plan',
        label: 'Brief early with working fallback demo and Thursday live-sync follow-up',
        outcomeId: 'trust-preserved',
        outcomeTitle: 'Client Trust Preserved',
        consequence: 'The client appreciates early honesty and approves splitting the walkthrough cleanly.',
        scorePct: 95,
        tradeoffNote: 'Minor schedule adjustment, strong long-term credibility.',
      },
      {
        id: 'scope-trim',
        label: 'Switch to recorded backup walkthrough without promising unverified live fixes',
        outcomeId: 'safe-pragmatic',
        outcomeTitle: 'Low-Risk Delivery',
        consequence: 'Demo runs smoothly; client asks when live sync will be re-verified.',
        scorePct: 80,
        tradeoffNote: 'Reduces stress on engineers while requiring a clear follow-up email.',
      },
      {
        id: 'hide-delay',
        label: 'Wait until demo morning to mention the failure',
        outcomeId: 'trust-hit',
        outcomeTitle: 'Escalated Frustration',
        consequence: 'Client executives are surprised during the meeting and question planning visibility.',
        scorePct: 25,
        tradeoffNote: 'Surprises hurt trust far more than early transparent risk notices.',
      },
    ],
  },
  {
    id: 'sim-lead-outage',
    skillSlug: 'leadership',
    skillName: 'Leadership',
    title: 'Mid-Sprint Priority Clash',
    brief: 'Two senior stakeholders demand conflicting features during a 2-week sprint.',
    clues: [
      { id: 'capacity', label: 'Team Capacity', detail: 'Team is at 95% utilization; adding both guarantees missed deadlines.' },
      { id: 'metric', label: 'Customer Impact', detail: 'Option A resolves tickets for 40% of users; Option B serves 1 prospective client.' },
    ],
    choices: [
      {
        id: 'data-sequence',
        label: 'Sequence Option A now and propose an explicit milestone for Option B with both stakeholders',
        outcomeId: 'aligned-delivery',
        outcomeTitle: 'Shared Alignment',
        consequence: 'Ticket load drops 38% and the sales team receives a realistic prototype date.',
        scorePct: 95,
        tradeoffNote: 'Requires a calm trade-off meeting up front.',
      },
      {
        id: 'split-team',
        label: 'Split scope in half to deliver minimum viable slices of both',
        outcomeId: 'balanced-compromise',
        outcomeTitle: 'Dual Partial Progress',
        consequence: 'Both stakeholders see movement, though context switching slows completion slightly.',
        scorePct: 75,
        tradeoffNote: 'Works best only when each slice is genuinely useful alone.',
      },
    ],
  },
  {
    id: 'sim-logic-routing',
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    title: 'Network Alert Paradox',
    brief: 'Server A reports timeout ONLY when Server B finishes batch backups.',
    clues: [
      { id: 'timing', label: 'Clock Logs', detail: 'Every timeout occurs between 02:00 and 02:14 UTC.' },
      { id: 'disk', label: 'Shared Disk I/O', detail: 'Both servers write to the same storage volume.' },
    ],
    choices: [
      {
        id: 'stagger',
        label: 'Stagger backup window by 30 minutes and measure disk queue wait',
        outcomeId: 'root-verified',
        outcomeTitle: 'Causal Check Verified',
        consequence: 'Timeouts drop to zero, confirming shared I/O contention.',
        scorePct: 95,
        tradeoffNote: 'Controlled single-variable test yields clean evidence.',
      },
      {
        id: 'cpu-upgrade',
        label: 'Upgrade Server A CPU without checking storage contention',
        outcomeId: 'missed-cause',
        outcomeTitle: 'Symptom Unresolved',
        consequence: 'Monthly bill increases while the 02:00 UTC timeout persists.',
        scorePct: 30,
        tradeoffNote: 'Correlation with CPU was unverified.',
      },
    ],
  },
  {
    id: 'sim-apt-pricing',
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    title: 'Workshop Seat Pricing Plan',
    brief: 'Fixed hall rent is ₹12,000. Materials cost ₹200 per learner. Decide seat price for 60 attendees.',
    clues: [
      { id: 'breakeven', label: 'Cost Per Learner', detail: 'Fixed share = ₹12,000 / 60 = ₹200 + ₹200 materials = ₹400 break-even.' },
      { id: 'demand', label: 'Demand Survey', detail: 'Attendees comfortably pay ₹500–₹600 for hands-on kits.' },
    ],
    choices: [
      {
        id: 'price-550',
        label: 'Price seats at ₹550 (₹150 surplus per seat)',
        outcomeId: 'sustainable',
        outcomeTitle: 'Sustainable Surplus (+₹9,000)',
        consequence: 'Covers costs comfortably with room for scholarships or reserve funds.',
        scorePct: 95,
        tradeoffNote: 'Balances affordability and risk buffer.',
      },
      {
        id: 'price-400',
        label: 'Price seats at ₹400 (exact break-even at 60 attendees)',
        outcomeId: 'tight-margin',
        outcomeTitle: 'Zero Buffer',
        consequence: 'Works only if all 60 seats sell; any cancellation creates a deficit.',
        scorePct: 70,
        tradeoffNote: 'Great for subsidized goals, risky without contingency.',
      },
    ],
  },
  {
    id: 'sim-prog-incident',
    skillSlug: 'python',
    skillName: 'Python',
    title: 'Runaway Retry Script',
    brief: 'A Python sync script crashes whenever the external weather API returns empty JSON.',
    clues: [
      { id: 'trace', label: 'Traceback', detail: 'ZeroDivisionError / KeyError when readings list is empty.' },
      { id: 'limit', label: 'Safety Goal', detail: 'Script should log the empty batch and continue tomorrow.' },
    ],
    choices: [
      {
        id: 'guard-clause',
        label: 'Add an empty-list guard (if not readings: return None) + clear log message',
        outcomeId: 'resilient',
        outcomeTitle: 'Graceful Recovery',
        consequence: 'Empty payloads are handled cleanly without crashing scheduled runs.',
        scorePct: 95,
        tradeoffNote: 'Defensive edge-case checks keep pipelines reliable.',
      },
      {
        id: 'bare-except',
        label: 'Wrap the whole file in except: pass to hide all errors',
        outcomeId: 'silent-bug',
        outcomeTitle: 'Silent Data Loss',
        consequence: 'No crash alerts fire, yet real syntax/auth failures vanish unnoticed.',
        scorePct: 25,
        tradeoffNote: 'Swallowing every exception makes debugging far harder.',
      },
    ],
  },
  {
    id: 'sim-team-onboarding',
    skillSlug: 'teamwork',
    skillName: 'Teamwork',
    title: 'New Teammate Struggling Quietly',
    brief: 'A newly joined teammate has been stuck on the same task for two days without asking in group chat.',
    clues: [
      { id: 'docs', label: 'Setup Docs', detail: 'Two environment steps in the README are outdated.' },
      { id: 'tone', label: 'Context', detail: 'Team channel moves very fast; newcomers may hesitate to interrupt.' },
    ],
    choices: [
      {
        id: 'pair-fix',
        label: 'Offer a friendly 15-min pairing check-in and update the README together',
        outcomeId: 'empowered',
        outcomeTitle: 'Fast Unblock + Better Docs',
        consequence: 'The teammate ships by afternoon and future hires avoid the same snag.',
        scorePct: 95,
        tradeoffNote: 'Small time investment pays back across the whole team.',
      },
      {
        id: 'take-over',
        label: 'Silently finish the task yourself so the board stays green',
        outcomeId: 'short-term-fix',
        outcomeTitle: 'Blocked Learning',
        consequence: 'Ticket closes today, yet outdated docs and confidence gap persist.',
        scorePct: 45,
        tradeoffNote: 'Fastest for one task, unhelpful for long-term team growth.',
      },
    ],
  },
];
