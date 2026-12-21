import type { PublicQuestion } from '../../types';

/**
 * 50 distinct scenario-based SQL practice questions (separate from the 5 diagnostic items).
 * Zero answer keys are bundled here — authoritative grading keys live strictly in
 * backend/src/data/practiceKeys/sql.ts.
 */
export const SQL_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= EASY (15: sql-p01 – sql-p15) =================
  {
    id: 'sql-p01',
    skillSlug: 'sql',
    conceptSlug: 'select-filtering',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'rows',
    scenarioTitle: 'Clinic Billing Threshold Audit',
    scenario:
      'A community health clinic reviews outpatient invoices stored in clinic_visits to count high-value Cardiology appointments billed at 150 or more.',
    prompt:
      "How many rows does `SELECT COUNT(*) FROM clinic_visits WHERE department = 'Cardiology' AND fee >= 150;` return?",
    codeSnippet: `SELECT COUNT(*)\nFROM clinic_visits\nWHERE department = 'Cardiology' AND fee >= 150;`,
    hints: [
      'Filter rows where department equals Cardiology first.',
      'Check the fee column against >= 150 (inclusive of 150).',
      'Count only rows satisfying both conditions.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'clinic_visits',
          columns: ['visit_id', 'department', 'visit_date', 'fee'],
          rows: [
            [101, 'Cardiology', '2025-03-01', 180],
            [102, 'Pediatrics', '2025-03-02', 95],
            [103, 'Cardiology', '2025-03-03', 240],
            [104, 'Orthopedics', '2025-03-04', 150],
            [105, 'Cardiology', '2025-03-05', 120],
            [106, 'Pediatrics', '2025-03-06', 110],
          ],
        },
      ],
      querySnippet: `SELECT COUNT(*)\nFROM clinic_visits\nWHERE department = 'Cardiology' AND fee >= 150;`,
      note: 'All fees are stored in whole currency units.',
    },
    accessibleDescription:
      'clinic_visits table with 6 rows across Cardiology, Pediatrics, and Orthopedics and their visit fees.',
  },
  {
    id: 'sql-p02',
    skillSlug: 'sql',
    conceptSlug: 'select-filtering',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Metro Station Accessibility Filter',
    scenario:
      'A city transit app lets riders list every active metro station on the Blue or Green line that has a working elevator.',
    prompt: 'Which WHERE clause returns only accessible Blue or Green line stations?',
    options: [
      "WHERE line = 'Blue' OR line = 'Green' AND has_elevator = TRUE",
      "WHERE (line = 'Blue' OR line = 'Green') AND has_elevator = TRUE",
      "WHERE line = 'Blue' AND line = 'Green' AND has_elevator = TRUE",
      "WHERE line IN ('Blue', 'Green') OR has_elevator = TRUE",
    ],
    hints: [
      'Remember SQL operator precedence: AND binds tighter than OR.',
      'Without parentheses around OR, Blue stations without elevators would sneak through.',
      'Group the two line checks together before combining with has_elevator = TRUE.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'metro_stations',
          columns: ['station_id', 'name', 'line', 'has_elevator'],
          rows: [
            [1, 'Central Plaza', 'Blue', 'TRUE'],
            [2, 'Harbor Gate', 'Blue', 'FALSE'],
            [3, 'Botanical Park', 'Green', 'TRUE'],
            [4, 'Elm Street', 'Red', 'TRUE'],
            [5, 'Riverbend', 'Green', 'FALSE'],
          ],
        },
      ],
      note: 'Schema snapshot for the transit accessibility filter.',
    },
    accessibleDescription:
      'metro_stations table with station_id, name, line, and has_elevator columns showing 5 stations.',
  },
  {
    id: 'sql-p03',
    skillSlug: 'sql',
    conceptSlug: 'select-filtering',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Streaming Catalog Year Range Bug',
    scenario:
      'An analyst for a film streaming app writes a query to fetch documentaries released between 2020 and 2024 inclusive, but the query returns zero rows.',
    prompt: 'Which change fixes the broken WHERE clause?',
    codeSnippet: `SELECT title, release_year\nFROM catalog\nWHERE genre = 'Documentary'\n  AND release_year > 2024\n  AND release_year < 2020;`,
    options: [
      'Replace the year checks with `release_year BETWEEN 2020 AND 2024`',
      'Change `AND release_year < 2020` to `OR release_year < 2020`',
      'Use `release_year IN (2020, 2024)` instead of inequalities',
      'Move `genre = \'Documentary\'` to the SELECT clause',
    ],
    hints: [
      'Look closely at the direction of the two inequality signs on release_year.',
      'No single year can be both greater than 2024 and less than 2020.',
      'You want an inclusive range from 2020 through 2024.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'catalog',
          columns: ['title', 'genre', 'release_year'],
          rows: [
            ['Deep Reef', 'Documentary', 2021],
            ['Quiet Peaks', 'Documentary', 2024],
            ['Paper Trail', 'Drama', 2022],
            ['Ice Core', 'Documentary', 2019],
          ],
        },
      ],
      querySnippet: `SELECT title, release_year\nFROM catalog\nWHERE genre = 'Documentary'\n  AND release_year > 2024\n  AND release_year < 2020;`,
    },
    accessibleDescription:
      'catalog table with 4 titles and a buggy query filtering release_year > 2024 AND release_year < 2020.',
  },
  {
    id: 'sql-p04',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Pharmacy Prescription Fallback Label',
    scenario:
      'A pharmacy dispensing dashboard displays a pharmacist note for every prescription, and wants to display "Standard dosing" whenever the note column is NULL.',
    prompt: 'Which expression replaces missing notes with "Standard dosing" in the output?',
    options: [
      "IFNULL_EQ(note, 'Standard dosing')",
      "COALESCE(note, 'Standard dosing')",
      "COUNT(note, 'Standard dosing')",
      "note = 'Standard dosing'",
    ],
    hints: [
      'Look for the standard SQL function that returns the first non-NULL value.',
      'The function accepts a column first and a fallback literal second.',
      'Standard ANSI SQL uses COALESCE.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'prescriptions',
          columns: ['rx_id', 'medication', 'note'],
          rows: [
            [201, 'Amoxicillin', 'Take with food'],
            [202, 'Loratadine', null],
            [203, 'Ibuprofen', 'Avoid on empty stomach'],
            [204, 'Vitamin D', null],
          ],
        },
      ],
      note: 'NULL indicates no custom pharmacist note was entered.',
    },
    accessibleDescription:
      'prescriptions table showing rx_id, medication, and nullable note values.',
  },
  {
    id: 'sql-p05',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'rows',
    scenarioTitle: 'Unreturned Library Books Count',
    scenario:
      'A public library checks its loan register to count how many books are still checked out and have no recorded return date.',
    prompt: 'How many rows does `SELECT COUNT(*) FROM library_loans WHERE returned_date IS NULL;` return?',
    codeSnippet: `SELECT COUNT(*)\nFROM library_loans\nWHERE returned_date IS NULL;`,
    hints: [
      'IS NULL matches rows where returned_date is missing.',
      'Scan the returned_date column row by row for NULL badges.',
      'Count how many loans have not been returned yet.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'library_loans',
          columns: ['loan_id', 'book_title', 'checkout_date', 'returned_date'],
          rows: [
            [1, 'Dune', '2025-02-01', '2025-02-10'],
            [2, 'Neuromancer', '2025-02-03', null],
            [3, 'Foundation', '2025-02-04', '2025-02-12'],
            [4, 'Hyperion', '2025-02-05', null],
            [5, 'Snow Crash', '2025-02-07', null],
            [6, 'Solaris', '2025-02-08', '2025-02-15'],
          ],
        },
      ],
      querySnippet: `SELECT COUNT(*)\nFROM library_loans\nWHERE returned_date IS NULL;`,
    },
    accessibleDescription:
      'library_loans table with 6 book loans, several having NULL returned_date values.',
  },
  {
    id: 'sql-p06',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Missing Email Check Returns Empty',
    scenario:
      'A university registrar wants to contact students who have not provided a backup email address, but the query below returns zero rows despite missing entries.',
    prompt: 'What fixes the query so it finds rows with a missing backup_email?',
    codeSnippet: `SELECT student_id, full_name\nFROM students\nWHERE backup_email <> '' AND backup_email = NULL;`,
    options: [
      'Replace the WHERE clause with `WHERE backup_email IS NULL`',
      'Change `backup_email = NULL` to `backup_email == NULL`',
      'Replace `AND` with `NOT` before `backup_email = NULL`',
      'Use `WHERE backup_email IN (NULL)`',
    ],
    hints: [
      'In SQL three-valued logic, comparing anything to NULL with `=` yields UNKNOWN.',
      'IN (NULL) also uses equality semantics and will not match NULL rows.',
      'Use the dedicated IS NULL predicate.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'students',
          columns: ['student_id', 'full_name', 'backup_email'],
          rows: [
            [11, 'Amina Patel', 'amina@example.org'],
            [12, 'Kenji Sato', null],
            [13, 'Sara Diaz', null],
            [14, 'David Kim', 'dkim@example.org'],
          ],
        },
      ],
      querySnippet: `SELECT student_id, full_name\nFROM students\nWHERE backup_email <> '' AND backup_email = NULL;`,
    },
    accessibleDescription:
      'students table with nullable backup_email values and a buggy query using = NULL.',
  },
  {
    id: 'sql-p07',
    skillSlug: 'sql',
    conceptSlug: 'sorting-limits',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Lowest-Latency Server Selection',
    scenario:
      'A cloud operations team wants to route traffic to the 2 regional edge servers with the lowest average response latency in milliseconds.',
    prompt: 'Which query returns the 2 fastest servers first?',
    options: [
      'SELECT server_name, latency_ms FROM edge_nodes ORDER BY latency_ms DESC LIMIT 2;',
      'SELECT server_name, latency_ms FROM edge_nodes ORDER BY latency_ms ASC LIMIT 2;',
      'SELECT server_name, latency_ms FROM edge_nodes LIMIT 2 ORDER BY latency_ms ASC;',
      'SELECT server_name, latency_ms FROM edge_nodes GROUP BY latency_ms LIMIT 2;',
    ],
    hints: [
      'Lower latency means a faster server, so sort from smallest to largest.',
      'ASC sorts ascending; DESC sorts descending.',
      'LIMIT must appear after ORDER BY.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'edge_nodes',
          columns: ['server_name', 'region', 'latency_ms'],
          rows: [
            ['edge-west-1', 'US-W', 42],
            ['edge-east-2', 'US-E', 18],
            ['edge-eu-1', 'EU-C', 31],
            ['edge-ap-1', 'AP-S', 25],
          ],
        },
      ],
      note: 'Latency is measured in milliseconds (lower is faster).',
    },
    accessibleDescription:
      'edge_nodes table displaying 4 regional servers and their response latency in milliseconds.',
  },
  {
    id: 'sql-p08',
    skillSlug: 'sql',
    conceptSlug: 'sorting-limits',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Paginating Recent Support Tickets',
    scenario:
      'A helpdesk engineer builds a SQL query that skips the newest 5 resolved tickets and shows the next 5 from the support_tickets table.',
    prompt: 'Arrange the SQL clauses in valid syntactic order from first to last.',
    orderingItems: [
      'LIMIT 5 OFFSET 5',
      'FROM support_tickets',
      'ORDER BY resolved_at DESC',
      'WHERE status = \'RESOLVED\'',
      'SELECT ticket_id, subject',
    ],
    hints: [
      'Every SELECT query begins with the column list and source table.',
      'Row filtering with WHERE comes before sorting.',
      'Pagination (LIMIT / OFFSET) always comes after ORDER BY.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Helpdesk Query Schema',
      nodes: [
        { id: 't1', label: 'support_tickets (ticket_id, subject, status, resolved_at)', role: 'entity' },
        { id: 't2', label: 'Page 2 Output (5 tickets)', role: 'outcome' },
      ],
      edges: [
        { from: 't1', to: 't2', label: 'filter, sort, paginate', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Schema diagram linking support_tickets to a paginated output of 5 resolved tickets.',
  },
  {
    id: 'sql-p09',
    skillSlug: 'sql',
    conceptSlug: 'sorting-limits',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'points',
    scenarioTitle: 'Top Coffee Roaster Cupping Sum',
    scenario:
      'A specialty coffee roaster selects its 3 highest-scoring single-origin batches for a seasonal tasting box and adds their cupping scores.',
    prompt: 'What number does this query return?',
    codeSnippet: `SELECT SUM(score)\nFROM (\n  SELECT score\n  FROM roaster_batches\n  ORDER BY score DESC\n  LIMIT 3\n) AS top_three;`,
    hints: [
      'Sort all 5 cupping scores from highest to lowest.',
      'Take only the first 3 scores in that descending order.',
      'Add those top 3 numbers together.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'roaster_batches',
          columns: ['batch_id', 'origin', 'score'],
          rows: [
            [1, 'Ethiopia', 88],
            [2, 'Colombia', 92],
            [3, 'Kenya', 95],
            [4, 'Brazil', 84],
            [5, 'Guatemala', 90],
          ],
        },
      ],
      querySnippet: `SELECT SUM(score)\nFROM (\n  SELECT score\n  FROM roaster_batches\n  ORDER BY score DESC\n  LIMIT 3\n) AS top_three;`,
    },
    accessibleDescription:
      'roaster_batches table with 5 coffee origins and cupping scores between 84 and 95.',
  },
  {
    id: 'sql-p10',
    skillSlug: 'sql',
    conceptSlug: 'aggregations',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'items',
    scenarioTitle: 'Bakery Croissant Daily Tally',
    scenario:
      'A neighborhood bakery logs hourly register batches in bakery_sales and calculates total croissants sold during the morning rush.',
    prompt: "What value does `SELECT SUM(qty_sold) FROM bakery_sales WHERE item = 'Croissant';` return?",
    codeSnippet: `SELECT SUM(qty_sold)\nFROM bakery_sales\nWHERE item = 'Croissant';`,
    hints: [
      'Keep only rows where item is Croissant.',
      'Ignore Sourdough and Baguette rows.',
      'Sum qty_sold across the matching rows.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'bakery_sales',
          columns: ['sale_id', 'item', 'qty_sold'],
          rows: [
            [1, 'Croissant', 40],
            [2, 'Sourdough', 25],
            [3, 'Croissant', 35],
            [4, 'Baguette', 30],
            [5, 'Croissant', 45],
            [6, 'Sourdough', 20],
          ],
        },
      ],
      querySnippet: `SELECT SUM(qty_sold)\nFROM bakery_sales\nWHERE item = 'Croissant';`,
    },
    accessibleDescription:
      'bakery_sales table listing 6 sale batches across Croissant, Sourdough, and Baguette.',
  },
  {
    id: 'sql-p11',
    skillSlug: 'sql',
    conceptSlug: 'aggregations',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Fitness Studio Peak Attendance',
    scenario:
      'A fitness studio manager checks the class_logs table to find the single largest attendance figure recorded in any spin class this month.',
    prompt: 'Which aggregate expression returns the highest attendance value?',
    options: [
      'SELECT COUNT(attendees) FROM class_logs WHERE class_type = \'Spin\';',
      'SELECT MAX(attendees) FROM class_logs WHERE class_type = \'Spin\';',
      'SELECT TOP(attendees) FROM class_logs WHERE class_type = \'Spin\';',
      'SELECT SUM(attendees) FROM class_logs WHERE class_type = \'Spin\';',
    ],
    hints: [
      'COUNT counts rows and SUM adds values together.',
      'There is no standard TOP() aggregate function in SQL.',
      'Use MAX() to extract the greatest value in a column.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'class_logs',
          columns: ['log_id', 'class_type', 'attendees'],
          rows: [
            [1, 'Spin', 18],
            [2, 'Yoga', 24],
            [3, 'Spin', 29],
            [4, 'Spin', 21],
          ],
        },
      ],
      note: 'Each row represents a single completed class session.',
    },
    accessibleDescription:
      'class_logs table with 4 fitness class sessions and their attendee counts.',
  },
  {
    id: 'sql-p12',
    skillSlug: 'sql',
    conceptSlug: 'aggregations',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Average Delivery Time Syntax Fix',
    scenario:
      'A food delivery analyst tries to compute the mean delivery duration in minutes using MEAN(), but the database throws an unknown function error.',
    prompt: 'Which change fixes the query in standard SQL?',
    codeSnippet: `SELECT MEAN(minutes_taken)\nFROM deliveries\nWHERE city = 'Portland';`,
    options: [
      'Replace `MEAN(minutes_taken)` with `AVG(minutes_taken)`',
      'Replace `MEAN(minutes_taken)` with `AVERAGE(minutes_taken)`',
      'Wrap `minutes_taken` in quotes: `MEAN(\'minutes_taken\')`',
      'Add `GROUP BY minutes_taken` at the end',
    ],
    hints: [
      'Standard SQL abbreviates the arithmetic mean function to three letters.',
      'AVERAGE() is used in spreadsheets, not ANSI SQL.',
      'Replace MEAN with AVG.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'deliveries',
          columns: ['order_id', 'city', 'minutes_taken'],
          rows: [
            [501, 'Portland', 28],
            [502, 'Seattle', 35],
            [503, 'Portland', 22],
            [504, 'Portland', 31],
          ],
        },
      ],
      querySnippet: `SELECT MEAN(minutes_taken)\nFROM deliveries\nWHERE city = 'Portland';`,
    },
    accessibleDescription:
      'deliveries table showing 4 orders and a query failing because of the non-standard MEAN() function.',
  },
  {
    id: 'sql-p13',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Connecting Orders to Customer Names',
    scenario:
      'An online bookstore stores customer profiles in customers and purchases in orders, linked by customer_id. The support team wants every order row matched with its customer name, excluding any orphaned orders.',
    prompt: 'Which JOIN type matches only orders that have a corresponding row in customers?',
    options: ['INNER JOIN', 'CROSS JOIN', 'FULL OUTER JOIN', 'SELF JOIN'],
    hints: [
      'CROSS JOIN produces every possible pair of rows (Cartesian product).',
      'FULL OUTER JOIN retains unmatched rows from both sides.',
      'Which join returns strictly the intersection of matching keys?',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Bookstore Foreign Key Link',
      nodes: [
        { id: 'c', label: 'customers (PK: customer_id, full_name)', role: 'entity' },
        { id: 'o', label: 'orders (PK: order_id, FK: customer_id, total)', role: 'entity' },
      ],
      edges: [
        { from: 'o', to: 'c', label: 'customer_id references customer_id', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Entity relationship linking orders.customer_id to customers.customer_id.',
  },
  {
    id: 'sql-p14',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'rows',
    scenarioTitle: 'Veterinary Clinic Pet-Owner Match',
    scenario:
      'A veterinary clinic joins its vet_pets table with vet_owners to build a contact roster, but one stray rescue pet does not yet have an assigned owner_id.',
    prompt:
      'How many rows does `SELECT COUNT(*) FROM vet_pets p INNER JOIN vet_owners o ON p.owner_id = o.owner_id;` return?',
    codeSnippet: `SELECT COUNT(*)\nFROM vet_pets p\nINNER JOIN vet_owners o\n  ON p.owner_id = o.owner_id;`,
    hints: [
      'INNER JOIN keeps a row only when owner_id matches a row in vet_owners.',
      'NULL does not equal any owner_id in an INNER JOIN.',
      'Count the pets that have a non-NULL owner_id present in vet_owners.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'vet_owners',
          columns: ['owner_id', 'owner_name'],
          rows: [
            [1, 'Maya'],
            [2, 'Omar'],
            [3, 'Lina'],
          ],
        },
        {
          name: 'vet_pets',
          columns: ['pet_id', 'pet_name', 'owner_id'],
          rows: [
            [10, 'Milo', 1],
            [11, 'Koko', 2],
            [12, 'Zuzu', 1],
            [13, 'Bobi', null],
            [14, 'Nori', 3],
          ],
        },
      ],
      querySnippet: `SELECT COUNT(*)\nFROM vet_pets p\nINNER JOIN vet_owners o\n  ON p.owner_id = o.owner_id;`,
    },
    accessibleDescription:
      'vet_owners table with 3 owners and vet_pets table with 5 pets, one having a NULL owner_id.',
  },
  {
    id: 'sql-p15',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Missing Join Condition Explosion',
    scenario:
      'A coworking space report lists members alongside their booked desk label, but the query returns 12 rows (every member paired with every desk) instead of only the actual bookings.',
    prompt: 'What is missing from the query?',
    codeSnippet: `SELECT m.member_name, d.desk_label\nFROM members m\nJOIN desks d\nWHERE m.status = 'ACTIVE';`,
    options: [
      'An `ON m.desk_id = d.desk_id` condition specifying how the tables link',
      'A `DISTINCT` keyword after `SELECT`',
      'A `LIMIT 3` clause at the end of the query',
      'Renaming `JOIN` to `CROSS JOIN`',
    ],
    hints: [
      'Joining two tables without matching keys produces every possible combination.',
      'In SQL, the key match between joined tables belongs in the ON clause.',
      'Match the foreign key m.desk_id to d.desk_id.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'members',
          columns: ['member_id', 'member_name', 'desk_id', 'status'],
          rows: [
            [1, 'Tariq', 101, 'ACTIVE'],
            [2, 'Elena', 102, 'ACTIVE'],
            [3, 'Nadia', 103, 'ACTIVE'],
          ],
        },
        {
          name: 'desks',
          columns: ['desk_id', 'desk_label'],
          rows: [
            [101, 'A1'],
            [102, 'A2'],
            [103, 'B1'],
            [104, 'B2'],
          ],
        },
      ],
      querySnippet: `SELECT m.member_name, d.desk_label\nFROM members m\nJOIN desks d\nWHERE m.status = 'ACTIVE';`,
    },
    accessibleDescription:
      'members table (3 rows) and desks table (4 rows) joined without an ON clause.',
  },

  // ================= MEDIUM (20: sql-p16 – sql-p35) =================
  {
    id: 'sql-p16',
    skillSlug: 'sql',
    conceptSlug: 'select-filtering',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Recycling Center Material Codes',
    scenario:
      'A municipal recycling plant wants to pull every intake record whose material_code is `GLASS`, `METAL`, or `PAPER`, while keeping the query clear and easy to maintain.',
    prompt: 'Select ALL WHERE clauses that accurately match those exact three codes.',
    options: [
      "WHERE material_code IN ('GLASS', 'METAL', 'PAPER')",
      "WHERE material_code = 'GLASS' OR material_code = 'METAL' OR material_code = 'PAPER'",
      "WHERE material_code = 'GLASS' AND material_code = 'METAL' AND material_code = 'PAPER'",
      "WHERE material_code LIKE '%A%'",
    ],
    hints: [
      'A single row has only one material_code value, so mutually exclusive checks cannot use AND.',
      'IN (...) is shorthand for chained equality checks joined with OR.',
      'LIKE \'%A%\' would miss codes without A or accidentally match unrelated words.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'intake_logs',
          columns: ['log_id', 'material_code', 'weight_kg'],
          rows: [
            [1, 'GLASS', 120],
            [2, 'PLASTIC', 85],
            [3, 'METAL', 64],
            [4, 'PAPER', 140],
            [5, 'COMPOST', 95],
          ],
        },
      ],
      note: 'Target codes are GLASS, METAL, and PAPER only.',
    },
    accessibleDescription:
      'intake_logs table displaying 5 waste material codes and their intake weights in kilograms.',
  },
  {
    id: 'sql-p17',
    skillSlug: 'sql',
    conceptSlug: 'select-filtering',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Email Wildcard Underscore Trap',
    scenario:
      'A newsletter platform tries to find all `.edu` student accounts ending with `_2025@campus.edu`, using a LIKE pattern. Unexpectedly, it also returns `aX2025@campus.edu`.',
    prompt: 'Why did `LIKE \'%_2025@campus.edu\'` match `aX2025@campus.edu`?',
    codeSnippet: `SELECT email\nFROM subscribers\nWHERE email LIKE '%_2025@campus.edu';`,
    options: [
      'In SQL LIKE, `_` is a wildcard matching any single character unless escaped',
      'The `%` wildcard ignores all characters after `@`',
      'LIKE is always case-insensitive and converts `X` into `_`',
      'Single quotes treat `_` as a numeric digit',
    ],
    hints: [
      'SQL LIKE has two built-in wildcard characters: `%` and one single-character wildcard.',
      'That single-character wildcard matches `X` just as readily as a literal underscore.',
      'Escape it (e.g., `LIKE \'%\\_2025@campus.edu\' ESCAPE \'\\\'`) to match a literal underscore.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'subscribers',
          columns: ['sub_id', 'email'],
          rows: [
            [1, 'maya_2025@campus.edu'],
            [2, 'aX2025@campus.edu'],
            [3, 'leo_2025@campus.edu'],
            [4, 'nina@campus.edu'],
          ],
        },
      ],
      querySnippet: `SELECT email\nFROM subscribers\nWHERE email LIKE '%_2025@campus.edu';`,
    },
    accessibleDescription:
      'subscribers table with 4 email addresses demonstrating a LIKE underscore wildcard mismatch.',
  },
  {
    id: 'sql-p18',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'units',
    scenarioTitle: 'Bike-Share Tip Average with Zeros and NULLs',
    scenario:
      'A bike-share service tracks optional rider tips in bike_trips. Riders who skipped tipping left tip_amount as NULL, while one rider explicitly entered 0.',
    prompt: 'What number does `SELECT AVG(tip_amount) FROM bike_trips;` return?',
    codeSnippet: `SELECT AVG(tip_amount)\nFROM bike_trips;`,
    hints: [
      'SQL AVG() skips NULL values completely from both numerator and denominator.',
      'Explicit 0 is NOT NULL, so it IS included in the denominator.',
      'Divide the sum of non-NULL values by the count of non-NULL rows.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'bike_trips',
          columns: ['trip_id', 'tip_amount'],
          rows: [
            [1, 12],
            [2, null],
            [3, 18],
            [4, 0],
            [5, null],
            [6, 30],
          ],
        },
      ],
      querySnippet: `SELECT AVG(tip_amount)\nFROM bike_trips;`,
    },
    accessibleDescription:
      'bike_trips table with 6 tip_amount entries: 12, NULL, 18, 0, NULL, and 30.',
  },
  {
    id: 'sql-p19',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Airline Seat Upgrade Safety Checks',
    scenario:
      'An airline reporting script inspects seat_upgrades where discount_code can be NULL. Analysts must avoid silent three-valued logic bugs when filtering non-promo upgrades.',
    prompt: 'Select ALL statements that are TRUE in standard SQL when discount_code can be NULL.',
    options: [
      "`WHERE discount_code <> 'VIP'` excludes rows where discount_code is NULL",
      '`COUNT(discount_code)` counts fewer rows than `COUNT(*)` when NULLs are present',
      "`COALESCE(discount_code, 'NONE') <> 'VIP'` includes rows where discount_code was NULL",
      '`WHERE NOT (discount_code = \'VIP\')` automatically includes NULL rows',
    ],
    hints: [
      'Any equality or inequality comparison against NULL evaluates to UNKNOWN, which WHERE filters out.',
      'NOT(UNKNOWN) is still UNKNOWN.',
      'COUNT(column) ignores NULLs while COUNT(*) counts every row.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'seat_upgrades',
          columns: ['upgrade_id', 'passenger', 'discount_code'],
          rows: [
            [1, 'J. Rivera', 'VIP'],
            [2, 'M. Chen', null],
            [3, 'R. Singh', 'EARLY'],
            [4, 'L. Novak', null],
          ],
        },
      ],
      note: 'Analyze how SQL three-valued logic treats the NULL discount_code rows.',
    },
    accessibleDescription:
      'seat_upgrades table with 4 rows, two containing NULL discount_code values.',
  },
  {
    id: 'sql-p20',
    skillSlug: 'sql',
    conceptSlug: 'sorting-limits',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Movie Theater Tie-Breaker Bug',
    scenario:
      'A cinema analytics query is supposed to sort films by highest ticket revenue first, and break ties alphabetically from A to Z by title. The output shows tied films reversed (Z to A).',
    prompt: 'Which ORDER BY clause produces the intended sorting?',
    codeSnippet: `SELECT title, revenue\nFROM box_office\nORDER BY revenue, title DESC;`,
    options: [
      'ORDER BY revenue DESC, title ASC',
      'ORDER BY revenue, title ASC',
      'ORDER BY title ASC, revenue DESC',
      'ORDER BY revenue DESC, title DESC',
    ],
    hints: [
      'In SQL, ASC/DESC applies only to the single column immediately before it.',
      'Omitting DESC after revenue defaults revenue to ascending order.',
      'Specify DESC for revenue and ASC for title independently.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'box_office',
          columns: ['title', 'revenue'],
          rows: [
            ['Zephyr', 500],
            ['Atlas', 500],
            ['Comet', 720],
            ['Beacon', 310],
          ],
        },
      ],
      querySnippet: `SELECT title, revenue\nFROM box_office\nORDER BY revenue, title DESC;`,
    },
    accessibleDescription:
      'box_office table showing 4 films including a revenue tie between Zephyr and Atlas.',
  },
  {
    id: 'sql-p21',
    skillSlug: 'sql',
    conceptSlug: 'sorting-limits',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Sorting NULL Salaries to the Bottom',
    scenario:
      'An HR compensation report sorts job postings by highest max_salary first, and some postings have NULL because salary is unpublished. Management wants those NULL postings listed last.',
    prompt: 'Which ORDER BY clause works reliably across standard SQL dialects (like PostgreSQL and SQLite/MySQL)?',
    options: [
      'ORDER BY max_salary DESC NULLS LAST',
      'ORDER BY max_salary ASC LIMIT NULL',
      'ORDER BY max_salary DESC GROUP BY NULL',
      'ORDER BY IFNULL(max_salary) DESC',
    ],
    hints: [
      'PostgreSQL sorts NULLs FIRST on DESC by default unless instructed otherwise.',
      'SQL offers explicit positioning keywords for NULL values in ORDER BY.',
      'Look for the option that places NULLs at the end of a descending sort.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'job_postings',
          columns: ['role_id', 'title', 'max_salary'],
          rows: [
            [1, 'Data Analyst', 92000],
            [2, 'Product Lead', null],
            [3, 'Backend Engineer', 128000],
            [4, 'UX Researcher', null],
          ],
        },
      ],
      note: 'Goal: highest numeric salaries at the top, unpublished NULL values at the bottom.',
    },
    accessibleDescription:
      'job_postings table with numeric max_salary values and two NULL entries.',
  },
  {
    id: 'sql-p22',
    skillSlug: 'sql',
    conceptSlug: 'aggregations',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'categories',
    scenarioTitle: 'Museum Paid Visitor Types',
    scenario:
      'A science museum audits ticket sales to count how many distinct paying visitor categories visited on Tuesday, excluding complimentary Member tickets priced at 0.',
    prompt:
      'What number does `SELECT COUNT(DISTINCT visitor_type) FROM museum_tickets WHERE price > 0;` return?',
    codeSnippet: `SELECT COUNT(DISTINCT visitor_type)\nFROM museum_tickets\nWHERE price > 0;`,
    hints: [
      'Filter out any rows where price is 0 first.',
      'List the unique visitor_type names remaining after filtering.',
      'Count how many unique names appear.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'museum_tickets',
          columns: ['ticket_id', 'visitor_type', 'price'],
          rows: [
            [1, 'Adult', 20],
            [2, 'Student', 10],
            [3, 'Adult', 20],
            [4, 'Senior', 15],
            [5, 'Student', 10],
            [6, 'Adult', 20],
            [7, 'Member', 0],
          ],
        },
      ],
      querySnippet: `SELECT COUNT(DISTINCT visitor_type)\nFROM museum_tickets\nWHERE price > 0;`,
    },
    accessibleDescription:
      'museum_tickets table with 7 rows covering Adult, Student, Senior, and free Member tickets.',
  },
  {
    id: 'sql-p23',
    skillSlug: 'sql',
    conceptSlug: 'aggregations',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Conditional Pass Rate Counting',
    scenario:
      'An EdTech platform wants a single query returning both total quiz attempts and the number of passing attempts (score >= 70) without running two separate scans.',
    prompt: 'Which SELECT expression counts only passing attempts inside the same query?',
    options: [
      'COUNT(CASE WHEN score >= 70 THEN 1 END)',
      'COUNT(CASE WHEN score >= 70 THEN 1 ELSE 0 END)',
      'SUM(CASE WHEN score >= 70 THEN score ELSE 1 END)',
      'AVG(CASE WHEN score >= 70 THEN 1 ELSE 0 END)',
    ],
    hints: [
      'COUNT(expr) counts every row where expr is NOT NULL — including 0!',
      'Using ELSE 0 inside COUNT() counts failed attempts as well.',
      'Omitting ELSE returns NULL for non-matching rows so COUNT ignores them.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'quiz_attempts',
          columns: ['attempt_id', 'student', 'score'],
          rows: [
            [1, 'Ria', 85],
            [2, 'Dev', 55],
            [3, 'Sam', 70],
            [4, 'Joy', 62],
          ],
        },
      ],
      note: 'Passing threshold is score >= 70.',
    },
    accessibleDescription:
      'quiz_attempts table with 4 student scores spanning passing and failing values.',
  },
  {
    id: 'sql-p24',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Org Chart Self-Join for Managers',
    scenario:
      'An employee directory keeps every staff member and their manager_id inside the single `staff` table. HR wants a report showing each employee name next to their manager\'s name.',
    prompt: 'Which FROM / JOIN clause properly pairs employees with their own manager?',
    options: [
      'FROM staff e LEFT JOIN staff m ON e.manager_id = m.staff_id',
      'FROM staff e INNER JOIN staff m ON e.staff_id = m.staff_id',
      'FROM staff e LEFT JOIN staff m ON e.staff_id = m.staff_id',
      'FROM staff e JOIN managers m ON e.staff_id = m.manager_id',
    ],
    hints: [
      'A self-join aliases the same table twice: once as employee (e), once as manager (m).',
      'Match the employee\'s manager_id to the manager\'s primary key (staff_id).',
      'LEFT JOIN also preserves the CEO whose manager_id is NULL.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Self-Referencing Staff Hierarchy',
      nodes: [
        { id: 'e', label: 'staff AS e (employee row)', role: 'entity' },
        { id: 'm', label: 'staff AS m (manager row)', role: 'entity' },
      ],
      edges: [
        { from: 'e', to: 'm', label: 'e.manager_id links to m.staff_id', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Self-join diagram linking staff alias e (employee) to staff alias m (manager).',
  },
  {
    id: 'sql-p25',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'LEFT JOIN Turned Into INNER JOIN',
    scenario:
      'An e-commerce team runs a LEFT JOIN from products to promo_events to show every product and any active discount. After filtering `p2.region = \'EU\'` in the WHERE clause, products without promos disappear.',
    prompt: 'How do you preserve products that have no matching promo_events row?',
    codeSnippet: `SELECT p.name, p2.discount_pct\nFROM products p\nLEFT JOIN promo_events p2\n  ON p.product_id = p2.product_id\nWHERE p2.region = 'EU';`,
    options: [
      "Move `p2.region = 'EU'` into the `LEFT JOIN ... ON` condition",
      'Change `LEFT JOIN` to `RIGHT JOIN`',
      'Remove `p.product_id = p2.product_id` from the ON clause',
      'Add `ORDER BY p2.discount_pct DESC`',
    ],
    hints: [
      'Unmatched LEFT JOIN rows have NULL in every column of p2.',
      'Filtering `p2.region = \'EU\'` in WHERE discards rows where p2.region is NULL.',
      'Conditions on the right table belong inside the ON clause to keep unmatched left rows.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'products',
          columns: ['product_id', 'name'],
          rows: [
            [1, 'Desk Lamp'],
            [2, 'Monitor Stand'],
          ],
        },
        {
          name: 'promo_events',
          columns: ['product_id', 'region', 'discount_pct'],
          rows: [
            [1, 'EU', 15],
            [1, 'US', 10],
          ],
        },
      ],
      querySnippet: `SELECT p.name, p2.discount_pct\nFROM products p\nLEFT JOIN promo_events p2\n  ON p.product_id = p2.product_id\nWHERE p2.region = 'EU';`,
    },
    accessibleDescription:
      'products and promo_events tables demonstrating a WHERE filter that accidentally cancels a LEFT JOIN.',
  },
  {
    id: 'sql-p26',
    skillSlug: 'sql',
    conceptSlug: 'group-by-having',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'hubs',
    scenarioTitle: 'High-Volume Warehouse Hub Audit',
    scenario:
      'A logistics coordinator groups incoming pallets by warehouse hub to count how many hubs received at least 8 pallets combined this week.',
    prompt:
      'How many hubs qualify in `SELECT hub FROM warehouse_shipments GROUP BY hub HAVING SUM(pallets) >= 8;`?',
    codeSnippet: `SELECT hub, SUM(pallets) AS total_pallets\nFROM warehouse_shipments\nGROUP BY hub\nHAVING SUM(pallets) >= 8;`,
    hints: [
      'Sum the pallets column separately for North, South, East, and West.',
      'HAVING >= 8 includes totals equal to 8.',
      'Count how many hubs meet or exceed 8 pallets.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'warehouse_shipments',
          columns: ['ship_id', 'hub', 'pallets'],
          rows: [
            [1, 'North', 4],
            [2, 'South', 3],
            [3, 'North', 6],
            [4, 'East', 2],
            [5, 'South', 5],
            [6, 'East', 1],
            [7, 'West', 7],
          ],
        },
      ],
      querySnippet: `SELECT hub, SUM(pallets) AS total_pallets\nFROM warehouse_shipments\nGROUP BY hub\nHAVING SUM(pallets) >= 8;`,
    },
    accessibleDescription:
      'warehouse_shipments table with 7 rows distributed across North, South, East, and West hubs.',
  },
  {
    id: 'sql-p27',
    skillSlug: 'sql',
    conceptSlug: 'group-by-having',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Logical SQL Execution Pipeline',
    scenario:
      'A database engine evaluates clauses in a different order than you write them. Understanding this order explains why column aliases and aggregates behave the way they do.',
    prompt: 'Arrange these SQL stages in the database engine\'s logical execution order (first to last).',
    orderingItems: [
      'HAVING (filter aggregated groups)',
      'SELECT (compute expressions & aliases)',
      'FROM (load source table)',
      'GROUP BY (form summary buckets)',
      'WHERE (filter individual rows)',
    ],
    hints: [
      'The engine must locate rows (FROM) and discard unwanted individual rows (WHERE) before grouping.',
      'Aggregated group filters (HAVING) run right after buckets are formed.',
      'Projection (SELECT) executes after HAVING filters the groups.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Query Engine Conceptual Flow',
      nodes: [
        { id: 'raw', label: 'Raw Table Rows', role: 'premise' },
        { id: 'out', label: 'Projected Result Set', role: 'outcome' },
      ],
      edges: [
        { from: 'raw', to: 'out', label: 'processed through SQL stages', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Conceptual diagram transforming raw table rows into a projected SQL result set.',
  },
  {
    id: 'sql-p28',
    skillSlug: 'sql',
    conceptSlug: 'group-by-having',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Non-Aggregated Column in GROUP BY',
    scenario:
      'A journalism newsroom queries daily article counts per section, also selecting author_name. PostgreSQL rejects the query with a grouping error.',
    prompt: 'Why does this query fail in strict SQL?',
    codeSnippet: `SELECT section, author_name, COUNT(*) AS articles\nFROM stories\nGROUP BY section;`,
    options: [
      '`author_name` is neither inside an aggregate function nor listed in `GROUP BY`',
      '`COUNT(*)` cannot be aliased as `articles` when using `GROUP BY`',
      '`GROUP BY` requires at least two numeric columns',
      '`section` must be wrapped in `SUM(section)`',
    ],
    hints: [
      'Each output row represents one entire section containing potentially multiple authors.',
      'The database cannot arbitrarily pick one author_name per section.',
      'Every non-aggregated column in SELECT must appear in GROUP BY.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'stories',
          columns: ['story_id', 'section', 'author_name'],
          rows: [
            [1, 'Science', 'Priya'],
            [2, 'Science', 'Tomas'],
            [3, 'Culture', 'Mina'],
          ],
        },
      ],
      querySnippet: `SELECT section, author_name, COUNT(*) AS articles\nFROM stories\nGROUP BY section;`,
    },
    accessibleDescription:
      'stories table showing two different authors in the Science section.',
  },
  {
    id: 'sql-p29',
    skillSlug: 'sql',
    conceptSlug: 'subqueries',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Finding Unsold Inventory Items',
    scenario:
      'A bicycle shop tracks catalog items in bikes and completed sales in bike_sales. Management wants every bike that has never been sold — and bike_sales.bike_id might contain NULL rows.',
    prompt: 'Which subquery approach safely avoids the NULL trap?',
    options: [
      'WHERE b.bike_id NOT IN (SELECT s.bike_id FROM bike_sales s)',
      'WHERE NOT EXISTS (SELECT 1 FROM bike_sales s WHERE s.bike_id = b.bike_id)',
      'WHERE b.bike_id = (SELECT s.bike_id FROM bike_sales s WHERE s.bike_id IS NULL)',
      'WHERE b.bike_id <> ALL (SELECT s.bike_id FROM bike_sales s)',
    ],
    hints: [
      'If a subquery returns even a single NULL, NOT IN (...) evaluates to UNKNOWN for every row and returns empty!',
      '<> ALL behaves identically to NOT IN.',
      'NOT EXISTS checks row presence directly and handles NULLs safely.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Unsold Bike Lookup',
      nodes: [
        { id: 'b', label: 'bikes (PK: bike_id, model)', role: 'entity' },
        { id: 's', label: 'bike_sales (sale_id, nullable bike_id)', role: 'entity' },
      ],
      edges: [
        { from: 'b', to: 's', label: 'check absence of matching sale', kind: 'questions' },
      ],
    },
    accessibleDescription:
      'Relationship diagram between bikes and bike_sales noting that bike_sales.bike_id is nullable.',
  },
  {
    id: 'sql-p30',
    skillSlug: 'sql',
    conceptSlug: 'subqueries',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'orders',
    scenarioTitle: 'Above-Average Bookstore Orders',
    scenario:
      'An independent bookstore compares each order total against the overall average order value using a scalar subquery.',
    prompt:
      'How many orders are returned by `SELECT COUNT(*) FROM bookstore_orders WHERE amount > (SELECT AVG(amount) FROM bookstore_orders);`?',
    codeSnippet: `SELECT COUNT(*)\nFROM bookstore_orders\nWHERE amount > (\n  SELECT AVG(amount) FROM bookstore_orders\n);`,
    hints: [
      'First compute the average of all 5 amounts (30, 50, 70, 20, 80).',
      'Watch the strict inequality `>`: an order equal to the average is excluded.',
      'Count only orders strictly greater than the computed mean.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'bookstore_orders',
          columns: ['order_id', 'genre', 'amount'],
          rows: [
            [1, 'Sci-Fi', 30],
            [2, 'History', 50],
            [3, 'Sci-Fi', 70],
            [4, 'Poetry', 20],
            [5, 'History', 80],
          ],
        },
      ],
      querySnippet: `SELECT COUNT(*)\nFROM bookstore_orders\nWHERE amount > (\n  SELECT AVG(amount) FROM bookstore_orders\n);`,
    },
    accessibleDescription:
      'bookstore_orders table with 5 orders totaling 30, 50, 70, 20, and 80.',
  },
  {
    id: 'sql-p31',
    skillSlug: 'sql',
    conceptSlug: 'subqueries',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Scalar Subquery Returns Multiple Rows',
    scenario:
      'A real-estate app tries to list homes priced above any listing in the Downtown district, but the query crashes with "more than one row returned by a subquery used as an expression."',
    prompt: 'Which fix resolves the runtime error?',
    codeSnippet: `SELECT listing_id, price\nFROM homes\nWHERE price > (\n  SELECT price FROM homes WHERE district = 'Downtown'\n);`,
    options: [
      "Aggregate the subquery with `MAX(price)` (or use `> ALL (...)`)",
      'Change `WHERE price >` to `WHERE price =`',
      'Add `DISTINCT` inside the subquery',
      'Move the subquery into `ORDER BY`',
    ],
    hints: [
      'A plain `>` comparison expects exactly ONE scalar value on the right-hand side.',
      'Downtown has multiple homes, so the subquery returns several rows.',
      'Using MAX(price) reduces the subquery to a single highest price.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'homes',
          columns: ['listing_id', 'district', 'price'],
          rows: [
            [1, 'Downtown', 420000],
            [2, 'Downtown', 510000],
            [3, 'Suburb', 390000],
            [4, 'Bayview', 610000],
          ],
        },
      ],
      querySnippet: `SELECT listing_id, price\nFROM homes\nWHERE price > (\n  SELECT price FROM homes WHERE district = 'Downtown'\n);`,
    },
    accessibleDescription:
      'homes table showing two Downtown rows causing a multi-row scalar subquery error.',
  },
  {
    id: 'sql-p32',
    skillSlug: 'sql',
    conceptSlug: 'ctes',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Chaining Two CTEs for Clean Reporting',
    scenario:
      'An agriculture data team breaks a complex irrigation report into two named Common Table Expressions (CTEs) before running the final SELECT.',
    prompt: 'Arrange the parts of a multi-CTE query in valid top-to-bottom SQL order.',
    orderingItems: [
      'SELECT * FROM flagged_fields ORDER BY liters DESC;',
      'flagged_fields AS (SELECT field_id, liters FROM active_logs WHERE liters > 500)',
      'WITH active_logs AS (SELECT field_id, liters FROM irrigation WHERE status = \'OK\'),',
    ],
    hints: [
      'A CTE block always starts with the WITH keyword.',
      'Each subsequent CTE references previously declared CTEs after a comma.',
      'The main SELECT statement executes last without a preceding comma.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'CTE Data Source References',
      nodes: [
        { id: 'src', label: 'irrigation table', role: 'premise' },
        { id: 'c1', label: 'active_logs (CTE)', role: 'factor' },
        { id: 'c2', label: 'flagged_fields (CTE)', role: 'factor' },
      ],
      edges: [
        { from: 'c1', to: 'src', label: 'reads from', kind: 'supports' },
        { from: 'c2', to: 'c1', label: 'reads from', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Dependency diagram showing flagged_fields referencing active_logs, which reads from irrigation.',
  },
  {
    id: 'sql-p33',
    skillSlug: 'sql',
    conceptSlug: 'ctes',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'CTE Visibility Across Queries',
    scenario:
      'A junior analyst defines `WITH vip_customers AS (...)` in one SQL statement ending with a semicolon, and then writes a second separate SELECT query referencing `vip_customers`. The second query fails saying the table does not exist.',
    prompt: 'Why did the second query fail to find `vip_customers`?',
    options: [
      'A CTE exists only for the single SQL statement immediately following its WITH clause',
      'CTEs can only be referenced inside INSERT statements',
      'CTE names must start with `temp_` to be reusable across statements',
      'PostgreSQL deletes CTEs if they return fewer than 100 rows',
    ],
    hints: [
      'Think about the lifetime difference between a CTE and a CREATE VIEW or CREATE TEMP TABLE.',
      'The semicolon ends the SQL statement that owns the WITH block.',
      'After the statement finishes, the CTE name goes out of scope.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Statement Scope Boundary',
      nodes: [
        { id: 'q1', label: 'Statement 1: WITH vip_customers AS (...) SELECT ...;', role: 'premise' },
        { id: 'q2', label: 'Statement 2: SELECT * FROM vip_customers;', role: 'claim' },
      ],
      edges: [
        { from: 'q1', to: 'q2', label: 'separated by semicolon (;)', kind: 'blocks' },
      ],
    },
    accessibleDescription:
      'Two SQL statements separated by a semicolon showing that vip_customers is referenced in Statement 2.',
  },
  {
    id: 'sql-p34',
    skillSlug: 'sql',
    conceptSlug: 'window-functions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Handling Tied Leaderboard Ranks',
    scenario:
      'An academic coding contest awards gold/silver/bronze tiers where two tied first-place teams both get rank 1, and the next team below them should receive rank 2 (with no skipped number).',
    prompt: 'Which window function produces ranks `1, 1, 2` for scores `95, 95, 90`?',
    options: [
      'ROW_NUMBER() OVER (ORDER BY score DESC)',
      'RANK() OVER (ORDER BY score DESC)',
      'DENSE_RANK() OVER (ORDER BY score DESC)',
      'NTILE(3) OVER (ORDER BY score DESC)',
    ],
    hints: [
      'ROW_NUMBER() assigns unique sequential numbers (1, 2, 3) even on ties.',
      'RANK() leaves gaps after ties (1, 1, 3).',
      'Which function shares ties without skipping the next rank integer?',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'contest_scores',
          columns: ['team', 'score'],
          rows: [
            ['ByteForce', 95],
            ['NullPointers', 95],
            ['StackFlow', 90],
          ],
        },
      ],
      note: 'Two teams are tied at 95 points; StackFlow is next at 90.',
    },
    accessibleDescription:
      'contest_scores table with scores 95, 95, and 90 for three teams.',
  },
  {
    id: 'sql-p35',
    skillSlug: 'sql',
    conceptSlug: 'window-functions',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'points',
    scenarioTitle: 'Esports Team Running Total',
    scenario:
      'An esports dashboard computes each team\'s cumulative tournament score over time using a partitioned SUM window function ordered by match_date.',
    prompt:
      "What value does `running_total` hold for team `'Nova'` on `'2025-04-03'`?",
    codeSnippet: `SELECT team, match_date,\n  SUM(points) OVER (\n    PARTITION BY team\n    ORDER BY match_date\n  ) AS running_total\nFROM esports_matches;`,
    hints: [
      'PARTITION BY team resets the running sum separately for Nova and Apex.',
      'Include only rows belonging to team Nova up through 2025-04-03.',
      'Add Nova\'s points across all three dates in chronological order.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'esports_matches',
          columns: ['match_id', 'team', 'match_date', 'points'],
          rows: [
            [1, 'Nova', '2025-04-01', 120],
            [2, 'Nova', '2025-04-02', 90],
            [3, 'Apex', '2025-04-01', 200],
            [4, 'Nova', '2025-04-03', 150],
            [5, 'Apex', '2025-04-02', 80],
          ],
        },
      ],
      querySnippet: `SELECT team, match_date,\n  SUM(points) OVER (\n    PARTITION BY team\n    ORDER BY match_date\n  ) AS running_total\nFROM esports_matches;`,
    },
    accessibleDescription:
      'esports_matches table with 5 matches across teams Nova and Apex.',
  },

  // ================= HARD (15: sql-p36 – sql-p50) =================
  {
    id: 'sql-p36',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Preventing Join Fan-Out Revenue Inflation',
    scenario:
      'Joining `orders` directly to `order_items` and `order_payments` in one query causes a many-to-many fan-out: an order with 3 items and 2 payments produces 6 rows, inflating `SUM(payment_amount)`.',
    prompt: 'Select ALL valid strategies that eliminate fan-out duplication before summing revenue.',
    options: [
      'Pre-aggregate `order_items` and `order_payments` by `order_id` in separate CTEs before joining',
      'Compute total payments directly from `order_payments` without joining `order_items`',
      'Wrap the inflated sum in `SELECT DISTINCT SUM(payment_amount)`',
      'Query `order_payments` totals via a correlated or grouped subquery keyed by `order_id`',
    ],
    hints: [
      'Fan-out occurs whenever you join two independent one-to-many tables onto the same parent key.',
      'SUM returns one total per group, so adding DISTINCT around SUM does nothing to fix row multiplication.',
      'Aggregating each child table down to 1 row per order_id first prevents row multiplication.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Many-to-Many Join Fan-Out Risk',
      nodes: [
        { id: 'o', label: 'orders (1 row per order_id)', role: 'entity' },
        { id: 'i', label: 'order_items (3 rows for order #42)', role: 'factor' },
        { id: 'p', label: 'order_payments (2 rows for order #42)', role: 'factor' },
      ],
      edges: [
        { from: 'o', to: 'i', label: '1 : N items', kind: 'implies' },
        { from: 'o', to: 'p', label: '1 : N payments', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Schema diagram showing order #42 fanning out to 3 order_items rows and 2 order_payments rows.',
  },
  {
    id: 'sql-p37',
    skillSlug: 'sql',
    conceptSlug: 'group-by-having',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'clinics',
    scenarioTitle: 'Pharmacy Controlled-Stock Compliance Check',
    scenario:
      'A regional pharmacy flags clinics that logged at least 2 prescription (`RX`) restock batches totaling 75 units or more, ignoring over-the-counter (`OTC`) rows.',
    prompt: 'How many clinics are returned by this query?',
    codeSnippet: `SELECT clinic\nFROM pharmacy_batches\nWHERE category = 'RX'\nGROUP BY clinic\nHAVING COUNT(*) >= 2 AND SUM(qty) >= 75;`,
    hints: [
      'Filter out OTC rows BEFORE grouping by clinic.',
      'For each clinic, calculate BOTH the count of RX rows and the sum of RX qty.',
      'A clinic qualifies only when both HAVING checks evaluate to true.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'pharmacy_batches',
          columns: ['batch_id', 'clinic', 'category', 'qty'],
          rows: [
            [1, 'ClinicA', 'RX', 40],
            [2, 'ClinicA', 'OTC', 25],
            [3, 'ClinicA', 'RX', 30],
            [4, 'ClinicB', 'RX', 50],
            [5, 'ClinicB', 'RX', 25],
            [6, 'ClinicC', 'OTC', 90],
            [7, 'ClinicC', 'RX', 80],
            [8, 'ClinicD', 'RX', 45],
            [9, 'ClinicD', 'RX', 45],
          ],
        },
      ],
      querySnippet: `SELECT clinic\nFROM pharmacy_batches\nWHERE category = 'RX'\nGROUP BY clinic\nHAVING COUNT(*) >= 2 AND SUM(qty) >= 75;`,
    },
    accessibleDescription:
      'pharmacy_batches table containing 9 RX and OTC restock rows across ClinicA through ClinicD.',
  },
  {
    id: 'sql-p38',
    skillSlug: 'sql',
    conceptSlug: 'group-by-having',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Customers Who Bought Every Core Product',
    scenario:
      'A grocery subscription service sells 4 core staples in `core_products` (Milk, Eggs, Bread, Oats). Marketing wants to find `customer_id` values that have purchased ALL 4 distinct core staples.',
    prompt: 'Which HAVING clause accurately identifies customers who bought every core product?',
    options: [
      'HAVING COUNT(product_id) = (SELECT COUNT(*) FROM core_products)',
      'HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM core_products)',
      'HAVING SUM(product_id) = (SELECT COUNT(*) FROM core_products)',
      'HAVING MAX(product_id) = (SELECT MAX(product_id) FROM core_products)',
    ],
    hints: [
      'What happens if a customer buys Milk 4 separate times and never buys Eggs, Bread, or Oats?',
      'Assuming purchases are joined/filtered against core_products, you must count unique products.',
      'Use COUNT(DISTINCT product_id) to prevent repeat buys from inflating the count.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Relational Division Schema',
      nodes: [
        { id: 'cp', label: 'core_products (4 unique product_id values)', role: 'premise' },
        { id: 'pr', label: 'purchases (customer_id, product_id, qty)', role: 'entity' },
      ],
      edges: [
        { from: 'pr', to: 'cp', label: 'filtered to core product_id values', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Schema linking purchases to the 4-item core_products catalog for relational division.',
  },
  {
    id: 'sql-p39',
    skillSlug: 'sql',
    conceptSlug: 'subqueries',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Latest Price Per Product via Correlated Subquery',
    scenario:
      'A retail warehouse stores historical price changes in `price_history(sku, effective_date, price)`. An analyst wants each SKU\'s most recent price row using a correlated subquery.',
    prompt: 'Which query correctly returns the latest row for every SKU?',
    options: [
      'SELECT p1.* FROM price_history p1 WHERE p1.effective_date = (SELECT MAX(p2.effective_date) FROM price_history p2 WHERE p2.sku = p1.sku);',
      'SELECT p1.* FROM price_history p1 WHERE p1.effective_date = (SELECT MAX(effective_date) FROM price_history);',
      'SELECT p1.* FROM price_history p1 WHERE p1.sku = (SELECT MAX(p2.sku) FROM price_history p2);',
      'SELECT p1.* FROM price_history p1 GROUP BY p1.sku HAVING p1.effective_date = MAX(p1.effective_date);',
    ],
    hints: [
      'Without correlating `p2.sku = p1.sku`, you only match SKUs updated on the single globally newest date.',
      'A correlated subquery references the outer row alias (p1) inside its own WHERE clause.',
      'Match p1.effective_date to the MAX effective_date for that exact SKU.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'price_history',
          columns: ['sku', 'effective_date', 'price'],
          rows: [
            ['SKU-A', '2025-01-10', 40],
            ['SKU-A', '2025-02-01', 45],
            ['SKU-B', '2025-01-15', 90],
          ],
        },
      ],
      note: 'Notice SKU-A and SKU-B have different latest effective dates.',
    },
    accessibleDescription:
      'price_history table showing SKU-A updated in Feb and SKU-B last updated in Jan.',
  },
  {
    id: 'sql-p40',
    skillSlug: 'sql',
    conceptSlug: 'subqueries',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'EXISTS vs IN Performance & Semantics',
    scenario:
      'A backend team reviews a slow reporting endpoint joining `accounts` (500K rows) to `audit_flags` (2M rows) to locate accounts that have at least one critical flag.',
    prompt: 'Select ALL statements that are TRUE when comparing `EXISTS` and `IN` subqueries.',
    options: [
      '`EXISTS` stops scanning inner matching rows for an outer row as soon as the first match is found (short-circuiting)',
      '`NOT IN` returns zero rows if the inner subquery yields even one NULL value',
      '`SELECT *` inside `EXISTS (SELECT * FROM ...)` fetches every column into the final output',
      '`EXISTS` avoids multiplying outer rows when an account has multiple matching audit flags',
    ],
    hints: [
      'EXISTS only tests whether at least one row satisfies the subquery predicate — it returns a boolean, not columns.',
      'Remember SQL three-valued logic for NOT IN when a NULL is present.',
      'Semi-joins (EXISTS) never duplicate outer rows.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Semi-Join Existence Check',
      nodes: [
        { id: 'acc', label: 'accounts (500K rows)', role: 'entity' },
        { id: 'flg', label: 'audit_flags (2M rows, nullable account_id)', role: 'entity' },
      ],
      edges: [
        { from: 'acc', to: 'flg', label: 'has at least one critical flag?', kind: 'questions' },
      ],
    },
    accessibleDescription:
      'Relationship comparing 500K accounts against 2M audit_flags for semi-join existence checks.',
  },
  {
    id: 'sql-p41',
    skillSlug: 'sql',
    conceptSlug: 'ctes',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Infinite Loop in Recursive CTE',
    scenario:
      'A social graph app stores directed follower edges (`src_id`, `dst_id`) that can contain cycles (A follows B, B follows A). This recursive CTE runs until it hits the recursion limit.',
    prompt: 'Which modification prevents infinite recursion on cyclic graphs?',
    codeSnippet: `WITH RECURSIVE reach AS (\n  SELECT dst_id FROM edges WHERE src_id = 1\n  UNION ALL\n  SELECT e.dst_id\n  FROM edges e\n  JOIN reach r ON e.src_id = r.dst_id\n)\nSELECT * FROM reach;`,
    options: [
      'Replace `UNION ALL` with `UNION` (or track visited node IDs in a path array)',
      'Replace `JOIN` with `CROSS JOIN`',
      'Remove `RECURSIVE` from the `WITH` keyword',
      'Add `ORDER BY dst_id` inside the recursive term',
    ],
    hints: [
      'UNION ALL keeps duplicate node IDs indefinitely when traversing a cycle.',
      'Stop condition triggers only when a recursive iteration yields zero new rows.',
      'Deduplicating with UNION (or checking NOT id = ANY(path)) stops repeated nodes from expanding forever.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Cyclic Follower Graph',
      nodes: [
        { id: 'n1', label: 'User 1', role: 'entity' },
        { id: 'n2', label: 'User 2', role: 'entity' },
        { id: 'n3', label: 'User 3', role: 'entity' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'follows', kind: 'implies' },
        { from: 'n2', to: 'n3', label: 'follows', kind: 'implies' },
        { from: 'n3', to: 'n1', label: 'follows (cycle)', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Directed cycle graph where User 1 follows 2, 2 follows 3, and 3 follows 1.',
  },
  {
    id: 'sql-p42',
    skillSlug: 'sql',
    conceptSlug: 'ctes',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'units',
    scenarioTitle: 'Hotel Revenue Spread Across Room Types',
    scenario:
      'A boutique hotel filters out cancelled bookings inside one CTE, aggregates confirmed revenue per room_type inside a second CTE, and calculates the spread between the highest and lowest earning room types.',
    prompt: 'What integer value does `MAX(revenue) - MIN(revenue)` return?',
    codeSnippet: `WITH confirmed AS (\n  SELECT room_type, price\n  FROM hotel_bookings\n  WHERE status = 'CONFIRMED'\n),\nroom_totals AS (\n  SELECT room_type, SUM(price) AS revenue\n  FROM confirmed\n  GROUP BY room_type\n)\nSELECT MAX(revenue) - MIN(revenue)\nFROM room_totals;`,
    hints: [
      'Ignore rows with status = CANCELLED first.',
      'Compute total confirmed revenue separately for Suite, Deluxe, and Standard.',
      'Subtract the smallest room-type total from the largest.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'hotel_bookings',
          columns: ['booking_id', 'room_type', 'status', 'price'],
          rows: [
            [1, 'Suite', 'CONFIRMED', 400],
            [2, 'Standard', 'CANCELLED', 150],
            [3, 'Suite', 'CONFIRMED', 300],
            [4, 'Deluxe', 'CONFIRMED', 250],
            [5, 'Standard', 'CONFIRMED', 120],
            [6, 'Deluxe', 'CANCELLED', 200],
            [7, 'Suite', 'CONFIRMED', 500],
          ],
        },
      ],
      querySnippet: `WITH confirmed AS (\n  SELECT room_type, price FROM hotel_bookings WHERE status = 'CONFIRMED'\n),\nroom_totals AS (\n  SELECT room_type, SUM(price) AS revenue FROM confirmed GROUP BY room_type\n)\nSELECT MAX(revenue) - MIN(revenue) FROM room_totals;`,
    },
    accessibleDescription:
      'hotel_bookings table with 7 bookings mixing CONFIRMED and CANCELLED statuses across Suite, Deluxe, and Standard.',
  },
  {
    id: 'sql-p43',
    skillSlug: 'sql',
    conceptSlug: 'window-functions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'units',
    scenarioTitle: 'Solar Array Positive Day-Over-Day Gains',
    scenario:
      'An energy analyst computes each solar zone\'s day-over-day output change using `LAG(kwh)` and sums only the positive gains across both zones.',
    prompt: 'What number does this query return?',
    codeSnippet: `WITH deltas AS (\n  SELECT kwh - LAG(kwh) OVER (\n    PARTITION BY zone ORDER BY read_date\n  ) AS diff\n  FROM solar_arrays\n)\nSELECT SUM(diff)\nFROM deltas\nWHERE diff > 0;`,
    hints: [
      'Partition West and East separately before ordering by read_date.',
      'The first reading in each zone has a NULL LAG(), so diff is NULL.',
      'Keep only positive diffs (days higher than the previous day in the same zone) and sum them.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'solar_arrays',
          columns: ['id', 'zone', 'read_date', 'kwh'],
          rows: [
            [1, 'West', '2025-05-01', 300],
            [2, 'West', '2025-05-02', 420],
            [3, 'West', '2025-05-03', 390],
            [4, 'East', '2025-05-01', 280],
            [5, 'East', '2025-05-02', 350],
            [6, 'East', '2025-05-03', 310],
          ],
        },
      ],
      querySnippet: `WITH deltas AS (\n  SELECT kwh - LAG(kwh) OVER (\n    PARTITION BY zone ORDER BY read_date\n  ) AS diff\n  FROM solar_arrays\n)\nSELECT SUM(diff) FROM deltas WHERE diff > 0;`,
    },
    accessibleDescription:
      'solar_arrays table showing 3 consecutive daily kWh readings for both West and East zones.',
  },
  {
    id: 'sql-p44',
    skillSlug: 'sql',
    conceptSlug: 'window-functions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Window Function Rejected Inside WHERE',
    scenario:
      'An analyst tries to grab the top 2 highest-paid employees per department by filtering `ROW_NUMBER() OVER (...) <= 2` directly inside the WHERE clause, causing a SQL syntax/semantic error.',
    prompt: 'Which fix correctly filters on the computed row number?',
    codeSnippet: `SELECT dept, emp_name, salary\nFROM payroll\nWHERE ROW_NUMBER() OVER (\n  PARTITION BY dept ORDER BY salary DESC\n) <= 2;`,
    options: [
      'Wrap the window query in a CTE or subquery, then filter `WHERE rn <= 2` in the outer query',
      'Move `ROW_NUMBER() OVER (...) <= 2` into the `HAVING` clause',
      'Remove `PARTITION BY dept` so the window function can run in WHERE',
      'Add `GROUP BY dept, emp_name, salary` after WHERE',
    ],
    hints: [
      'Logical execution evaluates WHERE and HAVING BEFORE window functions are computed.',
      'Only SELECT and ORDER BY can directly call window functions in standard SQL.',
      'Computing `rn` inside a CTE lets the outer query filter `WHERE rn <= 2`.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'payroll',
          columns: ['dept', 'emp_name', 'salary'],
          rows: [
            ['Eng', 'Ava', 130000],
            ['Eng', 'Ben', 118000],
            ['Eng', 'Cal', 112000],
            ['Ops', 'Dan', 95000],
          ],
        },
      ],
      querySnippet: `SELECT dept, emp_name, salary\nFROM payroll\nWHERE ROW_NUMBER() OVER (\n  PARTITION BY dept ORDER BY salary DESC\n) <= 2;`,
    },
    accessibleDescription:
      'payroll table showing 4 employees and a query attempting to use ROW_NUMBER() inside WHERE.',
  },
  {
    id: 'sql-p45',
    skillSlug: 'sql',
    conceptSlug: 'window-functions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Why LAST_VALUE() Returns the Current Row',
    scenario:
      'A stock-tracking analyst uses `LAST_VALUE(close_price) OVER (PARTITION BY ticker ORDER BY trade_date)` expecting each row to show the final closing price of the week, but instead gets the current row\'s price.',
    prompt: 'What causes this surprising default behavior in SQL?',
    options: [
      'With ORDER BY, the default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`',
      'LAST_VALUE() ignores PARTITION BY when ORDER BY is present',
      'LAST_VALUE() sorts trade_date in descending order automatically',
      'LAST_VALUE() requires an integer offset parameter',
    ],
    hints: [
      'Adding ORDER BY to a window clause changes the default frame boundary.',
      'By default the window stops at CURRENT ROW, so the "last" row in the frame is the row itself.',
      'Specify `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` to see the true partition end.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'stock_closes',
          columns: ['ticker', 'trade_date', 'close_price'],
          rows: [
            ['ACME', '2025-06-02', 100],
            ['ACME', '2025-06-03', 108],
            ['ACME', '2025-06-04', 104],
          ],
        },
      ],
      querySnippet: `SELECT trade_date,\n  LAST_VALUE(close_price) OVER (\n    PARTITION BY ticker ORDER BY trade_date\n  ) AS week_end_close\nFROM stock_closes;`,
    },
    accessibleDescription:
      'stock_closes table for ticker ACME with 3 consecutive trading dates and closing prices.',
  },
  {
    id: 'sql-p46',
    skillSlug: 'sql',
    conceptSlug: 'window-functions',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Window Function Execution Timeline',
    scenario:
      'A senior analyst explains to teammates exactly where window functions fit inside a complex query containing JOIN, WHERE, GROUP BY, HAVING, and ORDER BY.',
    prompt: 'Arrange these evaluation stages in true logical execution order from earliest to latest.',
    orderingItems: [
      'LIMIT (slice final rows)',
      'WINDOW functions (OVER clauses)',
      'GROUP BY & HAVING (aggregate & filter buckets)',
      'ORDER BY (sort final output)',
      'FROM / JOIN & WHERE (combine & filter base rows)',
    ],
    hints: [
      'Base tables must be joined and filtered before any grouping or windowing happens.',
      'Window functions operate on the grouped/filtered rows produced by HAVING, BEFORE ORDER BY.',
      'LIMIT executes at the very end after final sorting.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'SQL Window Evaluation Context',
      nodes: [
        { id: 'base', label: 'Base Tables & Predicates', role: 'premise' },
        { id: 'win', label: 'Partitioned Window Frame', role: 'factor' },
        { id: 'res', label: 'Sorted Limited Response', role: 'outcome' },
      ],
      edges: [
        { from: 'base', to: 'win', label: 'feeds rows into', kind: 'implies' },
        { from: 'win', to: 'res', label: 'feeds columns into', kind: 'implies' },
      ],
    },
    accessibleDescription:
      'Diagram situating window frames between base table predicates and the final sorted result.',
  },
  {
    id: 'sql-p47',
    skillSlug: 'sql',
    conceptSlug: 'indexing-performance',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Composite B-Tree Index Column Order',
    scenario:
      'A SaaS billing service has 20M invoice rows. Its busiest query filters `WHERE tenant_id = ? AND created_at >= ?`, while a secondary lookup checks only `WHERE tenant_id = ?`.',
    prompt: 'Which composite B-tree index best accelerates both queries?',
    options: [
      'CREATE INDEX idx_inv ON invoices (created_at, tenant_id);',
      'CREATE INDEX idx_inv ON invoices (tenant_id, created_at);',
      'CREATE INDEX idx_inv ON invoices (amount, tenant_id);',
      'CREATE INDEX idx_inv ON invoices (status, created_at);',
    ],
    hints: [
      'Follow the leftmost prefix rule for B-tree composite indexes.',
      'Equality predicates (`tenant_id = ?`) belong before range predicates (`created_at >= ?`).',
      'Leading with tenant_id also satisfies queries that filter solely by tenant_id.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Query Workload Patterns',
      nodes: [
        { id: 'q1', label: 'Query A: WHERE tenant_id = ? AND created_at >= ?', role: 'premise' },
        { id: 'q2', label: 'Query B: WHERE tenant_id = ?', role: 'premise' },
        { id: 'idx', label: 'Single Composite B-Tree Index', role: 'option' },
      ],
      edges: [
        { from: 'q1', to: 'idx', label: 'equality + range', kind: 'supports' },
        { from: 'q2', to: 'idx', label: 'equality prefix only', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Diagram showing two invoice queries sharing an equality predicate on tenant_id.',
  },
  {
    id: 'sql-p48',
    skillSlug: 'sql',
    conceptSlug: 'indexing-performance',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Trade-offs of Over-Indexing a Write-Heavy Table',
    scenario:
      'An IoT telemetry table ingests 50,000 sensor inserts per second. A developer suggests adding 12 separate B-tree indexes "just in case future dashboards need them."',
    prompt: 'Select ALL genuine costs or risks caused by adding unnecessary B-tree indexes.',
    options: [
      'Every INSERT, UPDATE, and DELETE must update extra index trees, slowing writes',
      'Additional disk storage and buffer-pool memory are consumed by index structures',
      'Query planners spend slightly more time evaluating plans and may pick suboptimal stats',
      'B-tree indexes cause SELECT COUNT(*) to return mathematically incorrect numbers',
    ],
    hints: [
      'Indexes are separate data structures that must stay synchronized on every write.',
      'Extra index pages compete with hot table pages inside RAM caches.',
      'Indexes affect speed and storage, never query result correctness.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'sensor_events_stats',
          columns: ['metric', 'value'],
          rows: [
            ['write_rate', '50,000 inserts/sec'],
            ['table_size_gb', 420],
            ['proposed_indexes', 12],
          ],
        },
      ],
      note: 'Evaluate operational trade-offs for a high-ingest telemetry workload.',
    },
    accessibleDescription:
      'sensor_events_stats table summarizing 50,000 inserts/sec, 420 GB size, and 12 proposed indexes.',
  },
  {
    id: 'sql-p49',
    skillSlug: 'sql',
    conceptSlug: 'indexing-performance',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'debugging',
    scenarioTitle: 'Function Call Disables Index Lookup',
    scenario:
      'An `events` table has a B-tree index on `created_at` (50M rows), yet the query below triggers a full sequential scan and times out after 15 seconds.',
    prompt: 'Which rewrite makes the predicate sargable so the B-tree index can be used?',
    codeSnippet: `SELECT event_id\nFROM events\nWHERE YEAR(created_at) = 2025;`,
    options: [
      "WHERE created_at >= '2025-01-01' AND created_at < '2026-01-01'",
      'WHERE CAST(YEAR(created_at) AS TEXT) = \'2025\'',
      'WHERE MONTH(created_at) BETWEEN 1 AND 12',
      'WHERE COALESCE(YEAR(created_at), 0) = 2025',
    ],
    hints: [
      'Wrapping an indexed column in a function hides its sorted raw values from a plain B-tree index.',
      'Rewrite the condition as a half-open range directly against the bare `created_at` column.',
      'Use >= start of 2025 and < start of 2026 to cover every timestamp including leap seconds/times.',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'explain_summary',
          columns: ['plan_node', 'detail', 'est_rows'],
          rows: [
            ['Seq Scan', 'on events', 50000000],
            ['Filter', 'YEAR(created_at) = 2025', 8200000],
          ],
        },
      ],
      querySnippet: `SELECT event_id\nFROM events\nWHERE YEAR(created_at) = 2025;`,
    },
    accessibleDescription:
      'EXPLAIN summary showing a 50-million-row sequential scan caused by wrapping created_at in YEAR().',
  },
  {
    id: 'sql-p50',
    skillSlug: 'sql',
    conceptSlug: 'indexing-performance',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Diagnosing a Slow Production SQL Query',
    scenario:
      'An on-call database engineer gets paged because a customer checkout query jumped from 15ms to 4 seconds after a traffic surge.',
    prompt: 'Arrange the diagnostic and remediation steps in the most disciplined engineering order.',
    orderingItems: [
      'Re-run EXPLAIN ANALYZE to confirm the improved plan and latency drop',
      'Add a targeted index or rewrite the non-sargable predicate based on plan evidence',
      'Inspect EXPLAIN ANALYZE to locate the exact bottleneck (scan, join, or spill)',
      'Reproduce the slow query safely against realistic cardinality and parameters',
    ],
    hints: [
      'Always reproduce and measure before editing schemas or indexes.',
      'Read the execution plan to diagnose the bottleneck before prescribing a fix.',
      'Verify the fix afterward by measuring the updated plan and latency.',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Performance Tuning Loop',
      nodes: [
        { id: 'alert', label: 'Slow Checkout Alert (4s)', role: 'premise' },
        { id: 'fix', label: 'Targeted Plan Improvement', role: 'outcome' },
      ],
      edges: [
        { from: 'alert', to: 'fix', label: 'evidence-driven tuning', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Workflow diagram connecting a 4-second checkout alert to an evidence-driven tuning fix.',
  },
];
