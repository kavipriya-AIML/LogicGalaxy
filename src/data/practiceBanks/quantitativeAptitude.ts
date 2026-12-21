import type { PublicQuestion } from '../../types';

export const QUANTITATIVE_APTITUDE_PRACTICE_QUESTIONS: PublicQuestion[] = [
  {
    "id": "apt-p01",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "percentages",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Rooftop Solar Grant Allocation",
    "scenario": "A neighborhood cooperative receives a grant of 24,000 units for a rooftop solar project. Solar panels consume 45% of the grant, and mounting hardware costs 6,800 units.",
    "prompt": "How many units remain for wiring and permits?",
    "numericUnit": "units",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Community Solar Grant",
      "totalValue": 24000,
      "unit": "units",
      "segments": [
        {
          "label": "Solar Panels",
          "amountLabel": "45% of grant",
          "percent": 45,
          "color": "#22d3ee"
        },
        {
          "label": "Mounting Hardware",
          "amountLabel": "6,800 units",
          "value": 6800,
          "color": "#a855f7"
        },
        {
          "label": "Wiring & Permits",
          "amountLabel": "?",
          "color": "#334155",
          "isUnknown": true
        }
      ],
      "note": "Find the unit share for Solar Panels before subtracting both costs from the total grant."
    },
    "accessibleDescription": "Budget bar of 24,000 units split into Solar Panels (45%), Mounting Hardware (6,800 units), and unknown Wiring & Permits.",
    "hints": [
      "Compute 45% of 24,000 by multiplying 0.45 × 24,000.",
      "Add the panel cost (10,800) to the mounting hardware cost (6,800).",
      "Subtract the combined expense (17,600) from 24,000."
    ]
  },
  {
    "id": "apt-p02",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "percentages",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "City Charity Run Entries",
    "scenario": "A city charity run registered 480 participants across three distances: 30% chose the 5K, 45% chose the 10K, and the remaining runners chose the half-marathon.",
    "prompt": "How many participants registered for the half-marathon?",
    "numericUnit": "runners",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Registered Runners",
      "totalValue": 480,
      "unit": "runners",
      "segments": [
        {
          "label": "5K Race",
          "amountLabel": "30%",
          "percent": 30,
          "color": "#34d399"
        },
        {
          "label": "10K Race",
          "amountLabel": "45%",
          "percent": 45,
          "color": "#38bdf8"
        },
        {
          "label": "Half-Marathon",
          "amountLabel": "?",
          "color": "#334155",
          "isUnknown": true
        }
      ],
      "note": "All three race categories sum to 100% of registered participants."
    },
    "accessibleDescription": "Allocation bar of 480 runners showing 30% in 5K, 45% in 10K, and an unknown Half-Marathon share.",
    "hints": [
      "Add the known percentages: 30% + 45%.",
      "Subtract 75% from 100% to find the half-marathon percentage.",
      "Compute 25% of 480 (divide 480 by 4)."
    ]
  },
  {
    "id": "apt-p03",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "ratios",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Artisan Bakery Croissant Batch",
    "scenario": "A morning bakery mixes flour and butter in a strict 5 : 3 weight ratio for laminated croissant dough. Today the baker weighed out 35 kg of flour.",
    "prompt": "How many kilograms of butter are required to keep the 5 : 3 ratio?",
    "numericUnit": "kg",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Flour : Butter Weight Ratio (5 : 3)",
      "groups": [
        {
          "label": "Flour (5 parts)",
          "count": 35,
          "color": "#f59e0b"
        },
        {
          "label": "Butter (3 parts)",
          "count": 0,
          "color": "#38bdf8",
          "unknown": true
        }
      ],
      "note": "Find the weight represented by a single ratio part first."
    },
    "accessibleDescription": "Ratio bar comparing 5 parts flour equal to 35 kg against 3 unknown parts of butter.",
    "hints": [
      "Divide 35 kg of flour by its 5 ratio parts.",
      "Each single part weighs 7 kg.",
      "Multiply 3 parts of butter by 7 kg."
    ]
  },
  {
    "id": "apt-p04",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "ratios",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Community Garden Soil Mix",
    "scenario": "Volunteers prepare 200 kg of raised-bed soil by blending mulch, compost, and sand in a 2 : 3 : 5 ratio.",
    "prompt": "How much compost is included in the 200 kg batch?",
    "options": [
      "40 kg",
      "60 kg",
      "100 kg",
      "120 kg"
    ],
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Soil Mix Ratio Parts (Total 200 kg)",
      "groups": [
        {
          "label": "Mulch",
          "count": 2,
          "color": "#92400e"
        },
        {
          "label": "Compost",
          "count": 3,
          "color": "#34d399"
        },
        {
          "label": "Sand",
          "count": 5,
          "color": "#fbbf24"
        }
      ],
      "note": "Shown bars reflect ratio parts (2 : 3 : 5), not kilogram totals."
    },
    "accessibleDescription": "Ratio diagram displaying 2 parts mulch, 3 parts compost, and 5 parts sand for a 200 kg total blend.",
    "hints": [
      "Sum the ratio parts: 2 + 3 + 5 = 10 parts total.",
      "Divide 200 kg by 10 to find the mass of one part.",
      "Multiply one part (20 kg) by compost’s 3 parts."
    ]
  },
  {
    "id": "apt-p05",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "data-interpretation",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Campus Coffee Kiosk Weekday Volume",
    "scenario": "A student-run coffee kiosk tracked espresso cups served from Monday through Friday to plan next week’s bean order.",
    "prompt": "What was the total number of cups served across all five weekdays?",
    "numericUnit": "cups",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Weekday Espresso Cups Served",
      "xLabel": "Day",
      "yLabel": "Cups",
      "seriesLabel": "Cups Sold",
      "points": [
        {
          "label": "Mon",
          "value": 140
        },
        {
          "label": "Tue",
          "value": 165
        },
        {
          "label": "Wed",
          "value": 190
        },
        {
          "label": "Thu",
          "value": 155
        },
        {
          "label": "Fri",
          "value": 210,
          "highlight": true
        }
      ],
      "table": {
        "headers": [
          "Day",
          "Cups Served"
        ],
        "rows": [
          [
            "Monday",
            140
          ],
          [
            "Tuesday",
            165
          ],
          [
            "Wednesday",
            190
          ],
          [
            "Thursday",
            155
          ],
          [
            "Friday",
            210
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart and table showing coffee kiosk sales: Mon 140, Tue 165, Wed 190, Thu 155, and Fri 210 cups.",
    "hints": [
      "Pair values that add up cleanly: 140 + 210 = 350.",
      "Next pair: 165 + 155 = 320.",
      "Add 350 + 320 + 190 to get the five-day total."
    ]
  },
  {
    "id": "apt-p06",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "data-interpretation",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Public Library Digital Checkouts",
    "scenario": "A municipal library board compares quarterly e-book checkouts to decide when to expand digital licensing.",
    "prompt": "Between which two consecutive quarters did checkouts show the largest absolute increase?",
    "options": [
      "Q1 to Q2 (+80)",
      "Q2 to Q3 (+40)",
      "Q3 to Q4 (+120)",
      "Q1 to Q4 (+160)"
    ],
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Quarterly E-Book Checkouts",
      "xLabel": "Quarter",
      "yLabel": "Checkouts",
      "seriesLabel": "Checkouts",
      "points": [
        {
          "label": "Q1",
          "value": 320
        },
        {
          "label": "Q2",
          "value": 400
        },
        {
          "label": "Q3",
          "value": 360
        },
        {
          "label": "Q4",
          "value": 480
        }
      ],
      "table": {
        "headers": [
          "Quarter",
          "Checkouts"
        ],
        "rows": [
          [
            "Q1",
            320
          ],
          [
            "Q2",
            400
          ],
          [
            "Q3",
            360
          ],
          [
            "Q4",
            480
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart of quarterly library e-book checkouts: Q1 320, Q2 400, Q3 360, Q4 480.",
    "hints": [
      "Focus only on consecutive quarters (Q1→Q2, Q2→Q3, Q3→Q4).",
      "Compute Q2−Q1 = 80 and Q3−Q2 = −40 (a decrease).",
      "Compute Q4−Q3 = 480 − 360."
    ]
  },
  {
    "id": "apt-p07",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "time-and-work",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Festival Poster Print Run",
    "scenario": "A print shop needs one full batch of festival posters. Press X alone finishes the batch in 6 hours, while smaller Press Y alone takes 12 hours.",
    "prompt": "Running together at steady speeds, how many hours will both presses take to finish one batch?",
    "numericUnit": "hours",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "work-rate",
      "title": "Combined Press Output (1 Batch)",
      "groups": [
        {
          "label": "Press X",
          "count": 6,
          "color": "#22d3ee",
          "rateLabel": "1 batch / 6 hrs"
        },
        {
          "label": "Press Y",
          "count": 12,
          "color": "#a855f7",
          "rateLabel": "1 batch / 12 hrs"
        }
      ],
      "note": "Add batches-per-hour together, then invert to find total time."
    },
    "accessibleDescription": "Work-rate bars showing Press X completes 1 batch in 6 hours and Press Y completes 1 batch in 12 hours.",
    "hints": [
      "Write each press’s hourly fraction: Press X = 1/6, Press Y = 1/12.",
      "Add 2/12 + 1/12 = 3/12 = 1/4 of a batch per hour.",
      "Invert 1/4 to find the hours needed for 1 full batch."
    ]
  },
  {
    "id": "apt-p08",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "probability",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "LED Bin Random Inspection",
    "scenario": "An electronics warehouse bin contains 12 red, 18 blue, and 10 green LED bulbs of identical size. A technician picks one bulb at random without looking.",
    "prompt": "What is the percentage probability that the technician picks a blue LED?",
    "numericUnit": "%",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "probability",
      "title": "LED Bulb Counts in Bin",
      "groups": [
        {
          "label": "Red LEDs",
          "count": 12,
          "color": "#f43f5e"
        },
        {
          "label": "Blue LEDs",
          "count": 18,
          "color": "#38bdf8"
        },
        {
          "label": "Green LEDs",
          "count": 10,
          "color": "#34d399"
        }
      ],
      "note": "Each bulb is equally likely to be drawn."
    },
    "accessibleDescription": "Probability group bars showing 12 red, 18 blue, and 10 green LEDs in a single inspection bin.",
    "hints": [
      "Add all bulbs to find the total count: 12 + 18 + 10.",
      "Divide the 18 blue LEDs by the total of 40.",
      "Multiply 0.45 by 100 to express the probability as a percentage."
    ]
  },
  {
    "id": "apt-p09",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "probability",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Community Raffle Prize Draw",
    "scenario": "A raffle bowl holds 6 gold tickets, 10 silver tickets, and 9 bronze tickets. One ticket is drawn randomly from the bowl.",
    "prompt": "What is the probability of NOT drawing a gold ticket?",
    "options": [
      "6/25 (24%)",
      "10/25 (40%)",
      "16/25 (64%)",
      "19/25 (76%)"
    ],
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "probability",
      "title": "Raffle Ticket Bowl Breakdown",
      "groups": [
        {
          "label": "Gold",
          "count": 6,
          "color": "#fbbf24"
        },
        {
          "label": "Silver",
          "count": 10,
          "color": "#94a3b8"
        },
        {
          "label": "Bronze",
          "count": 9,
          "color": "#b45309"
        }
      ],
      "note": "The complement of drawing gold includes both silver and bronze tickets."
    },
    "accessibleDescription": "Probability chart displaying 6 gold, 10 silver, and 9 bronze raffle tickets.",
    "hints": [
      "Find the total tickets: 6 + 10 + 9 = 25.",
      "Count tickets that are NOT gold: silver (10) + bronze (9).",
      "Divide 19 by 25 and convert to a percentage."
    ]
  },
  {
    "id": "apt-p10",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "speed-distance",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Regional Commuter Rail Run",
    "scenario": "A regional commuter train completes a 180 km express route from Harbor Station to Hillcrest Terminal in exactly 2 hours 30 minutes.",
    "prompt": "What is the train’s average speed in km/h?",
    "numericUnit": "km/h",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Express Rail Schedule (180 km)",
      "horizonLabel": "2.5 hours total",
      "items": [
        {
          "label": "Harbor → Hillcrest (180 km)",
          "window": "08:00 – 10:30",
          "priority": "medium",
          "durationHours": 2.5,
          "startPct": 0,
          "spanPct": 100
        }
      ]
    },
    "accessibleDescription": "Timeline bar spanning 2.5 hours from 08:00 to 10:30 representing a 180 km rail journey.",
    "hints": [
      "Convert 2 hours 30 minutes into decimal hours: 2.5 hours.",
      "Use average speed = total distance ÷ total time.",
      "Compute 180 ÷ 2.5 (same as 360 ÷ 5)."
    ]
  },
  {
    "id": "apt-p11",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "profit-loss",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Pottery Studio Mug Margin",
    "scenario": "A local pottery studio spends 18 units on clay, glaze, and kiln electricity to produce one ceramic mug, then sells it at the weekend market for 27 units.",
    "prompt": "What is the studio’s profit percentage based on production cost?",
    "numericUnit": "%",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Mug Selling Price",
      "totalValue": 27,
      "unit": "units",
      "segments": [
        {
          "label": "Production Cost",
          "amountLabel": "18 units",
          "value": 18,
          "color": "#38bdf8"
        },
        {
          "label": "Profit Margin",
          "amountLabel": "?",
          "color": "#34d399",
          "isUnknown": true
        }
      ],
      "note": "Profit percentage is computed relative to cost (18 units), not selling price."
    },
    "accessibleDescription": "Price breakdown totaling 27 units split into 18 units production cost and an unknown profit margin.",
    "hints": [
      "Calculate unit profit first: 27 − 18 = 9 units.",
      "Divide profit (9) by production cost (18).",
      "Multiply 0.5 by 100 to convert to a percentage."
    ]
  },
  {
    "id": "apt-p12",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "averages",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Solar Weather Station Daily Output",
    "scenario": "Five small weather stations recorded their daily solar generation in kilowatt-hours (kWh) during a partly cloudy Tuesday.",
    "prompt": "What is the mean daily generation per station in kWh?",
    "numericUnit": "kWh",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Daily Solar Output by Station",
      "xLabel": "Station",
      "yLabel": "kWh",
      "seriesLabel": "Output",
      "points": [
        {
          "label": "S1",
          "value": 14
        },
        {
          "label": "S2",
          "value": 18
        },
        {
          "label": "S3",
          "value": 22
        },
        {
          "label": "S4",
          "value": 16
        },
        {
          "label": "S5",
          "value": 20
        }
      ]
    },
    "accessibleDescription": "Bar chart of five stations producing 14, 18, 22, 16, and 20 kWh respectively.",
    "hints": [
      "Sum all five readings: 14 + 18 + 22 + 16 + 20.",
      "Notice 14 + 22 = 36 and 16 + 20 = 36, plus 18 gives 90.",
      "Divide 90 kWh by 5 stations."
    ]
  },
  {
    "id": "apt-p13",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "averages",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Engineering Sprint Velocity Check",
    "scenario": "A software squad closed four consecutive sprints with quality scores of 78, 84, 90, and 88 points out of 100.",
    "prompt": "What is the squad’s average quality score across those four sprints?",
    "numericUnit": "points",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Sprint Quality Scores",
      "xLabel": "Sprint",
      "yLabel": "Score",
      "seriesLabel": "Points",
      "points": [
        {
          "label": "Sprint 1",
          "value": 78
        },
        {
          "label": "Sprint 2",
          "value": 84
        },
        {
          "label": "Sprint 3",
          "value": 90,
          "highlight": true
        },
        {
          "label": "Sprint 4",
          "value": 88
        }
      ]
    },
    "accessibleDescription": "Bar chart displaying four sprint quality scores: 78, 84, 90, and 88 points.",
    "hints": [
      "Add all four sprint scores together.",
      "78 + 90 = 168 and 84 + 88 = 172; their sum is 340.",
      "Divide 340 by 4 sprints."
    ]
  },
  {
    "id": "apt-p14",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "compound-change",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Independent Newsletter Growth",
    "scenario": "A science newsletter begins May with 1,000 subscribers. It grows by 10% during May, and then grows another 10% during June on top of May’s ending total.",
    "prompt": "How many subscribers does the newsletter have at the end of June?",
    "numericUnit": "subscribers",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Starting Base (May 1)",
      "totalValue": 1000,
      "unit": "subscribers",
      "segments": [
        {
          "label": "Starting Base",
          "amountLabel": "1,000",
          "value": 1000,
          "color": "#38bdf8"
        },
        {
          "label": "May +10%",
          "amountLabel": "+10% of 1,000",
          "color": "#34d399",
          "isUnknown": true
        },
        {
          "label": "June +10%",
          "amountLabel": "+10% of May end",
          "color": "#a855f7",
          "isUnknown": true
        }
      ],
      "note": "Each month’s 10% applies to the previous month’s updated subscriber count."
    },
    "accessibleDescription": "Growth breakdown starting at 1,000 subscribers with sequential +10% increases in May and June.",
    "hints": [
      "After May (+10%): 1,000 × 1.10 = 1,100 subscribers.",
      "In June, take 10% of 1,100 (not 1,000).",
      "Add 110 new subscribers to 1,100."
    ]
  },
  {
    "id": "apt-p15",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "mixtures",
    "difficulty": "easy",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Stage Set Paint Blend",
    "scenario": "A theater crew mixes 6 liters of white base paint with 9 liters of cobalt tint to paint a night-sky backdrop.",
    "prompt": "What percentage of the finished paint mixture is cobalt tint?",
    "numericUnit": "%",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Backdrop Paint Composition (Liters)",
      "groups": [
        {
          "label": "White Base (L)",
          "count": 6,
          "color": "#cbd5e1"
        },
        {
          "label": "Cobalt Tint (L)",
          "count": 9,
          "color": "#3b82f6"
        }
      ],
      "note": "Divide tint volume by total mixed volume."
    },
    "accessibleDescription": "Ratio diagram comparing 6 liters of white base paint and 9 liters of cobalt tint.",
    "hints": [
      "Compute total paint volume: 6 + 9 = 15 liters.",
      "Divide cobalt tint (9 L) by total volume (15 L).",
      "Convert 9/15 = 3/5 into a percentage."
    ]
  },
  {
    "id": "apt-p16",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "percentages",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Cloud Hosting Bill Spike",
    "scenario": "After adding analytics storage, a startup’s monthly cloud hosting bill increased by 20% compared to last month and now stands at 7,200 units.",
    "prompt": "What was last month’s hosting bill before the 20% increase?",
    "numericUnit": "units",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Current Monthly Bill (120%)",
      "totalValue": 7200,
      "unit": "units",
      "segments": [
        {
          "label": "Previous Bill (100%)",
          "amountLabel": "?",
          "color": "#38bdf8",
          "isUnknown": true
        },
        {
          "label": "20% Increase",
          "amountLabel": "20% of previous bill",
          "color": "#f59e0b",
          "isUnknown": true
        }
      ],
      "note": "Divide the current bill by 1.20 — do not subtract 20% of 7,200."
    },
    "accessibleDescription": "Budget bar showing current hosting bill of 7,200 units representing 120% of an unknown previous bill.",
    "hints": [
      "Let the previous bill be x. Then 1.20 × x = 7,200.",
      "Avoid the trap of taking 20% of 7,200 directly.",
      "Solve x = 7,200 ÷ 1.20."
    ]
  },
  {
    "id": "apt-p17",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "percentages",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "multi_select",
    "scenarioTitle": "Clinic Quarterly Budget Audit",
    "scenario": "A neighborhood health clinic allocates its 50,000-unit quarterly budget across four lines: 52% staffing, 18% medical supplies, 20% equipment maintenance, and the remainder to contingency reserve.",
    "prompt": "Select ALL statements that are mathematically accurate.",
    "options": [
      "Staffing consumes 26,000 units",
      "Contingency receives 10% (5,000 units)",
      "Supplies and Equipment combined equal 19,000 units",
      "Contingency is larger than Supplies"
    ],
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Quarterly Clinic Budget",
      "totalValue": 50000,
      "unit": "units",
      "segments": [
        {
          "label": "Staffing",
          "amountLabel": "52%",
          "percent": 52,
          "color": "#22d3ee"
        },
        {
          "label": "Supplies",
          "amountLabel": "18%",
          "percent": 18,
          "color": "#a855f7"
        },
        {
          "label": "Equipment",
          "amountLabel": "20%",
          "percent": 20,
          "color": "#f59e0b"
        },
        {
          "label": "Contingency",
          "amountLabel": "?",
          "color": "#334155",
          "isUnknown": true
        }
      ],
      "note": "Evaluate every option against the 50,000-unit base."
    },
    "accessibleDescription": "Clinic budget bar of 50,000 units split into 52% staffing, 18% supplies, 20% equipment, and unknown contingency.",
    "hints": [
      "Known shares sum to 52% + 18% + 20% = 90%, leaving 10% for contingency.",
      "Since 10% of 50,000 is 5,000, 1% equals 500 units.",
      "Compute each line carefully and check whether contingency (10%) exceeds supplies (18%)."
    ]
  },
  {
    "id": "apt-p18",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "ratios",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Co-Founder Profit Distribution",
    "scenario": "Two design-studio co-founders distribute 42,000 units of annual profit in a 4 : 3 ratio based on their equity agreement.",
    "prompt": "By how many units does the larger share exceed the smaller share?",
    "numericUnit": "units",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Profit Split Ratio (42,000 units total)",
      "groups": [
        {
          "label": "Co-Founder A (4 parts)",
          "count": 4,
          "color": "#22d3ee"
        },
        {
          "label": "Co-Founder B (3 parts)",
          "count": 3,
          "color": "#a855f7"
        }
      ],
      "note": "The difference between shares equals 4 − 3 = 1 ratio part."
    },
    "accessibleDescription": "Ratio bar comparing Co-Founder A (4 parts) and Co-Founder B (3 parts) splitting 42,000 units.",
    "hints": [
      "Total parts = 4 + 3 = 7.",
      "Each part equals 42,000 ÷ 7 = 6,000 units.",
      "The difference between 4 parts and 3 parts is exactly 1 part."
    ]
  },
  {
    "id": "apt-p19",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "ratios",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Topographic Trail Map Scale",
    "scenario": "A hiking club uses a topographic map drawn at a scale of 1 : 25,000 (1 cm on the map represents 25,000 cm on the ground). A planned ridge trail measures 14 cm on the map.",
    "prompt": "What is the actual length of the ridge trail in kilometers?",
    "numericUnit": "km",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "number-line",
      "title": "Map Distance to Real Distance (1 : 25,000)",
      "groups": [
        {
          "label": "Map Trail (cm)",
          "count": 14,
          "color": "#38bdf8"
        },
        {
          "label": "1 km in cm (unit ref)",
          "count": 100000,
          "color": "#475569"
        }
      ],
      "note": "Recall 100 cm = 1 m and 1,000 m = 1 km (so 100,000 cm = 1 km)."
    },
    "accessibleDescription": "Scale diagram showing 14 cm map trail with 1:25,000 conversion ratio and 100,000 cm per km reference.",
    "hints": [
      "Multiply 14 cm by 25,000 to get ground distance in centimeters.",
      "14 × 25,000 = 350,000 cm.",
      "Divide 350,000 cm by 100,000 to convert to kilometers."
    ]
  },
  {
    "id": "apt-p20",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "data-interpretation",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "EV Charging Network Daily Load",
    "scenario": "An electric-vehicle operator logs daily charging sessions and average energy delivered per session across four urban zones.",
    "prompt": "How many total kilowatt-hours (kWh) were delivered across all four zones combined?",
    "numericUnit": "kWh",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "EV Charging Sessions by Zone",
      "xLabel": "Zone",
      "yLabel": "Sessions",
      "seriesLabel": "Sessions",
      "points": [
        {
          "label": "North",
          "value": 20
        },
        {
          "label": "East",
          "value": 35
        },
        {
          "label": "South",
          "value": 25
        },
        {
          "label": "West",
          "value": 40
        }
      ],
      "table": {
        "headers": [
          "Zone",
          "Sessions",
          "Avg kWh / Session"
        ],
        "rows": [
          [
            "North",
            20,
            15
          ],
          [
            "East",
            35,
            12
          ],
          [
            "South",
            25,
            18
          ],
          [
            "West",
            40,
            10
          ]
        ]
      }
    },
    "accessibleDescription": "Chart of EV sessions and table showing North (20×15), East (35×12), South (25×18), and West (40×10) kWh.",
    "hints": [
      "Multiply Sessions × Avg kWh for each zone separately.",
      "North = 300, East = 420, South = 450, West = 400.",
      "Add all four zone totals together."
    ]
  },
  {
    "id": "apt-p21",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "data-interpretation",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "multi_select",
    "scenarioTitle": "Podcast Network Monthly Metrics",
    "scenario": "A producer compares monthly podcast episode releases and total downloads from January to April to judge content efficiency.",
    "prompt": "Select ALL statements supported by the table and chart.",
    "options": [
      "April had the highest downloads per episode (1,350)",
      "Total downloads grew by 50% from January to April",
      "February had higher downloads per episode than March",
      "January through April averaged 4,500 downloads per month"
    ],
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Monthly Total Podcast Downloads",
      "xLabel": "Month",
      "yLabel": "Downloads",
      "seriesLabel": "Downloads",
      "points": [
        {
          "label": "Jan",
          "value": 3600
        },
        {
          "label": "Feb",
          "value": 4400
        },
        {
          "label": "Mar",
          "value": 4600
        },
        {
          "label": "Apr",
          "value": 5400,
          "highlight": true
        }
      ],
      "table": {
        "headers": [
          "Month",
          "Episodes",
          "Total Downloads"
        ],
        "rows": [
          [
            "Jan",
            3,
            3600
          ],
          [
            "Feb",
            4,
            4400
          ],
          [
            "Mar",
            4,
            4600
          ],
          [
            "Apr",
            4,
            5400
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart and table showing Jan (3 ep, 3,600), Feb (4 ep, 4,400), Mar (4 ep, 4,600), and Apr (4 ep, 5,400 downloads).",
    "hints": [
      "Compute downloads per episode: Jan = 1,200; Feb = 1,100; Mar = 1,150; Apr = 1,350.",
      "Check Jan→Apr growth: (5,400 − 3,600) ÷ 3,600 = 50%.",
      "Sum all four months: 3,600 + 4,400 + 4,600 + 5,400 = 18,000, then divide by 4."
    ]
  },
  {
    "id": "apt-p22",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "time-and-work",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Greenhouse Cistern Fill & Drain",
    "scenario": "A greenhouse cistern has two supply pipes and one open relief valve. Pipe A fills the cistern in 6 hours, Pipe B fills it in 4 hours, and the relief valve drains a full cistern in 12 hours.",
    "prompt": "If all three are open simultaneously starting from empty, how many hours does it take to fill the cistern?",
    "numericUnit": "hours",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Individual Tank Cycle Durations",
      "horizonLabel": "12-hour reference window",
      "items": [
        {
          "label": "Pipe A (Fill +)",
          "window": "1 tank / 6 hrs",
          "priority": "medium",
          "durationHours": 6,
          "startPct": 0,
          "spanPct": 50
        },
        {
          "label": "Pipe B (Fill +)",
          "window": "1 tank / 4 hrs",
          "priority": "high",
          "durationHours": 4,
          "startPct": 0,
          "spanPct": 33
        },
        {
          "label": "Relief Valve (Drain −)",
          "window": "−1 tank / 12 hrs",
          "priority": "critical",
          "durationHours": 12,
          "startPct": 0,
          "spanPct": 100
        }
      ]
    },
    "accessibleDescription": "Timeline comparing Pipe A fill time (6 hrs), Pipe B fill time (4 hrs), and Relief Valve drain time (12 hrs).",
    "hints": [
      "Treat filling rates as positive and the drain rate as negative.",
      "Net hourly rate = 1/6 + 1/4 − 1/12 = (2 + 3 − 1) / 12.",
      "Simplify 4/12 to 1/3 tank per hour, then invert."
    ]
  },
  {
    "id": "apt-p23",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "time-and-work",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Data Center Rack Assembly",
    "scenario": "A team of 8 equally skilled technicians takes 9 hours to wire and test a batch of server racks.",
    "prompt": "Working at the same individual rate, how many hours would 12 technicians take to finish the exact same batch?",
    "numericUnit": "hours",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "work-rate",
      "title": "Crew Size vs. Total Labor Hours",
      "groups": [
        {
          "label": "Current Crew (8 techs)",
          "count": 8,
          "color": "#38bdf8",
          "rateLabel": "8 techs × 9 hrs"
        },
        {
          "label": "Expanded Crew (12 techs)",
          "count": 12,
          "color": "#34d399",
          "rateLabel": "12 techs × ? hrs"
        }
      ],
      "note": "Total technician-hours remain constant when crew size increases."
    },
    "accessibleDescription": "Work-rate comparison between 8 technicians finishing in 9 hours and 12 technicians finishing in an unknown number of hours.",
    "hints": [
      "Compute total work in technician-hours: 8 × 9 = 72.",
      "Keep total work fixed at 72 technician-hours.",
      "Divide 72 by 12 technicians."
    ]
  },
  {
    "id": "apt-p24",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "probability",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Dual Circuit Quality Gate",
    "scenario": "A quality lab tests two independent circuit boards in sequence. Board A passes inspection 80% of the time, and Board B passes 75% of the time.",
    "prompt": "What is the percentage probability that BOTH boards pass inspection?",
    "numericUnit": "%",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "probability",
      "title": "Independent Pass Probabilities",
      "groups": [
        {
          "label": "Board A Pass Rate",
          "count": 80,
          "color": "#22d3ee",
          "rateLabel": "80% (0.80)"
        },
        {
          "label": "Board B Pass Rate",
          "count": 75,
          "color": "#a855f7",
          "rateLabel": "75% (0.75)"
        }
      ],
      "note": "For independent events, multiply individual probabilities."
    },
    "accessibleDescription": "Probability chart displaying independent pass rates: Board A at 80% and Board B at 75%.",
    "hints": [
      "Convert percentages to decimals: 0.80 and 0.75.",
      "Multiply 0.80 × 0.75 (note 0.75 = 3/4).",
      "Convert the product back to a percentage."
    ]
  },
  {
    "id": "apt-p25",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "probability",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Microchip Sampling Without Replacement",
    "scenario": "A tray holds 4 defective microchips and 6 working microchips. An engineer pulls 2 chips at random one after the other without putting the first chip back.",
    "prompt": "What is the probability that both selected chips are working?",
    "options": [
      "1/3",
      "9/25",
      "2/5",
      "3/5"
    ],
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "probability",
      "title": "Microchip Tray Inventory (10 Total)",
      "groups": [
        {
          "label": "Working Chips",
          "count": 6,
          "color": "#34d399"
        },
        {
          "label": "Defective Chips",
          "count": 4,
          "color": "#f43f5e"
        }
      ],
      "note": "After the first chip is removed, only 9 chips remain in the tray."
    },
    "accessibleDescription": "Inventory bars showing 6 working and 4 defective microchips before two draws without replacement.",
    "hints": [
      "First draw probability of working = 6/10.",
      "After removing one working chip, 5 working remain out of 9 total.",
      "Multiply (6/10) × (5/9) and simplify."
    ]
  },
  {
    "id": "apt-p26",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "speed-distance",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Round-Trip Courier Van Speed",
    "scenario": "A courier van drives 120 km outbound along a clear highway at 60 km/h, then returns the exact same 120 km through heavy traffic at 40 km/h.",
    "prompt": "What is the van’s true average speed for the entire round trip?",
    "numericUnit": "km/h",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Outbound vs. Return Leg (120 km each)",
      "horizonLabel": "Total trip time = sum of both legs",
      "items": [
        {
          "label": "Outbound (120 km @ 60 km/h)",
          "window": "Leg 1",
          "priority": "medium",
          "startPct": 0,
          "spanPct": 40
        },
        {
          "label": "Return (120 km @ 40 km/h)",
          "window": "Leg 2",
          "priority": "high",
          "startPct": 40,
          "spanPct": 60
        }
      ]
    },
    "accessibleDescription": "Timeline showing two 120 km legs: outbound at 60 km/h and slower return at 40 km/h.",
    "hints": [
      "Do NOT simply average 60 and 40 — the van spends more time at 40 km/h.",
      "Find each leg’s time: 120 ÷ 60 = 2 h outbound; 120 ÷ 40 = 3 h return.",
      "Divide total distance (240 km) by total time (5 h)."
    ]
  },
  {
    "id": "apt-p27",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "speed-distance",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Approaching Freight Trains",
    "scenario": "Two freight trains start 360 km apart on parallel tracks and travel directly toward each other at constant speeds of 55 km/h and 65 km/h.",
    "prompt": "After how many hours will the fronts of the two trains pass each other?",
    "numericUnit": "hours",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Combined Closing Distance (360 km)",
      "horizonLabel": "Relative closing speed",
      "items": [
        {
          "label": "Westbound Train (55 km/h →)",
          "window": "Starts at km 0",
          "priority": "medium",
          "startPct": 0,
          "spanPct": 46
        },
        {
          "label": "Eastbound Train (← 65 km/h)",
          "window": "Starts at km 360",
          "priority": "high",
          "startPct": 46,
          "spanPct": 54
        }
      ]
    },
    "accessibleDescription": "Diagram showing two trains 360 km apart approaching each other at 55 km/h and 65 km/h.",
    "hints": [
      "When objects move toward each other, add their speeds to find closing speed.",
      "Closing speed = 55 + 65 = 120 km/h.",
      "Divide the 360 km gap by 120 km/h."
    ]
  },
  {
    "id": "apt-p28",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "profit-loss",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Bike Shop Seasonal Markup & Sale",
    "scenario": "A bicycle shop buys a commuter bike wholesale for 500 units. It marks the price up by 40% to set the sticker price, then applies a 15% seasonal discount on the sticker price.",
    "prompt": "What is the final sale price paid by the customer?",
    "numericUnit": "units",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Wholesale Cost Base",
      "totalValue": 500,
      "unit": "units",
      "segments": [
        {
          "label": "Wholesale Cost",
          "amountLabel": "500 units",
          "value": 500,
          "color": "#38bdf8"
        },
        {
          "label": "+40% Markup",
          "amountLabel": "?",
          "color": "#a855f7",
          "isUnknown": true
        },
        {
          "label": "−15% Sale Discount",
          "amountLabel": "off sticker price",
          "color": "#34d399",
          "isUnknown": true
        }
      ],
      "note": "Apply the 40% markup first, then subtract 15% of that new sticker price."
    },
    "accessibleDescription": "Pricing sequence starting from 500 units wholesale, marked up 40%, then discounted 15%.",
    "hints": [
      "Sticker price = 500 × 1.40 = 700 units.",
      "Discount = 15% of 700 = 105 units.",
      "Subtract 105 from 700 to get the final sale price."
    ]
  },
  {
    "id": "apt-p29",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "profit-loss",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Two Crates Sold at Equal Revenue",
    "scenario": "A merchant sells two specialty crates for 1,200 units each. On the first crate the merchant earns a 20% profit; on the second crate the merchant suffers a 20% loss.",
    "prompt": "What is the merchant’s net outcome across both sales combined?",
    "options": [
      "Break-even (0 units)",
      "Net loss of 100 units",
      "Net profit of 100 units",
      "Net loss of 40 units"
    ],
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Combined Revenue",
      "totalValue": 2400,
      "unit": "units",
      "segments": [
        {
          "label": "Crate 1 Sale (+20% profit)",
          "amountLabel": "1,200 units",
          "value": 1200,
          "color": "#34d399"
        },
        {
          "label": "Crate 2 Sale (−20% loss)",
          "amountLabel": "1,200 units",
          "value": 1200,
          "color": "#f43f5e"
        }
      ],
      "note": "Find each crate’s original cost separately before summing total cost."
    },
    "accessibleDescription": "Revenue bar totaling 2,400 units across Crate 1 (sold at 20% profit) and Crate 2 (sold at 20% loss).",
    "hints": [
      "Crate 1 cost: 1,200 ÷ 1.20 = 1,000 units.",
      "Crate 2 cost: 1,200 ÷ 0.80 = 1,500 units.",
      "Compare combined cost (2,500) to combined revenue (2,400)."
    ]
  },
  {
    "id": "apt-p30",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "averages",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Workshop Score Subgroup Mean",
    "scenario": "A coding cohort of 20 students averaged 75 points on a midterm assessment. The top 5 scorers averaged 90 points.",
    "prompt": "What was the average score of the remaining 15 students?",
    "numericUnit": "points",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Known Cohort & Top Subgroup Averages",
      "xLabel": "Group",
      "yLabel": "Avg Score",
      "seriesLabel": "Mean",
      "points": [
        {
          "label": "All 20",
          "value": 75
        },
        {
          "label": "Top 5",
          "value": 90,
          "highlight": true
        }
      ],
      "table": {
        "headers": [
          "Group",
          "Students",
          "Average Score"
        ],
        "rows": [
          [
            "Entire Cohort",
            20,
            75
          ],
          [
            "Top Scorers",
            5,
            90
          ],
          [
            "Remaining",
            15,
            "?"
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart and table showing 20 students averaging 75, top 5 averaging 90, and remaining 15 unknown.",
    "hints": [
      "Total points for all 20 students = 20 × 75 = 1,500.",
      "Total points for top 5 students = 5 × 90 = 450.",
      "Subtract 450 from 1,500, then divide by 15."
    ]
  },
  {
    "id": "apt-p31",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "averages",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Combined Water Lab Sample Mean",
    "scenario": "Lab A measured 12 water samples with an average mineral reading of 40 mg/L. Lab B measured 8 samples with an average reading of 55 mg/L.",
    "prompt": "What is the overall weighted mean across all 20 samples?",
    "options": [
      "45.0 mg/L",
      "46.0 mg/L",
      "47.5 mg/L",
      "49.0 mg/L"
    ],
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Lab Sample Readings (Weighted Groups)",
      "xLabel": "Lab",
      "yLabel": "Mean (mg/L)",
      "seriesLabel": "Mean",
      "points": [
        {
          "label": "Lab A (n=12)",
          "value": 40
        },
        {
          "label": "Lab B (n=8)",
          "value": 55,
          "highlight": true
        }
      ],
      "table": {
        "headers": [
          "Lab",
          "Samples (n)",
          "Mean (mg/L)"
        ],
        "rows": [
          [
            "Lab A",
            12,
            40
          ],
          [
            "Lab B",
            8,
            55
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart showing Lab A (12 samples, mean 40) and Lab B (8 samples, mean 55).",
    "hints": [
      "Do not take the simple average (47.5) because sample counts differ.",
      "Sum totals: (12 × 40) + (8 × 55) = 480 + 440 = 920.",
      "Divide 920 by 20 total samples."
    ]
  },
  {
    "id": "apt-p32",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "compound-change",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Transit Ridership Recovery",
    "scenario": "A town’s bus system carried 40,000 weekly riders at baseline. During track repairs in Year 1 ridership dropped 10%, then after new electric buses launched in Year 2 ridership rose 20% over Year 1.",
    "prompt": "How many weekly riders did the system carry at the end of Year 2?",
    "numericUnit": "riders",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Baseline Weekly Ridership",
      "totalValue": 40000,
      "unit": "riders",
      "segments": [
        {
          "label": "Baseline",
          "amountLabel": "40,000 riders",
          "value": 40000,
          "color": "#38bdf8"
        },
        {
          "label": "Year 1 (−10%)",
          "amountLabel": "?",
          "color": "#f43f5e",
          "isUnknown": true
        },
        {
          "label": "Year 2 (+20%)",
          "amountLabel": "on Year 1 count",
          "color": "#34d399",
          "isUnknown": true
        }
      ],
      "note": "Apply the 10% drop first, then multiply by 1.20 for Year 2."
    },
    "accessibleDescription": "Sequential ridership chart starting at 40,000 riders, dropping 10% in Year 1, then growing 20% in Year 2.",
    "hints": [
      "Year 1 riders = 40,000 × 0.90 = 36,000.",
      "Increase Year 1 by 20%: 36,000 × 1.20.",
      "Note that net change is +8% (0.9 × 1.2 = 1.08), not +10%."
    ]
  },
  {
    "id": "apt-p33",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "compound-change",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Two-Year SaaS Revenue Projection",
    "scenario": "A B2B software tool closed Year 0 with 200,000 units of annual revenue. Finance forecasts compounded annual growth of exactly 15% per year for the next two years.",
    "prompt": "What is the projected annual revenue at the end of Year 2?",
    "numericUnit": "units",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Revenue Growth Forecast (+15% / yr)",
      "xLabel": "Year",
      "yLabel": "Revenue (units)",
      "seriesLabel": "Revenue",
      "points": [
        {
          "label": "Year 0",
          "value": 200000
        },
        {
          "label": "Year 1",
          "value": 230000
        }
      ],
      "table": {
        "headers": [
          "Year",
          "Growth Factor",
          "Revenue (units)"
        ],
        "rows": [
          [
            "Year 0",
            "Base",
            200000
          ],
          [
            "Year 1",
            "× 1.15",
            230000
          ],
          [
            "Year 2",
            "× 1.15",
            "?"
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart and table showing Year 0 revenue of 200,000, Year 1 revenue of 230,000, and unknown Year 2 revenue.",
    "hints": [
      "Multiply Year 1 revenue (230,000) by 1.15.",
      "Break 15% of 230,000 into 10% (23,000) + 5% (11,500) = 34,500.",
      "Add 34,500 to 230,000."
    ]
  },
  {
    "id": "apt-p34",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "mixtures",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Marine Lab Saline Blend",
    "scenario": "A marine biology lab pours 20 L of 10% saline solution together with 30 L of 20% saline solution into a single holding tank.",
    "prompt": "What is the saline concentration (%) of the combined 50 L mixture?",
    "numericUnit": "%",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Combined Saline Volumes (50 L Total)",
      "groups": [
        {
          "label": "10% Solution (20 L)",
          "count": 20,
          "color": "#38bdf8",
          "rateLabel": "20 L @ 10%"
        },
        {
          "label": "20% Solution (30 L)",
          "count": 30,
          "color": "#22d3ee",
          "rateLabel": "30 L @ 20%"
        }
      ],
      "note": "Find the total dissolved salt in liters equivalent, then divide by 50 L."
    },
    "accessibleDescription": "Mixture diagram showing 20 L of 10% saline combined with 30 L of 20% saline.",
    "hints": [
      "Salt in 20 L of 10% = 2 L equivalent.",
      "Salt in 30 L of 20% = 6 L equivalent.",
      "Total salt = 8 L out of 50 L total; multiply by 100."
    ]
  },
  {
    "id": "apt-p35",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "mixtures",
    "difficulty": "medium",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Coffee Roaster Custom Espresso Blend",
    "scenario": "A coffee roaster blends Arabica beans costing 18 units/kg with Robusta beans costing 10 units/kg to create a 40 kg house blend costing exactly 15 units/kg.",
    "prompt": "How many kilograms of Arabica beans are in the 40 kg blend?",
    "numericUnit": "kg",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Target 40 kg Blend Cost (15 units/kg)",
      "groups": [
        {
          "label": "Arabica (18 units/kg)",
          "count": 0,
          "color": "#92400e",
          "unknown": true
        },
        {
          "label": "Robusta (10 units/kg)",
          "count": 0,
          "color": "#b45309",
          "unknown": true
        }
      ],
      "note": "Total blend weight = 40 kg; total blend value = 40 × 15 = 600 units."
    },
    "accessibleDescription": "Blend diagram for 40 kg at 15 units/kg made from unknown kg of Arabica (18/kg) and Robusta (10/kg).",
    "hints": [
      "Total value required: 40 × 15 = 600 units.",
      "Let Arabica be x kg and Robusta be (40 − x) kg: 18x + 10(40 − x) = 600.",
      "Simplify 8x + 400 = 600 and solve for x."
    ]
  },
  {
    "id": "apt-p36",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "percentages",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Reversing a Retail Price Hike",
    "scenario": "A hardware chain raised the price of a cordless drill by 25% earlier this quarter. Sales slowed, so leadership wants to reduce the new price back to the exact original price.",
    "prompt": "By what percentage must the new price be reduced to restore the original price?",
    "numericUnit": "%",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "New Price Index (After +25%)",
      "totalValue": 125,
      "unit": "index pts",
      "segments": [
        {
          "label": "Original Price",
          "amountLabel": "100 pts",
          "value": 100,
          "color": "#38bdf8"
        },
        {
          "label": "Added Markup (+25)",
          "amountLabel": "25 pts to remove",
          "value": 25,
          "color": "#f59e0b"
        }
      ],
      "note": "The reduction percentage is measured against the new base (125), not 100."
    },
    "accessibleDescription": "Index bar of 125 points composed of original 100-point price plus a 25-point hike.",
    "hints": [
      "Use an easy starting price of 100 → new price becomes 125.",
      "To return to 100, you must subtract 25 from 125.",
      "Compute (25 ÷ 125) × 100."
    ]
  },
  {
    "id": "apt-p37",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "ratios",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Foundry Brass Alloy Rebalancing",
    "scenario": "A foundry holds 64 kg of molten brass with a copper-to-zinc ratio of 5 : 3. Engineers must add pure zinc (without changing copper) until the copper-to-zinc ratio becomes exactly 1 : 1.",
    "prompt": "How many kilograms of pure zinc must be added?",
    "numericUnit": "kg",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Current 64 kg Alloy Composition (5 : 3)",
      "groups": [
        {
          "label": "Copper (5 parts — fixed)",
          "count": 40,
          "color": "#f59e0b"
        },
        {
          "label": "Zinc (3 parts — add more)",
          "count": 24,
          "color": "#94a3b8"
        }
      ],
      "note": "Copper stays fixed at 40 kg; match zinc to reach a 1 : 1 ratio."
    },
    "accessibleDescription": "Alloy ratio bar showing 40 kg copper and 24 kg zinc before adding extra zinc.",
    "hints": [
      "Confirm initial masses: 64 ÷ 8 = 8 kg per part → 40 kg copper, 24 kg zinc.",
      "For a 1 : 1 ratio, zinc must equal copper (40 kg).",
      "Subtract current zinc (24 kg) from target zinc (40 kg)."
    ]
  },
  {
    "id": "apt-p38",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "ratios",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "multi_select",
    "scenarioTitle": "Concert Hall Tiered Revenue",
    "scenario": "A 900-seat amphitheater divides seats across Gold, Silver, and Bronze tiers in the ratio 2 : 5 : 8. Sold-out prices are 120 units (Gold), 75 units (Silver), and 40 units (Bronze).",
    "prompt": "Select ALL statements that are true for a sold-out show.",
    "options": [
      "Silver section has 300 seats",
      "Bronze generates more total ticket revenue than Gold",
      "A sold-out venue generates 56,100 units in total",
      "Gold tickets generate the largest share of revenue"
    ],
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Seating Tier Ratio (900 Total Seats)",
      "groups": [
        {
          "label": "Gold (120 units/seat)",
          "count": 2,
          "color": "#fbbf24",
          "rateLabel": "2 parts"
        },
        {
          "label": "Silver (75 units/seat)",
          "count": 5,
          "color": "#cbd5e1",
          "rateLabel": "5 parts"
        },
        {
          "label": "Bronze (40 units/seat)",
          "count": 8,
          "color": "#b45309",
          "rateLabel": "8 parts"
        }
      ],
      "note": "Find seats per part (900 ÷ 15) before multiplying by each tier price."
    },
    "accessibleDescription": "Ratio chart of seating tiers Gold (2 parts, 120), Silver (5 parts, 75), Bronze (8 parts, 40) totaling 900 seats.",
    "hints": [
      "Total parts = 15 → 60 seats per part → Gold 120, Silver 300, Bronze 480.",
      "Compute tier revenue: Gold = 14,400; Silver = 22,500; Bronze = 19,200.",
      "Add all three tier revenues and compare highest earner."
    ]
  },
  {
    "id": "apt-p39",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "data-interpretation",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Regional Clinic Weighted Wait Time",
    "scenario": "A health network tracks patient volume and mean waiting time across three outpatient clinics to evaluate overall patient experience.",
    "prompt": "What is the overall weighted average wait time (in minutes) per patient across all three clinics?",
    "numericUnit": "minutes",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Daily Patients by Clinic",
      "xLabel": "Clinic",
      "yLabel": "Patients",
      "seriesLabel": "Patients",
      "points": [
        {
          "label": "Central",
          "value": 120
        },
        {
          "label": "Harbor",
          "value": 80
        },
        {
          "label": "Northside",
          "value": 200,
          "highlight": true
        }
      ],
      "table": {
        "headers": [
          "Clinic",
          "Patients",
          "Avg Wait (min)"
        ],
        "rows": [
          [
            "Central",
            120,
            15
          ],
          [
            "Harbor",
            80,
            25
          ],
          [
            "Northside",
            200,
            10
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart and table showing Central (120 patients, 15 min), Harbor (80, 25 min), Northside (200, 10 min).",
    "hints": [
      "Total patient-minutes = (120 × 15) + (80 × 25) + (200 × 10).",
      "That equals 1,800 + 2,000 + 2,000 = 5,800 patient-minutes.",
      "Divide 5,800 by total patients (120 + 80 + 200 = 400)."
    ]
  },
  {
    "id": "apt-p40",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "time-and-work",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Split Security Audit Schedule",
    "scenario": "Team Alpha can complete a security audit alone in 12 days, and Team Beta can complete it alone in 18 days. Both teams work together for 4 days, then Team Alpha is reassigned to another incident.",
    "prompt": "How many additional days does Team Beta need working alone to finish the remaining audit?",
    "numericUnit": "days",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Two-Phase Audit Execution",
      "horizonLabel": "Days worked",
      "items": [
        {
          "label": "Phase 1: Alpha + Beta together",
          "window": "4 days",
          "priority": "medium",
          "durationHours": 4,
          "startPct": 0,
          "spanPct": 35
        },
        {
          "label": "Phase 2: Beta alone",
          "window": "? days remaining",
          "priority": "high",
          "startPct": 35,
          "spanPct": 65
        }
      ]
    },
    "accessibleDescription": "Timeline splitting the audit into 4 days with Alpha and Beta together followed by unknown days with Beta alone.",
    "hints": [
      "Combined daily rate = 1/12 + 1/18 = 5/36 of the audit per day.",
      "In 4 days together they finish 4 × 5/36 = 5/9 of the audit, leaving 4/9.",
      "Divide remaining work (4/9) by Beta’s solo rate (1/18 per day)."
    ]
  },
  {
    "id": "apt-p41",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "time-and-work",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Alternating Excavator Shift Plan",
    "scenario": "Only one excavator fits in a narrow utility trench at a time. Machine A alone finishes the trench in 10 days; Machine B alone finishes it in 15 days. They alternate single-day shifts starting with Machine A on Day 1.",
    "prompt": "At the end of which day is the trench completely excavated?",
    "options": [
      "Day 11",
      "Day 12",
      "Day 13",
      "Day 14"
    ],
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Alternating 2-Day Work Cycle",
      "horizonLabel": "Repeating A–B pattern",
      "items": [
        {
          "label": "Odd Days: Machine A",
          "window": "1/10 trench / shift",
          "priority": "medium",
          "startPct": 0,
          "spanPct": 50
        },
        {
          "label": "Even Days: Machine B",
          "window": "1/15 trench / shift",
          "priority": "high",
          "startPct": 50,
          "spanPct": 50
        }
      ]
    },
    "accessibleDescription": "Timeline illustrating alternating shifts: Machine A (1/10 per day) on odd days and Machine B (1/15 per day) on even days.",
    "hints": [
      "Compute work done in one full 2-day cycle (A then B): 1/10 + 1/15.",
      "3/30 + 2/30 = 5/30 = 1/6 of the trench every 2 days.",
      "Multiply 6 full cycles × 2 days per cycle."
    ]
  },
  {
    "id": "apt-p42",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "probability",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Redundant Satellite Link Reliability",
    "scenario": "A remote research station transmits telemetry over 3 independent backup links. During a solar storm, each link has a 20% probability of dropping offline independently.",
    "prompt": "What is the percentage probability that AT LEAST ONE link stays online?",
    "numericUnit": "%",
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "probability",
      "title": "Per-Link Storm Failure Risk",
      "groups": [
        {
          "label": "Link 1 Fail",
          "count": 20,
          "color": "#f43f5e",
          "rateLabel": "20% fail"
        },
        {
          "label": "Link 2 Fail",
          "count": 20,
          "color": "#f43f5e",
          "rateLabel": "20% fail"
        },
        {
          "label": "Link 3 Fail",
          "count": 20,
          "color": "#f43f5e",
          "rateLabel": "20% fail"
        }
      ],
      "note": "Use the complement rule: 1 − P(all three fail)."
    },
    "accessibleDescription": "Reliability bars showing three independent links each having a 20% probability of failure.",
    "hints": [
      "The only failure case is ALL 3 links dropping offline simultaneously.",
      "Compute P(all fail) = 0.2 × 0.2 × 0.2 = 0.008.",
      "Subtract 0.008 from 1 and convert to a percentage."
    ]
  },
  {
    "id": "apt-p43",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "probability",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Defect Trace Across Two Factories",
    "scenario": "A beverage distributor sources 60% of its glass bottles from Factory A (2% defect rate) and 40% from Factory B (5% defect rate). One bottle pulled from a shipment is found to be defective.",
    "prompt": "What is the probability that this defective bottle came from Factory B?",
    "options": [
      "40.0%",
      "50.0%",
      "62.5%",
      "71.4%"
    ],
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "probability",
      "title": "Production Share & Defect Rates",
      "groups": [
        {
          "label": "Factory A (2% defect)",
          "count": 60,
          "color": "#38bdf8",
          "rateLabel": "60% share · 2% def."
        },
        {
          "label": "Factory B (5% defect)",
          "count": 40,
          "color": "#a855f7",
          "rateLabel": "40% share · 5% def."
        }
      ],
      "note": "Compare defective bottles per 1,000 produced by each factory."
    },
    "accessibleDescription": "Comparison of Factory A (60% share, 2% defect) and Factory B (40% share, 5% defect).",
    "hints": [
      "Out of 1,000 bottles: Factory A makes 600 (12 defective); Factory B makes 400 (20 defective).",
      "Total defective bottles = 12 + 20 = 32.",
      "Compute 20 ÷ 32 as a percentage."
    ]
  },
  {
    "id": "apt-p44",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "speed-distance",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "River Ferry Current Calculation",
    "scenario": "A river ferry travels 60 km downstream with the current in 3 hours. Returning upstream against the same steady current, the 60 km trip takes 5 hours.",
    "prompt": "What is the speed of the river current in km/h?",
    "numericUnit": "km/h",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "60 km Ferry Trip Times",
      "horizonLabel": "8 hours round trip",
      "items": [
        {
          "label": "Downstream (60 km)",
          "window": "3 hours (boat + current)",
          "priority": "medium",
          "durationHours": 3,
          "startPct": 0,
          "spanPct": 37.5
        },
        {
          "label": "Upstream (60 km)",
          "window": "5 hours (boat − current)",
          "priority": "high",
          "durationHours": 5,
          "startPct": 37.5,
          "spanPct": 62.5
        }
      ]
    },
    "accessibleDescription": "Timeline comparing 60 km downstream (3 hrs) and 60 km upstream (5 hrs).",
    "hints": [
      "Downstream speed = 60 ÷ 3 = 20 km/h (boat + current).",
      "Upstream speed = 60 ÷ 5 = 12 km/h (boat − current).",
      "Current speed = (downstream − upstream) ÷ 2."
    ]
  },
  {
    "id": "apt-p45",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "speed-distance",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Express Train Overtake Clearance",
    "scenario": "A 180 m express train traveling at 90 km/h overtakes a 120 m freight train traveling in the same direction on an adjacent track at 54 km/h.",
    "prompt": "From the moment the express train’s nose aligns with the freight train’s tail, how many seconds until the express train completely clears the freight train?",
    "numericUnit": "seconds",
    "visualizationType": "timeline",
    "visualizationData": {
      "title": "Relative Lengths to Clear (Same Direction)",
      "horizonLabel": "Total relative distance = 180 m + 120 m",
      "items": [
        {
          "label": "Express Train (90 km/h)",
          "window": "180 m long",
          "priority": "high",
          "startPct": 0,
          "spanPct": 60
        },
        {
          "label": "Freight Train (54 km/h)",
          "window": "120 m long",
          "priority": "medium",
          "startPct": 60,
          "spanPct": 40
        }
      ]
    },
    "accessibleDescription": "Diagram showing a 180 m express train at 90 km/h overtaking a 120 m freight train at 54 km/h.",
    "hints": [
      "Convert relative speed to m/s: (90 − 54) = 36 km/h; multiply by 5/18 to get 10 m/s.",
      "To clear completely, total relative distance is the sum of BOTH train lengths (300 m).",
      "Divide 300 m by 10 m/s."
    ]
  },
  {
    "id": "apt-p46",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "profit-loss",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Target Margin Pricing Adjustment",
    "scenario": "A wholesale distributor sells a commercial espresso grinder for 960 units, which yields a 20% profit over unit cost. For next quarter, management wants a 35% profit over that same unit cost.",
    "prompt": "What should the new selling price be?",
    "numericUnit": "units",
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Current Selling Price (120% of Cost)",
      "totalValue": 960,
      "unit": "units",
      "segments": [
        {
          "label": "Base Cost (100%)",
          "amountLabel": "?",
          "color": "#38bdf8",
          "isUnknown": true
        },
        {
          "label": "Current Profit (+20%)",
          "amountLabel": "20% of cost",
          "color": "#34d399",
          "isUnknown": true
        }
      ],
      "note": "Find the underlying 100% cost first, then scale it to 135%."
    },
    "accessibleDescription": "Price bar of 960 units representing 120% of an unknown base cost.",
    "hints": [
      "Compute unit cost: 960 ÷ 1.20 = 800 units.",
      "For a 35% profit, multiply cost (800) by 1.35.",
      "800 + (0.35 × 800) = 800 + 280."
    ]
  },
  {
    "id": "apt-p47",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "averages",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "multi_select",
    "scenarioTitle": "Cold-Chain Spoilage Outlier Analysis",
    "scenario": "A logistics manager reviews five months of spoiled produce crates, noting that a single freezer outage in May caused an extreme spike.",
    "prompt": "Select ALL accurate statistical statements about this dataset.",
    "options": [
      "The mean (20) exceeds the median (14) by 6 cases",
      "Dropping the highest and lowest months gives a trimmed mean of 14 cases",
      "Correcting May from 48 to 18 lowers the five-month mean to 14 cases",
      "Replacing May with 18 changes the median from 14 to 12 cases"
    ],
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Monthly Spoiled Crates (Outlier Highlighted)",
      "xLabel": "Month",
      "yLabel": "Crates",
      "seriesLabel": "Spoiled",
      "points": [
        {
          "label": "Jan",
          "value": 12
        },
        {
          "label": "Feb",
          "value": 14
        },
        {
          "label": "Mar",
          "value": 10
        },
        {
          "label": "Apr",
          "value": 16
        },
        {
          "label": "May",
          "value": 48,
          "highlight": true
        }
      ],
      "table": {
        "headers": [
          "Month",
          "Spoiled Crates"
        ],
        "rows": [
          [
            "Jan",
            12
          ],
          [
            "Feb",
            14
          ],
          [
            "Mar",
            10
          ],
          [
            "Apr",
            16
          ],
          [
            "May",
            48
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart of spoiled crates: Jan 12, Feb 14, Mar 10, Apr 16, May 48 (highlighted outlier).",
    "hints": [
      "Sort the values ascending: 10, 12, 14, 16, 48.",
      "Check sum (100 ÷ 5 = 20 mean) and middle value (14 median).",
      "Re-sort with May = 18: 10, 12, 14, 16, 18 — notice the middle value stays unchanged!"
    ]
  },
  {
    "id": "apt-p48",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "compound-change",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "numerical",
    "scenarioTitle": "Grid Battery Capacity Degradation",
    "scenario": "A microgrid battery bank starts with 1,000 kWh of usable capacity. Due to heavy cycling, it retains only 90% of the previous year’s capacity each year (a compounded 10% annual loss).",
    "prompt": "What is its usable capacity in kWh at the end of Year 3?",
    "numericUnit": "kWh",
    "visualizationType": "bar-chart",
    "visualizationData": {
      "title": "Annual Battery Capacity Retention (90% / yr)",
      "xLabel": "Year",
      "yLabel": "kWh",
      "seriesLabel": "Capacity",
      "points": [
        {
          "label": "Year 0",
          "value": 1000
        },
        {
          "label": "Year 1",
          "value": 900
        },
        {
          "label": "Year 2",
          "value": 810
        }
      ],
      "table": {
        "headers": [
          "Year",
          "Retention Factor",
          "Capacity (kWh)"
        ],
        "rows": [
          [
            "Year 0",
            "Base",
            1000
          ],
          [
            "Year 1",
            "× 0.90",
            900
          ],
          [
            "Year 2",
            "× 0.90",
            810
          ],
          [
            "Year 3",
            "× 0.90",
            "?"
          ]
        ]
      }
    },
    "accessibleDescription": "Bar chart showing battery capacity falling from 1,000 to 900 to 810 kWh, with Year 3 unknown.",
    "hints": [
      "Do not subtract 30% directly from 1,000.",
      "Multiply Year 2 capacity (810 kWh) by 0.90.",
      "Subtract 81 (10% of 810) from 810."
    ]
  },
  {
    "id": "apt-p49",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "compound-change",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "scenario_mcq",
    "scenarioTitle": "Simple vs. Compound Interest Gap",
    "scenario": "Two students each deposit 10,000 units into separate savings plans at a 10% annual interest rate for 2 years. Plan A pays simple interest; Plan B compounds interest annually.",
    "prompt": "How much MORE does Plan B have than Plan A at the end of Year 2?",
    "options": [
      "50 units",
      "100 units",
      "200 units",
      "1,000 units"
    ],
    "visualizationType": "budget",
    "visualizationData": {
      "totalLabel": "Plan A Ending Balance (Simple)",
      "totalValue": 12000,
      "unit": "units",
      "segments": [
        {
          "label": "Principal",
          "amountLabel": "10,000 units",
          "value": 10000,
          "color": "#38bdf8"
        },
        {
          "label": "Year 1 Simple",
          "amountLabel": "1,000 units",
          "value": 1000,
          "color": "#34d399"
        },
        {
          "label": "Year 2 Simple",
          "amountLabel": "1,000 units",
          "value": 1000,
          "color": "#22d3ee"
        }
      ],
      "note": "Plan B earns an extra 10% interest on Year 1’s interest."
    },
    "accessibleDescription": "Breakdown of Plan A simple interest totaling 12,000 units over 2 years to compare against Plan B compounded.",
    "hints": [
      "Plan A total = 10,000 + 1,000 + 1,000 = 12,000 units.",
      "Plan B Year 1 = 11,000; Year 2 = 11,000 × 1.10 = 12,100 units.",
      "Subtract Plan A from Plan B."
    ]
  },
  {
    "id": "apt-p50",
    "skillSlug": "quantitative-aptitude",
    "conceptSlug": "mixtures",
    "difficulty": "hard",
    "isInitial": false,
    "reviewStatus": "reviewed",
    "questionType": "multi_select",
    "scenarioTitle": "Coolant Tank Drain & Dilution",
    "scenario": "A server-room cooling tank holds 60 L of a 40% glycol mixture. A technician drains 15 L of mixed coolant and immediately refills the tank with 15 L of pure water.",
    "prompt": "Select ALL accurate statements after the refill.",
    "options": [
      "Draining 15 L removes exactly 6 L of pure glycol",
      "After adding 15 L of pure water, the tank contains 18 L of pure glycol",
      "The final glycol concentration is 30%",
      "The final glycol concentration is 25%"
    ],
    "visualizationType": "ratio",
    "visualizationData": {
      "variant": "ratio",
      "title": "Starting Tank Composition (60 L @ 40% Glycol)",
      "groups": [
        {
          "label": "Pure Glycol (40%)",
          "count": 24,
          "color": "#22d3ee"
        },
        {
          "label": "Water (60%)",
          "count": 36,
          "color": "#3b82f6"
        }
      ],
      "note": "Drained fluid leaves at the exact current concentration (40% glycol)."
    },
    "accessibleDescription": "Tank ratio chart showing 24 L glycol and 36 L water before draining 15 L and refilling with pure water.",
    "hints": [
      "Draining 15 L removes 40% glycol = 0.40 × 15 = 6 L glycol.",
      "Remaining pure glycol = 24 − 6 = 18 L (adding water adds 0 L glycol).",
      "Final concentration = 18 ÷ 60 = 30%."
    ]
  }
];
