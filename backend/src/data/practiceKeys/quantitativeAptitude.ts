import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

export type PracticeQuestionAnswerKey = ServerQuestionAnswerKey & {
  reasoningSteps: string[];
};

export const QUANTITATIVE_APTITUDE_PRACTICE_KEYS: Record<string, PracticeQuestionAnswerKey> = {
  "apt-p01": {
    "questionId": "apt-p01",
    "questionType": "numerical",
    "correctOption": "6400",
    "numericAnswer": 6400,
    "numericTolerance": 0.01,
    "numericUnit": "units",
    "explanation": "Solar panels cost 45% of 24,000 = 10,800 units. Adding mounting hardware (6,800) totals 17,600 units, leaving 24,000 − 17,600 = 6,400 units.",
    "reasoningSteps": [
      "Calculate Solar Panels: 0.45 × 24,000 = 10,800 units.",
      "Sum known expenses: 10,800 + 6,800 = 17,600 units.",
      "Subtract from total grant: 24,000 − 17,600 = 6,400 units."
    ]
  },
  "apt-p02": {
    "questionId": "apt-p02",
    "questionType": "numerical",
    "correctOption": "120",
    "numericAnswer": 120,
    "numericTolerance": 0.01,
    "numericUnit": "runners",
    "explanation": "The 5K and 10K account for 30% + 45% = 75% of runners, leaving 25% for the half-marathon. 25% of 480 = 120 runners.",
    "reasoningSteps": [
      "Known share: 30% + 45% = 75%.",
      "Remaining share: 100% − 75% = 25%.",
      "Half-marathon runners: 0.25 × 480 = 120 runners."
    ]
  },
  "apt-p03": {
    "questionId": "apt-p03",
    "questionType": "numerical",
    "correctOption": "21",
    "numericAnswer": 21,
    "numericTolerance": 0.01,
    "numericUnit": "kg",
    "explanation": "Each part equals 35 ÷ 5 = 7 kg. Therefore 3 parts of butter weigh 3 × 7 = 21 kg.",
    "reasoningSteps": [
      "Weight per part: 35 kg ÷ 5 = 7 kg.",
      "Butter required: 3 × 7 kg = 21 kg."
    ]
  },
  "apt-p04": {
    "questionId": "apt-p04",
    "questionType": "scenario_mcq",
    "correctOption": "60 kg",
    "explanation": "Total ratio parts = 2 + 3 + 5 = 10. Each part = 200 ÷ 10 = 20 kg, so 3 parts of compost = 60 kg.",
    "reasoningSteps": [
      "Total parts: 2 + 3 + 5 = 10.",
      "Mass per part: 200 ÷ 10 = 20 kg.",
      "Compost mass: 3 × 20 = 60 kg."
    ]
  },
  "apt-p05": {
    "questionId": "apt-p05",
    "questionType": "numerical",
    "correctOption": "860",
    "numericAnswer": 860,
    "numericTolerance": 0.01,
    "numericUnit": "cups",
    "explanation": "Summing the five days: 140 + 165 + 190 + 155 + 210 = 860 cups.",
    "reasoningSteps": [
      "Mon + Fri = 140 + 210 = 350.",
      "Tue + Thu = 165 + 155 = 320.",
      "Total = 350 + 320 + 190 = 860 cups."
    ]
  },
  "apt-p06": {
    "questionId": "apt-p06",
    "questionType": "scenario_mcq",
    "correctOption": "Q3 to Q4 (+120)",
    "explanation": "Consecutive changes are Q1→Q2 (+80), Q2→Q3 (−40), and Q3→Q4 (+120). Q1→Q4 is not consecutive.",
    "reasoningSteps": [
      "Q1 to Q2: 400 − 320 = +80 checkouts.",
      "Q2 to Q3: 360 − 400 = −40 checkouts.",
      "Q3 to Q4: 480 − 360 = +120 checkouts (largest consecutive jump)."
    ]
  },
  "apt-p07": {
    "questionId": "apt-p07",
    "questionType": "numerical",
    "correctOption": "4",
    "numericAnswer": 4,
    "numericTolerance": 0.01,
    "numericUnit": "hours",
    "explanation": "Combined rate = 1/6 + 1/12 = 3/12 = 1/4 batch per hour, so both presses finish in 4 hours.",
    "reasoningSteps": [
      "Press X hourly rate: 1/6 batch/hr; Press Y: 1/12 batch/hr.",
      "Combined rate: 2/12 + 1/12 = 3/12 = 1/4 batch/hr.",
      "Time to finish 1 batch: 1 ÷ (1/4) = 4 hours."
    ]
  },
  "apt-p08": {
    "questionId": "apt-p08",
    "questionType": "numerical",
    "correctOption": "45",
    "numericAnswer": 45,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "There are 12 + 18 + 10 = 40 bulbs total. Drawing blue has probability 18/40 = 0.45 = 45%.",
    "reasoningSteps": [
      "Total LEDs: 12 + 18 + 10 = 40.",
      "Favorable outcomes (blue): 18.",
      "Probability: (18 ÷ 40) × 100 = 45%."
    ]
  },
  "apt-p09": {
    "questionId": "apt-p09",
    "questionType": "scenario_mcq",
    "correctOption": "19/25 (76%)",
    "explanation": "Total tickets = 25. Non-gold tickets = 10 + 9 = 19. Probability = 19/25 = 76%.",
    "reasoningSteps": [
      "Total outcomes: 6 + 10 + 9 = 25.",
      "Non-gold tickets: 10 + 9 = 19 (or 25 − 6 = 19).",
      "Probability: 19/25 = 0.76 = 76%."
    ]
  },
  "apt-p10": {
    "questionId": "apt-p10",
    "questionType": "numerical",
    "correctOption": "72",
    "numericAnswer": 72,
    "numericTolerance": 0.01,
    "numericUnit": "km/h",
    "explanation": "Time in hours = 2.5. Average speed = 180 ÷ 2.5 = 72 km/h.",
    "reasoningSteps": [
      "Convert duration: 2 h 30 m = 2.5 hours.",
      "Apply speed formula: 180 km ÷ 2.5 h = 72 km/h."
    ]
  },
  "apt-p11": {
    "questionId": "apt-p11",
    "questionType": "numerical",
    "correctOption": "50",
    "numericAnswer": 50,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "Profit = 27 − 18 = 9 units. Profit % = (9 ÷ 18) × 100 = 50%.",
    "reasoningSteps": [
      "Profit per mug: 27 − 18 = 9 units.",
      "Profit % on cost: (9 ÷ 18) × 100 = 50%."
    ]
  },
  "apt-p12": {
    "questionId": "apt-p12",
    "questionType": "numerical",
    "correctOption": "18",
    "numericAnswer": 18,
    "numericTolerance": 0.01,
    "numericUnit": "kWh",
    "explanation": "Total output = 14 + 18 + 22 + 16 + 20 = 90 kWh. Mean = 90 ÷ 5 = 18 kWh.",
    "reasoningSteps": [
      "Sum: 14 + 18 + 22 + 16 + 20 = 90 kWh.",
      "Divide by station count (5): 90 ÷ 5 = 18 kWh."
    ]
  },
  "apt-p13": {
    "questionId": "apt-p13",
    "questionType": "numerical",
    "correctOption": "85",
    "numericAnswer": 85,
    "numericTolerance": 0.01,
    "numericUnit": "points",
    "explanation": "Sum = 78 + 84 + 90 + 88 = 340. Average = 340 ÷ 4 = 85 points.",
    "reasoningSteps": [
      "Total points: 78 + 84 + 90 + 88 = 340.",
      "Average: 340 ÷ 4 = 85 points."
    ]
  },
  "apt-p14": {
    "questionId": "apt-p14",
    "questionType": "numerical",
    "correctOption": "1210",
    "numericAnswer": 1210,
    "numericTolerance": 0.01,
    "numericUnit": "subscribers",
    "explanation": "May end = 1,000 × 1.10 = 1,100. June end = 1,100 × 1.10 = 1,210 subscribers.",
    "reasoningSteps": [
      "End of May: 1,000 × 1.10 = 1,100 subscribers.",
      "End of June: 1,100 × 1.10 = 1,210 subscribers."
    ]
  },
  "apt-p15": {
    "questionId": "apt-p15",
    "questionType": "numerical",
    "correctOption": "60",
    "numericAnswer": 60,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "Total volume = 6 + 9 = 15 L. Cobalt tint share = (9 ÷ 15) × 100 = 60%.",
    "reasoningSteps": [
      "Total mixture: 6 + 9 = 15 L.",
      "Tint fraction: 9 ÷ 15 = 0.60.",
      "Percentage: 0.60 × 100 = 60%."
    ]
  },
  "apt-p16": {
    "questionId": "apt-p16",
    "questionType": "numerical",
    "correctOption": "6000",
    "numericAnswer": 6000,
    "numericTolerance": 0.01,
    "numericUnit": "units",
    "explanation": "7,200 represents 120% of the prior bill. Dividing 7,200 ÷ 1.20 = 6,000 units. Check: 6,000 × 1.20 = 7,200.",
    "reasoningSteps": [
      "Set up equation: 1.20 × Previous = 7,200.",
      "Solve: Previous = 7,200 ÷ 1.20 = 6,000 units.",
      "Verify: 20% of 6,000 is 1,200; 6,000 + 1,200 = 7,200."
    ]
  },
  "apt-p17": {
    "questionId": "apt-p17",
    "questionType": "multi_select",
    "correctOption": "Staffing 26,000; Contingency 10% (5,000); Supplies + Equipment 19,000",
    "correctOptions": [
      "Staffing consumes 26,000 units",
      "Contingency receives 10% (5,000 units)",
      "Supplies and Equipment combined equal 19,000 units"
    ],
    "explanation": "Staffing = 52% × 50,000 = 26,000. Supplies = 9,000. Equipment = 10,000 (combined 19,000). Contingency = 10% = 5,000, which is smaller than Supplies (9,000).",
    "reasoningSteps": [
      "Staffing: 0.52 × 50,000 = 26,000 (true).",
      "Contingency %: 100 − (52 + 18 + 20) = 10% = 5,000 (true).",
      "Supplies + Equipment: (18% + 20%) × 50,000 = 38% × 50,000 = 19,000 (true).",
      "Compare Contingency (5,000) vs Supplies (9,000): false."
    ]
  },
  "apt-p18": {
    "questionId": "apt-p18",
    "questionType": "numerical",
    "correctOption": "6000",
    "numericAnswer": 6000,
    "numericTolerance": 0.01,
    "numericUnit": "units",
    "explanation": "7 parts = 42,000 units, so 1 part = 6,000 units. Shares are 24,000 and 18,000; difference = 6,000 units.",
    "reasoningSteps": [
      "Total ratio parts: 4 + 3 = 7.",
      "One part: 42,000 ÷ 7 = 6,000 units.",
      "Difference (4 − 3 = 1 part): 6,000 units."
    ]
  },
  "apt-p19": {
    "questionId": "apt-p19",
    "questionType": "numerical",
    "correctOption": "3.5",
    "numericAnswer": 3.5,
    "numericTolerance": 0.01,
    "numericUnit": "km",
    "explanation": "14 × 25,000 = 350,000 cm = 3,500 m = 3.5 km.",
    "reasoningSteps": [
      "Ground distance in cm: 14 × 25,000 = 350,000 cm.",
      "Convert to meters: 350,000 ÷ 100 = 3,500 m.",
      "Convert to km: 3,500 ÷ 1,000 = 3.5 km."
    ]
  },
  "apt-p20": {
    "questionId": "apt-p20",
    "questionType": "numerical",
    "correctOption": "1570",
    "numericAnswer": 1570,
    "numericTolerance": 0.01,
    "numericUnit": "kWh",
    "explanation": "Zone kWh: North 300 + East 420 + South 450 + West 400 = 1,570 kWh.",
    "reasoningSteps": [
      "North: 20 × 15 = 300 kWh.",
      "East: 35 × 12 = 420 kWh.",
      "South: 25 × 18 = 450 kWh.",
      "West: 40 × 10 = 400 kWh.",
      "Total: 300 + 420 + 450 + 400 = 1,570 kWh."
    ]
  },
  "apt-p21": {
    "questionId": "apt-p21",
    "questionType": "multi_select",
    "correctOption": "April 1,350/ep; +50% growth; 4,500 monthly avg",
    "correctOptions": [
      "April had the highest downloads per episode (1,350)",
      "Total downloads grew by 50% from January to April",
      "January through April averaged 4,500 downloads per month"
    ],
    "explanation": "Per-episode downloads: Jan 1,200, Feb 1,100, Mar 1,150, Apr 1,350 (April highest; Feb < Mar). Growth Jan→Apr = 1,800/3,600 = 50%. Monthly average = 18,000 ÷ 4 = 4,500.",
    "reasoningSteps": [
      "Jan: 3,600 ÷ 3 = 1,200/ep; Feb: 4,400 ÷ 4 = 1,100/ep; Mar: 4,600 ÷ 4 = 1,150/ep; Apr: 5,400 ÷ 4 = 1,350/ep.",
      "April is highest (1,350, true) and Feb < Mar (so statement 3 is false).",
      "Growth Jan→Apr: (5,400 − 3,600) ÷ 3,600 = 50% (true).",
      "Average: (3,600 + 4,400 + 4,600 + 5,400) ÷ 4 = 18,000 ÷ 4 = 4,500 (true)."
    ]
  },
  "apt-p22": {
    "questionId": "apt-p22",
    "questionType": "numerical",
    "correctOption": "3",
    "numericAnswer": 3,
    "numericTolerance": 0.01,
    "numericUnit": "hours",
    "explanation": "Net rate = 1/6 + 1/4 − 1/12 = 4/12 = 1/3 cistern per hour. Time to fill = 3 hours.",
    "reasoningSteps": [
      "Convert rates to twelfths: Pipe A = +2/12, Pipe B = +3/12, Drain = −1/12.",
      "Net hourly fill rate: (2 + 3 − 1) / 12 = 4/12 = 1/3 cistern/hr.",
      "Total fill time: 1 ÷ (1/3) = 3 hours."
    ]
  },
  "apt-p23": {
    "questionId": "apt-p23",
    "questionType": "numerical",
    "correctOption": "6",
    "numericAnswer": 6,
    "numericTolerance": 0.01,
    "numericUnit": "hours",
    "explanation": "Total work = 8 × 9 = 72 technician-hours. With 12 technicians, time = 72 ÷ 12 = 6 hours.",
    "reasoningSteps": [
      "Calculate total work: 8 technicians × 9 hours = 72 tech-hours.",
      "Divide by expanded crew: 72 ÷ 12 = 6 hours."
    ]
  },
  "apt-p24": {
    "questionId": "apt-p24",
    "questionType": "numerical",
    "correctOption": "60",
    "numericAnswer": 60,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "P(A and B) = 0.80 × 0.75 = 0.60 = 60%.",
    "reasoningSteps": [
      "Convert to fractions/decimals: 0.80 = 4/5, 0.75 = 3/4.",
      "Multiply: (4/5) × (3/4) = 3/5 = 0.60.",
      "Convert to percent: 60%."
    ]
  },
  "apt-p25": {
    "questionId": "apt-p25",
    "questionType": "scenario_mcq",
    "correctOption": "1/3",
    "explanation": "P(both working) = (6/10) × (5/9) = 30/90 = 1/3.",
    "reasoningSteps": [
      "First draw: 6 working out of 10 = 6/10.",
      "Second draw (no replacement): 5 working out of 9 = 5/9.",
      "Joint probability: 30/90 = 1/3."
    ]
  },
  "apt-p26": {
    "questionId": "apt-p26",
    "questionType": "numerical",
    "correctOption": "48",
    "numericAnswer": 48,
    "numericTolerance": 0.01,
    "numericUnit": "km/h",
    "explanation": "Total distance = 240 km. Total time = 2 h + 3 h = 5 h. Average speed = 240 ÷ 5 = 48 km/h.",
    "reasoningSteps": [
      "Outbound time: 120 ÷ 60 = 2 hours.",
      "Return time: 120 ÷ 40 = 3 hours.",
      "Average speed: (120 + 120) ÷ (2 + 3) = 240 ÷ 5 = 48 km/h."
    ]
  },
  "apt-p27": {
    "questionId": "apt-p27",
    "questionType": "numerical",
    "correctOption": "3",
    "numericAnswer": 3,
    "numericTolerance": 0.01,
    "numericUnit": "hours",
    "explanation": "Combined closing speed = 55 + 65 = 120 km/h. Time to meet = 360 ÷ 120 = 3 hours.",
    "reasoningSteps": [
      "Add opposite-direction speeds: 55 + 65 = 120 km/h.",
      "Divide initial gap by closing speed: 360 ÷ 120 = 3 hours."
    ]
  },
  "apt-p28": {
    "questionId": "apt-p28",
    "questionType": "numerical",
    "correctOption": "595",
    "numericAnswer": 595,
    "numericTolerance": 0.01,
    "numericUnit": "units",
    "explanation": "Sticker price = 500 × 1.40 = 700. After a 15% discount: 700 × 0.85 = 595 units.",
    "reasoningSteps": [
      "Markup: 500 × 1.40 = 700 units.",
      "15% discount: 0.15 × 700 = 105 units.",
      "Final price: 700 − 105 = 595 units."
    ]
  },
  "apt-p29": {
    "questionId": "apt-p29",
    "questionType": "scenario_mcq",
    "correctOption": "Net loss of 100 units",
    "explanation": "Cost 1 = 1,200 ÷ 1.20 = 1,000; Cost 2 = 1,200 ÷ 0.80 = 1,500. Total cost = 2,500 vs. total revenue = 2,400, a net loss of 100 units (4%).",
    "reasoningSteps": [
      "Crate 1 original cost: 1,200 ÷ 1.20 = 1,000 units.",
      "Crate 2 original cost: 1,200 ÷ 0.80 = 1,500 units.",
      "Total cost = 2,500; total revenue = 2,400; net = −100 units."
    ]
  },
  "apt-p30": {
    "questionId": "apt-p30",
    "questionType": "numerical",
    "correctOption": "70",
    "numericAnswer": 70,
    "numericTolerance": 0.01,
    "numericUnit": "points",
    "explanation": "Total points = 1,500. Top 5 total = 450. Remaining 15 sum = 1,050, giving an average of 1,050 ÷ 15 = 70 points.",
    "reasoningSteps": [
      "Cohort total: 20 × 75 = 1,500 points.",
      "Top 5 total: 5 × 90 = 450 points.",
      "Remaining 15 total: 1,500 − 450 = 1,050 points.",
      "Remaining mean: 1,050 ÷ 15 = 70 points."
    ]
  },
  "apt-p31": {
    "questionId": "apt-p31",
    "questionType": "scenario_mcq",
    "correctOption": "46.0 mg/L",
    "explanation": "Weighted mean = (12×40 + 8×55) ÷ (12+8) = (480 + 440) ÷ 20 = 920 ÷ 20 = 46.0 mg/L.",
    "reasoningSteps": [
      "Lab A total: 12 × 40 = 480.",
      "Lab B total: 8 × 55 = 440.",
      "Combined mean: (480 + 440) ÷ 20 = 46.0 mg/L."
    ]
  },
  "apt-p32": {
    "questionId": "apt-p32",
    "questionType": "numerical",
    "correctOption": "43200",
    "numericAnswer": 43200,
    "numericTolerance": 0.01,
    "numericUnit": "riders",
    "explanation": "Year 1 = 40,000 × 0.90 = 36,000. Year 2 = 36,000 × 1.20 = 43,200 riders.",
    "reasoningSteps": [
      "After Year 1 (−10%): 40,000 × 0.90 = 36,000 riders.",
      "After Year 2 (+20%): 36,000 × 1.20 = 43,200 riders."
    ]
  },
  "apt-p33": {
    "questionId": "apt-p33",
    "questionType": "numerical",
    "correctOption": "264500",
    "numericAnswer": 264500,
    "numericTolerance": 0.01,
    "numericUnit": "units",
    "explanation": "Year 1 = 230,000. Year 2 = 230,000 × 1.15 = 2,64,500 units.",
    "reasoningSteps": [
      "Year 1: 200,000 × 1.15 = 230,000 units.",
      "Year 2 increase: 0.15 × 230,000 = 34,500 units.",
      "Year 2 revenue: 230,000 + 34,500 = 264,500 units."
    ]
  },
  "apt-p34": {
    "questionId": "apt-p34",
    "questionType": "numerical",
    "correctOption": "16",
    "numericAnswer": 16,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "Total salt = 2 + 6 = 8 L out of 50 L total mixture, so concentration = (8 ÷ 50) × 100 = 16%.",
    "reasoningSteps": [
      "Salt from first batch: 20 × 0.10 = 2.0 L.",
      "Salt from second batch: 30 × 0.20 = 6.0 L.",
      "Combined %: (8.0 ÷ 50) × 100 = 16%."
    ]
  },
  "apt-p35": {
    "questionId": "apt-p35",
    "questionType": "numerical",
    "correctOption": "25",
    "numericAnswer": 25,
    "numericTolerance": 0.01,
    "numericUnit": "kg",
    "explanation": "18x + 10(40 − x) = 600 ⇒ 8x = 200 ⇒ x = 25 kg of Arabica (and 15 kg of Robusta).",
    "reasoningSteps": [
      "Target total cost: 40 × 15 = 600 units.",
      "Equation: 18x + 400 − 10x = 600 ⇒ 8x = 200.",
      "Arabica weight: x = 200 ÷ 8 = 25 kg."
    ]
  },
  "apt-p36": {
    "questionId": "apt-p36",
    "questionType": "numerical",
    "correctOption": "20",
    "numericAnswer": 20,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "Reducing from 125 back to 100 drops 25 units on a base of 125: (25 ÷ 125) × 100 = 20%.",
    "reasoningSteps": [
      "Suppose original price = 100. After +25%, new price = 125.",
      "Required drop = 125 − 100 = 25.",
      "Percent cut on new price = (25 ÷ 125) × 100 = 20%."
    ]
  },
  "apt-p37": {
    "questionId": "apt-p37",
    "questionType": "numerical",
    "correctOption": "16",
    "numericAnswer": 16,
    "numericTolerance": 0.01,
    "numericUnit": "kg",
    "explanation": "Current alloy has 40 kg copper and 24 kg zinc. Adding 16 kg zinc raises zinc to 40 kg, achieving a 1 : 1 ratio.",
    "reasoningSteps": [
      "Total parts = 5 + 3 = 8; each part = 64 ÷ 8 = 8 kg.",
      "Copper = 5 × 8 = 40 kg; Zinc = 3 × 8 = 24 kg.",
      "To match 40 kg copper, add 40 − 24 = 16 kg zinc."
    ]
  },
  "apt-p38": {
    "questionId": "apt-p38",
    "questionType": "multi_select",
    "correctOption": "Silver 300 seats; Bronze > Gold revenue; Total 56,100",
    "correctOptions": [
      "Silver section has 300 seats",
      "Bronze generates more total ticket revenue than Gold",
      "A sold-out venue generates 56,100 units in total"
    ],
    "explanation": "Seats: Gold 120, Silver 300, Bronze 480. Revenue: Gold 14,400, Silver 22,500, Bronze 19,200 (Total 56,100). Silver earns the most, not Gold.",
    "reasoningSteps": [
      "Seats per part: 900 ÷ (2 + 5 + 8) = 60.",
      "Tier seats: Gold 120, Silver 300, Bronze 480.",
      "Revenue: Gold 14,400; Silver 22,500; Bronze 19,200.",
      "Total revenue = 56,100 units; Bronze (19,200) > Gold (14,400)."
    ]
  },
  "apt-p39": {
    "questionId": "apt-p39",
    "questionType": "numerical",
    "correctOption": "14.5",
    "numericAnswer": 14.5,
    "numericTolerance": 0.01,
    "numericUnit": "minutes",
    "explanation": "Total wait = 1,800 + 2,000 + 2,000 = 5,800 patient-minutes across 400 patients. Weighted mean = 5,800 ÷ 400 = 14.5 minutes.",
    "reasoningSteps": [
      "Central: 120 × 15 = 1,800 min.",
      "Harbor: 80 × 25 = 2,000 min.",
      "Northside: 200 × 10 = 2,000 min.",
      "Weighted mean: 5,800 ÷ 400 = 14.5 minutes."
    ]
  },
  "apt-p40": {
    "questionId": "apt-p40",
    "questionType": "numerical",
    "correctOption": "8",
    "numericAnswer": 8,
    "numericTolerance": 0.01,
    "numericUnit": "days",
    "explanation": "In 4 days together, they finish 4 × (3/36 + 2/36) = 20/36 = 5/9. Remaining 4/9 ÷ (1/18) = 8 days.",
    "reasoningSteps": [
      "Daily rates: Alpha = 3/36, Beta = 2/36 → combined = 5/36 per day.",
      "Phase 1 work done: 4 × 5/36 = 5/9.",
      "Work remaining: 1 − 5/9 = 4/9 = 8/18.",
      "Beta solo time: (8/18) ÷ (1/18) = 8 days."
    ]
  },
  "apt-p41": {
    "questionId": "apt-p41",
    "questionType": "scenario_mcq",
    "correctOption": "Day 12",
    "explanation": "Every 2-day cycle finishes 1/10 + 1/15 = 1/6 of the trench. Six complete cycles = 6 × 2 = 12 days exactly.",
    "reasoningSteps": [
      "Work per 2-day A+B cycle: 3/30 + 2/30 = 5/30 = 1/6.",
      "Cycles required for 1 full trench: 6 cycles.",
      "Total days: 6 cycles × 2 days = 12 days."
    ]
  },
  "apt-p42": {
    "questionId": "apt-p42",
    "questionType": "numerical",
    "correctOption": "99.2",
    "numericAnswer": 99.2,
    "numericTolerance": 0.01,
    "numericUnit": "%",
    "explanation": "P(all fail) = 0.2³ = 0.008 (0.8%). Therefore P(at least one stays online) = 1 − 0.008 = 0.992 = 99.2%.",
    "reasoningSteps": [
      "Single-link failure probability: 0.20.",
      "All three fail simultaneously: 0.20³ = 0.008.",
      "At least one survives: 1 − 0.008 = 0.992 = 99.2%."
    ]
  },
  "apt-p43": {
    "questionId": "apt-p43",
    "questionType": "scenario_mcq",
    "correctOption": "62.5%",
    "explanation": "Per 1,000 bottles: A produces 12 defective, B produces 20 defective (32 total). P(B | defective) = 20/32 = 5/8 = 62.5%.",
    "reasoningSteps": [
      "Factory A defectives per 1,000: 600 × 0.02 = 12.",
      "Factory B defectives per 1,000: 400 × 0.05 = 20.",
      "Posterior probability: 20 ÷ (12 + 20) = 20/32 = 62.5%."
    ]
  },
  "apt-p44": {
    "questionId": "apt-p44",
    "questionType": "numerical",
    "correctOption": "4",
    "numericAnswer": 4,
    "numericTolerance": 0.01,
    "numericUnit": "km/h",
    "explanation": "Downstream = 20 km/h; upstream = 12 km/h. Current speed = (20 − 12) ÷ 2 = 4 km/h (boat still-water speed = 16 km/h).",
    "reasoningSteps": [
      "Downstream speed (b + c) = 60 ÷ 3 = 20 km/h.",
      "Upstream speed (b − c) = 60 ÷ 5 = 12 km/h.",
      "Subtract equations: 2c = 8 ⇒ c = 4 km/h."
    ]
  },
  "apt-p45": {
    "questionId": "apt-p45",
    "questionType": "numerical",
    "correctOption": "30",
    "numericAnswer": 30,
    "numericTolerance": 0.01,
    "numericUnit": "seconds",
    "explanation": "Relative speed = 36 km/h = 10 m/s. Combined length = 180 + 120 = 300 m. Clearance time = 300 ÷ 10 = 30 seconds.",
    "reasoningSteps": [
      "Relative speed: 90 − 54 = 36 km/h.",
      "Convert to m/s: 36 × (5/18) = 10 m/s.",
      "Distance to clear: 180 + 120 = 300 m.",
      "Time: 300 ÷ 10 = 30 seconds."
    ]
  },
  "apt-p46": {
    "questionId": "apt-p46",
    "questionType": "numerical",
    "correctOption": "1080",
    "numericAnswer": 1080,
    "numericTolerance": 0.01,
    "numericUnit": "units",
    "explanation": "Cost = 960 ÷ 1.20 = 800 units. New selling price at 35% profit = 800 × 1.35 = 1,080 units.",
    "reasoningSteps": [
      "Find cost base: 960 ÷ 1.20 = 800 units.",
      "Target 35% profit: 0.35 × 800 = 280 units.",
      "New price: 800 + 280 = 1,080 units."
    ]
  },
  "apt-p47": {
    "questionId": "apt-p47",
    "questionType": "multi_select",
    "correctOption": "Mean−median gap 6; trimmed mean 14; corrected mean 14",
    "correctOptions": [
      "The mean (20) exceeds the median (14) by 6 cases",
      "Dropping the highest and lowest months gives a trimmed mean of 14 cases",
      "Correcting May from 48 to 18 lowers the five-month mean to 14 cases"
    ],
    "explanation": "Mean = 100/5 = 20, median = 14 (gap 6). Trimmed mean = (12+14+16)/3 = 14. Replacing 48 with 18 gives sum 70 (mean 14) while median remains 14.",
    "reasoningSteps": [
      "Sorted: 10, 12, 14, 16, 48 → sum = 100, mean = 20, median = 14.",
      "Gap: 20 − 14 = 6 (true).",
      "Trimmed mean: (12 + 14 + 16) ÷ 3 = 14 (true).",
      "With May = 18: sorted 10, 12, 14, 16, 18 → mean = 70 ÷ 5 = 14 (true), median stays 14 (false)."
    ]
  },
  "apt-p48": {
    "questionId": "apt-p48",
    "questionType": "numerical",
    "correctOption": "729",
    "numericAnswer": 729,
    "numericTolerance": 0.01,
    "numericUnit": "kWh",
    "explanation": "1,000 × 0.90³ = 1,000 × 0.729 = 729 kWh.",
    "reasoningSteps": [
      "Year 1: 1,000 × 0.90 = 900 kWh.",
      "Year 2: 900 × 0.90 = 810 kWh.",
      "Year 3: 810 × 0.90 = 729 kWh."
    ]
  },
  "apt-p49": {
    "questionId": "apt-p49",
    "questionType": "scenario_mcq",
    "correctOption": "100 units",
    "explanation": "Plan A = 12,000 units. Plan B = 10,000 × 1.10² = 12,100 units. Difference = 100 units (10% earned on Year 1’s 1,000 interest).",
    "reasoningSteps": [
      "Plan A (simple): 10,000 × (1 + 0.10 × 2) = 12,000 units.",
      "Plan B (compound): 10,000 × 1.10² = 12,100 units.",
      "Difference: 12,100 − 12,000 = 100 units."
    ]
  },
  "apt-p50": {
    "questionId": "apt-p50",
    "questionType": "multi_select",
    "correctOption": "6 L removed; 18 L glycol remains; 30% final concentration",
    "correctOptions": [
      "Draining 15 L removes exactly 6 L of pure glycol",
      "After adding 15 L of pure water, the tank contains 18 L of pure glycol",
      "The final glycol concentration is 30%"
    ],
    "explanation": "15 L × 40% = 6 L glycol drained. Remaining glycol = 24 − 6 = 18 L in 60 L total = 30% (not 25%).",
    "reasoningSteps": [
      "Initial glycol: 60 × 0.40 = 24 L.",
      "Glycol drained: 15 × 0.40 = 6 L (true).",
      "Remaining glycol after water refill: 24 − 6 = 18 L (true).",
      "Final %: (18 ÷ 60) × 100 = 30% (true; 25% is false)."
    ]
  }
};
