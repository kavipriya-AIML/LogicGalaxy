import type { PublicQuestion } from '../../types';

/**
 * 5 diagnostic questions for GraphQL (gql-q1 .. gql-q5).
 * Progresses easy (q1, q2) -> medium (q3, q4) -> hard (q5).
 * Contains ZERO answer keys, rubric criteria, or explanations.
 */
export const GRAPHQL_DIAGNOSTIC_QUESTIONS: PublicQuestion[] = [
  {
    id: 'gql-q1',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 1,
    stageLabel: 'Basic Application',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Mobile Bookstore Card Payload',
    scenario:
      'A mobile bookstore app displays a compact recommendation card that needs only each book\'s title and price, while the Book schema type exposes 14 fields including full synopsis, print dimensions, and warehouse history.',
    prompt: 'Which GraphQL query fetches only the two fields required by the mobile card?',
    questionType: 'scenario_mcq',
    options: [
      'query { books { title price } }',
      'query { books { * } }',
      'query { books(fields: "title,price") }',
      'query { books { id title price synopsis } }',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Book (Schema Fields)',
          columns: ['Field', 'Type', 'Needed on Card'],
          rows: [
            ['id', 'ID!', 'No'],
            ['title', 'String!', 'Yes'],
            ['price', 'Float!', 'Yes'],
            ['synopsis', 'String', 'No'],
            ['warehouseLog', '[String!]', 'No'],
          ],
        },
      ],
      querySnippet: 'type Book {\n  id: ID!\n  title: String!\n  price: Float!\n  # ...11 more fields\n}',
      note: 'GraphQL selection sets let clients request exact fields.',
    },
    accessibleDescription:
      'Table comparing Book schema fields and marking only title and price as needed for the mobile recommendation card.',
    hints: [
      'GraphQL does not use wildcard syntax like SQL SELECT *.',
      'List only the exact field names inside the curly braces of books.',
      'Avoid requesting extra fields like id or synopsis when the UI does not use them.',
    ],
  },
  {
    id: 'gql-q2',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'easy',
    isInitial: true,
    initialOrder: 2,
    stageLabel: 'Response Shape Check',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Student Roster Nested Selection',
    scenario:
      'A university portal runs a GraphQL query to display a student\'s name alongside their advisor\'s office room. The server finds student Maya Lin advised by Dr. Patel in room B-204.',
    prompt: 'What JSON payload does the GraphQL server return?',
    codeSnippet: `query {\n  student(id: "s-42") {\n    name\n    advisor {\n      office\n    }\n  }\n}`,
    questionType: 'code_output',
    options: [
      '{ "data": { "student": { "name": "Maya Lin", "advisor": { "office": "B-204" } } } }',
      '{ "data": { "student": { "name": "Maya Lin", "office": "B-204" } } }',
      '{ "student": { "name": "Maya Lin", "advisor": { "office": "B-204" } } }',
      '{ "data": { "name": "Maya Lin", "advisor": "B-204" } }',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Selection Tree to JSON Structure',
      nodes: [
        { id: 'root', label: 'data', role: 'entity' },
        { id: 'student', label: 'student', role: 'entity' },
        { id: 'name', label: 'name: "Maya Lin"', role: 'outcome' },
        { id: 'advisor', label: 'advisor', role: 'entity' },
        { id: 'office', label: 'office: "B-204"', role: 'outcome' },
      ],
      edges: [
        { from: 'root', to: 'student', label: 'contains' },
        { from: 'student', to: 'name', label: 'scalar' },
        { from: 'student', to: 'advisor', label: 'nested object' },
        { from: 'advisor', to: 'office', label: 'scalar' },
      ],
    },
    accessibleDescription:
      'Diagram linking data to student, then branching to scalar name and nested object advisor containing office B-204.',
    hints: [
      'Successful GraphQL responses wrap results inside a top-level "data" object.',
      'The JSON output mirrors the exact nesting of the query selection set.',
      'Because office is requested inside advisor, it stays nested under "advisor".',
    ],
  },
  {
    id: 'gql-q3',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 3,
    stageLabel: 'Schema Contract Analysis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Order Line Item Nullability Contract',
    scenario:
      'An e-commerce API declares `items: [OrderItem!]!` on the `Order` object type in its GraphQL SDL schema.',
    prompt: 'Select ALL return values that are VALID for the `items` field under `[OrderItem!]!`.',
    codeSnippet: `type Order {\n  id: ID!\n  items: [OrderItem!]!\n}`,
    questionType: 'multi_select',
    options: [
      'An empty list: []',
      'A list containing two valid OrderItem objects: [item1, item2]',
      'null',
      'A list containing a null element: [item1, null]',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Two Non-Null Bangs in [OrderItem!]!',
      nodes: [
        { id: 'outer', label: 'Outer List (!)', role: 'premise' },
        { id: 'empty', label: '0 or more elements', role: 'factor' },
        { id: 'inner', label: 'Inner Item (!)', role: 'premise' },
        { id: 'rule', label: 'Each element must be OrderItem', role: 'outcome' },
      ],
      edges: [
        { from: 'outer', to: 'empty', label: 'allows empty' },
        { from: 'outer', to: 'inner', label: 'checks elements' },
        { from: 'inner', to: 'rule', label: 'rejects null item' },
      ],
    },
    accessibleDescription:
      'Relationship diagram separating outer list non-null constraint from inner element non-null constraint for [OrderItem!]!.',
    hints: [
      'Read the outer `!` separately from the inner `!`.',
      'The outer `!` forbids returning `null` for the list itself, not returning an empty array.',
      'The inner `!` forbids placing `null` inside the list.',
    ],
  },
  {
    id: 'gql-q4',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'medium',
    isInitial: true,
    initialOrder: 4,
    stageLabel: 'Workflow Sequencing',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Parameterized Profile Query Execution',
    scenario:
      'A frontend team wants to fetch a user profile safely using GraphQL variables instead of concatenating user input into the query document string.',
    prompt: 'Order the steps to correctly prepare and send a parameterized GraphQL query.',
    questionType: 'ordering',
    orderingItems: [
      'Send the JSON POST body containing both query and variables fields',
      'Validate and coerce the incoming variables against the operation definition on the server',
      'Declare the operation variable name and exact type in the query header (e.g., $userId: ID!)',
      'Pass $userId as the argument value inside the field selection (e.g., user(id: $userId))',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Parameterized Query Lifecycle',
      items: [
        'Server validates variables against types',
        'Pass $userId to user(id: $userId)',
        'Send query + variables JSON body',
        'Declare $userId: ID! on operation header',
      ],
      constraints: [
        'Variables must be declared before they can be referenced in field arguments.',
        'The client sends the request only after authoring the query document.',
        'Server-side type validation runs after receiving the JSON payload.',
      ],
    },
    accessibleDescription:
      'Ordering diagram listing the four stages of defining, referencing, transmitting, and validating a GraphQL query variable.',
    hints: [
      'Start by defining the variable name and type at the top of the query operation.',
      'Next reference that variable inside the field argument before sending the request.',
      'Server validation happens last after the HTTP payload arrives.',
    ],
  },
  {
    id: 'gql-q5',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'hard',
    isInitial: true,
    initialOrder: 5,
    stageLabel: 'Performance Diagnosis',
    reviewStatus: 'reviewed',
    scenarioTitle: 'Library Catalog N+1 Query Spike',
    scenario:
      'A library app runs a GraphQL query returning 8 books, and for each book it requests `author { name }`. Both `Query.books` and `Book.author` run direct SQL queries with no DataLoader or join optimization.',
    prompt: 'How many total SQL database queries execute for this single GraphQL request?',
    codeSnippet: `query {\n  books(limit: 8) {\n    title\n    author {\n      name\n    }\n  }\n}`,
    questionType: 'numerical',
    numericUnit: 'queries',
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'SQL Queries Executed by Resolver',
      xLabel: 'Resolver Stage',
      yLabel: 'Query Count',
      points: [
        { label: 'Query.books', value: 1, note: 'Fetches 8 book rows' },
        { label: 'Book.author (per row)', value: 8, highlight: true, note: '1 SQL call per book' },
      ],
    },
    accessibleDescription:
      'Bar chart showing 1 SQL query from Query.books and 8 per-book SQL queries from Book.author.',
    hints: [
      'Count the initial query that loads the list of 8 books.',
      'Then count how many times Book.author runs when resolved individually for each book.',
      'Sum the parent list query and all child author queries (1 + N).',
    ],
  },
];

/**
 * 50 distinct scenario-based GraphQL practice questions (gql-p01 .. gql-p50).
 * Difficulty split: EXACTLY 15 easy, 20 medium, 15 hard.
 * ZERO answer keys, explanations, or grading criteria bundled here.
 */
export const GRAPHQL_PRACTICE_QUESTIONS: PublicQuestion[] = [
  // ================= EASY (15: gql-p01 – gql-p15) =================
  {
    id: 'gql-p01',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Weather Banner Over-Fetching',
    scenario:
      'A smartwatch app fetches current weather data to show only temperature and wind speed on a tiny watch face. The REST endpoint returns 42 fields, draining battery and bandwidth.',
    prompt: 'Why does a GraphQL query solve this smartwatch problem directly?',
    options: [
      'The client specifies only temperatureC and windKph in the selection set so unused fields are omitted',
      'GraphQL automatically compresses all 42 REST fields into a binary image',
      'GraphQL forces the server to cache weather readings inside the watch browser',
      'GraphQL removes the need for any HTTP request to the weather server',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Fields Returned per Request',
      xLabel: 'API Style',
      yLabel: 'Field Count',
      points: [
        { label: 'Fixed REST Endpoint', value: 42 },
        { label: 'Scoped GraphQL Query', value: 2, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart comparing 42 fields returned by a fixed REST endpoint against 2 fields returned by a scoped GraphQL query.',
    hints: [
      'Think about who decides which fields appear in a GraphQL response.',
      'A selection set lets the client ask strictly for the fields it renders.',
      'GraphQL still runs over HTTP and returns JSON unless configured otherwise.',
    ],
  },
  {
    id: 'gql-p02',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multiple_choice',
    scenarioTitle: 'Side-by-Side Branch Metrics',
    scenario:
      'A retail analytics view needs to fetch `store(code: "NYC")` and `store(code: "SFO")` inside the same GraphQL query, but using the same field name twice causes a response key collision.',
    prompt: 'Which GraphQL feature resolves the collision cleanly in a single request?',
    codeSnippet: `query CompareStores {\n  eastCoast: store(code: "NYC") { revenue }\n  westCoast: store(code: "SFO") { revenue }\n}`,
    options: [
      'Field aliases (`eastCoast:` and `westCoast:`)',
      'Schema directives (`@deprecated`)',
      'Input types (`input StoreInput`)',
      'Union types (`union StoreResult`)',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Mapping Field Calls to Distinct Response Keys',
      nodes: [
        { id: 'q', label: 'CompareStores Query', role: 'premise' },
        { id: 'nyc', label: 'eastCoast → store("NYC")', role: 'factor' },
        { id: 'sfo', label: 'westCoast → store("SFO")', role: 'factor' },
        { id: 'json', label: 'JSON { eastCoast, westCoast }', role: 'outcome' },
      ],
      edges: [
        { from: 'q', to: 'nyc', label: 'alias 1' },
        { from: 'q', to: 'sfo', label: 'alias 2' },
        { from: 'nyc', to: 'json', label: 'unique key' },
        { from: 'sfo', to: 'json', label: 'unique key' },
      ],
    },
    accessibleDescription:
      'Diagram mapping two store field calls to unique response keys eastCoast and westCoast inside a single JSON object.',
    hints: [
      'Look at the colon-prefixed labels right before each `store(...)` call.',
      'Those labels rename the fields inside the returned JSON object.',
      'Aliases allow calling the same field multiple times with different arguments.',
    ],
  },
  {
    id: 'gql-p03',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Shared Badge Fragment Output',
    scenario:
      'A mentoring platform reuses a named fragment `UserBadge` on both `mentor` and `mentee` fields. Mentor is Ada (staff) and mentee is Luis (student).',
    prompt: 'Which JSON structure does the query produce?',
    codeSnippet: `fragment UserBadge on User {\n  name\n  role\n}\n\nquery {\n  mentor { ...UserBadge }\n  mentee { ...UserBadge }\n}`,
    options: [
      '{ "data": { "mentor": { "name": "Ada", "role": "staff" }, "mentee": { "name": "Luis", "role": "student" } } }',
      '{ "data": { "mentor": { "UserBadge": { "name": "Ada", "role": "staff" } }, "mentee": { "UserBadge": { "name": "Luis", "role": "student" } } } }',
      '{ "data": { "UserBadge": [ { "name": "Ada" }, { "name": "Luis" } ] } }',
      '{ "data": { "mentor": { "name": "Ada" }, "mentee": { "role": "student" } } }',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Fragment Spread Expansion',
      nodes: [
        { id: 'frag', label: 'fragment UserBadge (name, role)', role: 'premise' },
        { id: 'm1', label: 'mentor', role: 'entity' },
        { id: 'm2', label: 'mentee', role: 'entity' },
      ],
      edges: [
        { from: 'frag', to: 'm1', label: 'spreads fields' },
        { from: 'frag', to: 'm2', label: 'spreads fields' },
      ],
    },
    accessibleDescription:
      'Diagram showing the UserBadge fragment spreading name and role directly into both mentor and mentee.',
    hints: [
      'A fragment name never becomes a nested key in the JSON response.',
      'Spreading `...UserBadge` behaves identically to writing `name role` inline.',
      'Both `mentor` and `mentee` receive both fields.',
    ],
  },
  {
    id: 'gql-p04',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Bookmarking an Article',
    scenario:
      'A news reader app adds a feature where clicking the star icon inserts a new saved bookmark row into the database and returns the updated bookmark count.',
    prompt: 'Which GraphQL operation type should perform this write action?',
    options: [
      'A `mutation` operation',
      'A `query` operation with a `@write` alias',
      'A `fragment` operation',
      'An `enum` operation',
    ],
    visualizationType: 'sequence',
    visualizationData: {
      caption: 'Intended Request Effect',
      items: [
        { label: 'Client Clicks Star', shape: 'circle' },
        { label: 'GraphQL Write Op', shape: 'diamond' },
        { label: 'DB Row Inserted', shape: 'square' },
        { label: 'Updated Count Returned', shape: 'hexagon' },
      ],
    },
    accessibleDescription:
      'Four-step sequence from clicking the star icon through a GraphQL write operation, database insert, and returning updated count.',
    hints: [
      'GraphQL separates read-only operations from operations with side effects.',
      'Creating, updating, or deleting server data belongs under a dedicated root type.',
      'The keyword starts with the word meaning "change".',
    ],
  },
  {
    id: 'gql-p05',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Rename Playlist Mutation Response',
    scenario:
      'A music app renames playlist `"pl-9"` from `"Study Beats"` to `"Deep Focus"` and requests only the new `name` back from the mutation.',
    prompt: 'What JSON response matches this mutation selection set?',
    codeSnippet: `mutation {\n  renamePlaylist(id: "pl-9", name: "Deep Focus") {\n    name\n  }\n}`,
    options: [
      '{ "data": { "renamePlaylist": { "name": "Deep Focus" } } }',
      '{ "data": { "renamePlaylist": { "id": "pl-9", "name": "Deep Focus" } } }',
      '{ "data": { "name": "Deep Focus" } }',
      '{ "mutation": { "renamePlaylist": "Deep Focus" } }',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Playlist After Update',
          columns: ['id', 'name', 'trackCount'],
          rows: [['pl-9', 'Deep Focus', 18]],
        },
      ],
      querySnippet: 'renamePlaylist(id: "pl-9", name: "Deep Focus") { name }',
      note: 'Only requested fields appear in the response payload.',
    },
    accessibleDescription:
      'Table showing the updated playlist row pl-9 named Deep Focus with 18 tracks.',
    hints: [
      'Even mutations wrap their output under the top-level "data" key.',
      'The mutation field name (`renamePlaylist`) becomes the key inside "data".',
      'Only `name` was selected inside `renamePlaylist`, so `id` is excluded.',
    ],
  },
  {
    id: 'gql-p06',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multiple_choice',
    scenarioTitle: 'Reviewing Core Built-In Scalars',
    scenario:
      'A junior developer is drafting a new GraphQL schema for a fitness tracker and checks which scalar types work out of the box without defining a custom scalar.',
    prompt: 'Which set contains ONLY GraphQL\'s five built-in scalar types?',
    options: [
      'Int, Float, String, Boolean, ID',
      'Int, Double, String, Bool, UUID',
      'Number, Text, Boolean, Date, ID',
      'Int, Float, Char, DateTime, ID',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Built-In Scalar Check',
          columns: ['Candidate Type', 'Category'],
          rows: [
            ['Int', 'Whole 32-bit integer'],
            ['Float', 'Signed double-precision number'],
            ['String', 'UTF-8 character sequence'],
            ['Boolean', 'true or false'],
            ['ID', 'Unique serialized identifier'],
          ],
        },
      ],
      note: 'Date and UUID require custom scalars.',
    },
    accessibleDescription:
      'Reference table listing Int, Float, String, Boolean, and ID with their descriptions.',
    hints: [
      'GraphQL does not include a built-in Date or DateTime scalar.',
      'GraphQL uses `Boolean` (not `Bool`) and `Float` (not `Double`).',
      'Identifiers use the built-in `ID` scalar rather than `UUID`.',
    ],
  },
  {
    id: 'gql-p07',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Support Ticket Status Enum',
    scenario:
      'A helpdesk schema restricts ticket status to a fixed set of uppercase enum values so clients cannot submit typos like `"resolved"` or `"DONE"`.',
    prompt: 'Which mutation call passes GraphQL schema validation against the `TicketStatus` enum?',
    codeSnippet: `enum TicketStatus {\n  OPEN\n  IN_PROGRESS\n  CLOSED\n}\n\ntype Mutation {\n  setStatus(id: ID!, status: TicketStatus!): Ticket!\n}`,
    options: [
      'mutation { setStatus(id: "t-7", status: IN_PROGRESS) { id status } }',
      'mutation { setStatus(id: "t-7", status: "IN_PROGRESS") { id status } }',
      'mutation { setStatus(id: "t-7", status: in_progress) { id status } }',
      'mutation { setStatus(id: "t-7", status: RESOLVED) { id status } }',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'TicketStatus Enum',
          columns: ['Allowed Value', 'Meaning'],
          rows: [
            ['OPEN', 'Awaiting agent triage'],
            ['IN_PROGRESS', 'Actively being worked'],
            ['CLOSED', 'Completed and verified'],
          ],
        },
      ],
      note: 'In GraphQL queries, enum literals are written unquoted.',
    },
    accessibleDescription:
      'Table showing the three allowed TicketStatus enum values: OPEN, IN_PROGRESS, and CLOSED.',
    hints: [
      'Enum values in GraphQL query syntax are NOT wrapped in double quotes.',
      'Enum names are case-sensitive.',
      'Check that the value is actually declared in `enum TicketStatus`.',
    ],
  },
  {
    id: 'gql-p08',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Course Instructor Nested Array',
    scenario:
      'A learning app queries an instructor named Dr. Rao who teaches two courses: "Algorithms" and "Databases".',
    prompt: 'What JSON payload does this query return?',
    codeSnippet: `query {\n  instructor(id: "i-3") {\n    name\n    courses {\n      title\n    }\n  }\n}`,
    options: [
      '{ "data": { "instructor": { "name": "Dr. Rao", "courses": [ { "title": "Algorithms" }, { "title": "Databases" } ] } } }',
      '{ "data": { "instructor": { "name": "Dr. Rao", "courses": [ "Algorithms", "Databases" ] } } }',
      '{ "data": { "instructor": [ { "name": "Dr. Rao", "title": "Algorithms" }, { "name": "Dr. Rao", "title": "Databases" } ] } }',
      '{ "data": { "courses": [ { "title": "Algorithms" }, { "title": "Databases" } ] } }',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Object Containing List of Objects',
      nodes: [
        { id: 'inst', label: 'instructor', role: 'entity' },
        { id: 'name', label: 'name: "Dr. Rao"', role: 'outcome' },
        { id: 'courses', label: 'courses: [Course!]', role: 'entity' },
        { id: 'c1', label: '{ title: "Algorithms" }', role: 'outcome' },
        { id: 'c2', label: '{ title: "Databases" }', role: 'outcome' },
      ],
      edges: [
        { from: 'inst', to: 'name', label: 'scalar' },
        { from: 'inst', to: 'courses', label: 'list' },
        { from: 'courses', to: 'c1', label: 'item 0' },
        { from: 'courses', to: 'c2', label: 'item 1' },
      ],
    },
    accessibleDescription:
      'Diagram mapping instructor to name scalar and a courses list holding two Course objects with title fields.',
    hints: [
      'When a list holds objects (`[Course!]`), each element in JSON is an object, not a bare string.',
      'The `name` field stays on `instructor`, not duplicated inside every course.',
      'Preserve the exact nesting of `instructor -> courses -> title`.',
    ],
  },
  {
    id: 'gql-p09',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'lessons',
    scenarioTitle: 'Counting Nested Curriculum Lessons',
    scenario:
      'An LMS queries three courses along with their nested `lessons` lists. Course 1 has 2 lessons, Course 2 has 4 lessons, and Course 3 has 1 lesson.',
    prompt: 'How many total `Lesson` objects appear across all `lessons` arrays in the JSON response?',
    codeSnippet: `query {\n  courses {\n    title\n    lessons {\n      id\n      durationMin\n    }\n  }\n}`,
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Lessons per Returned Course',
      xLabel: 'Course',
      yLabel: 'Lesson Count',
      points: [
        { label: 'Course 1: HTML', value: 2 },
        { label: 'Course 2: GraphQL', value: 4 },
        { label: 'Course 3: Testing', value: 1 },
      ],
    },
    accessibleDescription:
      'Bar chart showing Course 1 with 2 lessons, Course 2 with 4 lessons, and Course 3 with 1 lesson.',
    hints: [
      'Read the lesson count for each of the three courses.',
      'Each course holds its own nested array of Lesson objects.',
      'Add the three lesson counts together.',
    ],
  },
  {
    id: 'gql-p10',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multiple_choice',
    scenarioTitle: 'Fetching a Specific Order Variable',
    scenario:
      'A checkout confirmation page defines a GraphQL query that accepts a required `$orderId` variable and passes it in the separate JSON `variables` payload.',
    prompt: 'Which query header and `variables` JSON pair is valid?',
    options: [
      'query GetOrder($orderId: ID!) { order(id: $orderId) { total } }  with  { "orderId": "ord-88" }',
      'query GetOrder(orderId: ID!) { order(id: orderId) { total } }  with  { "$orderId": "ord-88" }',
      'query GetOrder($orderId: ID!) { order(id: "$orderId") { total } }  with  { "orderId": "ord-88" }',
      'query GetOrder($orderId: ID!) { order(id: $orderId) { total } }  with  { "$orderId": "ord-88" }',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'HTTP POST Body Keys',
          columns: ['Key', 'Purpose'],
          rows: [
            ['query', 'GraphQL operation document'],
            ['variables', 'JSON map of variable names (without $)'],
          ],
        },
      ],
      note: 'Variable names carry $ inside the query document, not in the JSON key.',
    },
    accessibleDescription:
      'Table explaining the query and variables keys of a GraphQL HTTP POST body.',
    hints: [
      'Inside the query document, variable names always start with `$` and must NOT be quoted.',
      'Inside the JSON `variables` object, keys omit the leading `$` sign.',
      'Check both the argument position and the JSON key spelling.',
    ],
  },
  {
    id: 'gql-p11',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Default Pagination Limit',
    scenario:
      'A product listing query defines `query Products($limit: Int = 10) { products(limit: $limit) { id } }`. The client sends `{}` as the `variables` object.',
    prompt: 'What value does `products` receive for its `limit` argument?',
    codeSnippet: `query Products($limit: Int = 10) {\n  products(limit: $limit) { id }\n}`,
    options: [
      '10 (the declared default value)',
      'null',
      '0',
      'A validation error because $limit was omitted',
    ],
    visualizationType: 'sequence',
    visualizationData: {
      caption: 'Variable Resolution When Omitted',
      items: [
        { label: 'Client sends {}', shape: 'circle' },
        { label: 'Check default = 10', shape: 'diamond' },
        { label: 'products(limit: 10)', shape: 'hexagon' },
      ],
    },
    accessibleDescription:
      'Three-step sequence showing empty variables falling back to the default value 10 for products(limit: 10).',
    hints: [
      'Notice `= 10` in the query operation header.',
      'When a variable is omitted from the JSON variables map, GraphQL applies its default value.',
      'Default values prevent missing-variable errors for optional pagination settings.',
    ],
  },
  {
    id: 'gql-p12',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multiple_choice',
    scenarioTitle: 'Resolver Function Parameters',
    scenario:
      'A developer writes a field resolver `fullName: (parent, args, context, info) => ...` on the `User` type to join `firstName` and `lastName` loaded by `Query.user`.',
    prompt: 'Which resolver parameter holds the previously resolved `User` object?',
    options: [
      'parent (1st parameter)',
      'args (2nd parameter)',
      'context (3rd parameter)',
      'info (4th parameter)',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Standard Resolver Signature',
          columns: ['Position', 'Name', 'Typical Role'],
          rows: [
            [1, 'parent', 'Return value from previous level'],
            [2, 'args', 'Arguments passed to this field'],
            [3, 'context', 'Shared per-request state (auth, DB)'],
            [4, 'info', 'AST and execution metadata'],
          ],
        },
      ],
      note: 'Each child field resolver receives the object returned by its parent.',
    },
    accessibleDescription:
      'Table summarizing the four positional arguments of a GraphQL resolver: parent, args, context, and info.',
    hints: [
      '`args` contains arguments supplied inside parentheses on that specific field.',
      '`context` holds request-wide helpers like the logged-in user.',
      'The return value of `Query.user` flows into the first parameter of `User.fullName`.',
    ],
  },
  {
    id: 'gql-p13',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Sharing Authenticated User Across Resolvers',
    scenario:
      'After verifying a JWT in the HTTP middleware, a GraphQL server needs every resolver in the request (`Query.me`, `Mutation.createPost`, `User.email`) to read the current user ID.',
    prompt: 'Where should the verified user object be placed so all resolvers can access it cleanly?',
    options: [
      'In the per-request `context` object',
      'Inside a global module-level variable overwritten on each request',
      'Hardcoded inside the GraphQL SDL schema string',
      'Appended to the `info.fieldName` string',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Per-Request Context Flow',
      nodes: [
        { id: 'auth', label: 'HTTP Auth Middleware', role: 'premise' },
        { id: 'ctx', label: 'context = { currentUser }', role: 'factor' },
        { id: 'r1', label: 'Query.me', role: 'outcome' },
        { id: 'r2', label: 'Mutation.createPost', role: 'outcome' },
      ],
      edges: [
        { from: 'auth', to: 'ctx', label: 'creates per request' },
        { from: 'ctx', to: 'r1', label: '3rd arg' },
        { from: 'ctx', to: 'r2', label: '3rd arg' },
      ],
    },
    accessibleDescription:
      'Diagram showing HTTP auth middleware creating a per-request context passed to Query.me and Mutation.createPost.',
    hints: [
      'Concurrent requests would overwrite a global variable and leak users across sessions.',
      'GraphQL passes a dedicated third argument to every resolver for shared request state.',
      'Database clients, DataLoaders, and `currentUser` all belong in that object.',
    ],
  },
  {
    id: 'gql-p14',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'HTTP 200 With Failed Field',
    scenario:
      'A frontend fetch helper only checks `if (!res.ok)` after calling `/graphql`. A query fails validation on a misspelled field, yet the catch block never triggers.',
    prompt: 'Why did `res.ok` stay `true` despite the GraphQL error?',
    options: [
      'GraphQL servers typically return HTTP 200 OK with a JSON body containing an `errors` array',
      'GraphQL silently repairs misspelled field names on the client',
      'Fetch treats HTTP 404 responses as `res.ok === true`',
      'GraphQL never reports errors over HTTP POST',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Typical GraphQL Error Response',
          columns: ['Layer', 'Value'],
          rows: [
            ['HTTP Status', '200 OK'],
            ['JSON errors[]', '[{ message: "Cannot query field..." }]'],
            ['JSON data', 'Absent on validation error'],
          ],
        },
      ],
      note: 'Always inspect `json.errors` in GraphQL clients.',
    },
    accessibleDescription:
      'Table showing HTTP 200 OK paired with a non-empty JSON errors array in a typical GraphQL response.',
    hints: [
      'Unlike REST, GraphQL does not rely solely on HTTP 4xx/5xx codes for field or query errors.',
      'Because the HTTP transport succeeded, `res.ok` is still true.',
      'Clients must inspect the top-level `errors` array in the parsed JSON body.',
    ],
  },
  {
    id: 'gql-p15',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'easy',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Inspecting GraphQL Error Entry Keys',
    scenario:
      'A developer logs an entry from a GraphQL response\'s `errors` array to help pinpoint which line of the query and which field path failed.',
    prompt: 'Select ALL standard keys defined by the GraphQL specification for objects inside `errors[]`.',
    options: [
      'message',
      'locations',
      'path',
      'extensions',
      'sqlState',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Sample errors[0] Payload',
          columns: ['Key', 'Example Value'],
          rows: [
            ['message', '"Order not found"'],
            ['locations', '[{ line: 3, column: 5 }]'],
            ['path', '["viewer", "recentOrder"]'],
            ['extensions', '{ code: "NOT_FOUND" }'],
          ],
        },
      ],
      note: 'Database-specific codes belong inside extensions if exposed safely.',
    },
    accessibleDescription:
      'Table displaying sample keys message, locations, path, and extensions inside a GraphQL error entry.',
    hints: [
      'Every GraphQL error entry must contain a human-readable string describing the failure.',
      'Query position and response field coordinates use two distinct standard arrays.',
      'Custom metadata such as error codes lives under `extensions`, not a top-level SQL key.',
    ],
  },

  // ================= MEDIUM (20: gql-p16 – gql-p35) =================
  {
    id: 'gql-p16',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Polymorphic Search Results Query',
    scenario:
      'A music app exposes `search(term: String!): [SearchResult!]!` where `union SearchResult = Track | Artist | Album`. The client wants title/duration for tracks, stageName for artists, and the concrete type name of every result.',
    prompt: 'Select ALL query elements needed inside `search(term: "nova") { ... }`.',
    codeSnippet: `union SearchResult = Track | Artist | Album`,
    options: [
      '__typename',
      '... on Track { title durationSec }',
      '... on Artist { stageName }',
      'title directly without an inline fragment',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Union Type Narrowing',
      nodes: [
        { id: 'u', label: 'SearchResult (Union)', role: 'premise' },
        { id: 't', label: 'Track { title, durationSec }', role: 'factor' },
        { id: 'a', label: 'Artist { stageName }', role: 'factor' },
        { id: 'al', label: 'Album { coverUrl }', role: 'factor' },
      ],
      edges: [
        { from: 'u', to: 't', label: '... on Track' },
        { from: 'u', to: 'a', label: '... on Artist' },
        { from: 'u', to: 'al', label: '... on Album' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing SearchResult union branching into Track, Artist, and Album via inline fragments.',
    hints: [
      'Union members do not share guaranteed common fields except `__typename`.',
      'Use inline fragments (`... on TypeName { ... }`) to select member-specific fields.',
      'Selecting `title` directly on a union fails schema validation.',
    ],
  },
  {
    id: 'gql-p17',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'situational_judgment',
    scenarioTitle: 'Duplicate Widget Fetch Optimization',
    scenario:
      'A dashboard page currently fires three separate HTTP POST requests to `/graphql` on load: one for `notifications(unread: true)`, one for `summaryStats(range: "7d")`, and one for `summaryStats(range: "30d")`. Mobile users report slow startup.',
    prompt: 'Which refactoring gives the cleanest, fastest improvement?',
    options: [
      'Combine all three root fields into one named query using aliases for the two `summaryStats` calls',
      'Keep three HTTP requests but wrap each in a separate fragment file',
      'Remove the `range` argument and download all historical stats to filter in the browser',
      'Send all three fields without aliases and let the server merge the two `summaryStats` objects',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Page Load Round Trips',
      horizonLabel: 'Startup Window (ms)',
      items: [
        { label: 'notifications(unread: true)', window: '0–180 ms', priority: 'medium', startPct: 0, spanPct: 35 },
        { label: 'summaryStats(7d)', window: '0–240 ms', priority: 'high', startPct: 0, spanPct: 48 },
        { label: 'summaryStats(30d)', window: '0–420 ms', priority: 'critical', startPct: 0, spanPct: 84 },
      ],
    },
    accessibleDescription:
      'Timeline illustrating three parallel GraphQL requests during dashboard startup.',
    hints: [
      'GraphQL can resolve multiple root fields in a single HTTP request.',
      'Calling `summaryStats` twice with different arguments requires aliases to prevent a key conflict.',
      'Avoid dumping all historical records to the browser just to skip aliases.',
    ],
  },
  {
    id: 'gql-p18',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Conditional Directives Evaluation',
    scenario:
      'A user settings page runs a query with built-in directives `@include` and `@skip`. Variables are `{ "withBio": false, "hideEmail": true }`.',
    prompt: 'Which fields remain on `data.profile` in the server response?',
    codeSnippet: `query Profile($withBio: Boolean!, $hideEmail: Boolean!) {\n  profile {\n    username\n    bio @include(if: $withBio)\n    email @skip(if: $hideEmail)\n  }\n}`,
    options: [
      '{ "username": "kavi" }',
      '{ "username": "kavi", "email": "kavi@example.com" }',
      '{ "username": "kavi", "bio": null }',
      '{ "username": "kavi", "bio": "Engineer", "email": "kavi@example.com" }',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Directive Evaluation Inputs',
          columns: ['Field', 'Directive', 'Variable Value'],
          rows: [
            ['username', '(none)', '—'],
            ['bio', '@include(if: $withBio)', 'false'],
            ['email', '@skip(if: $hideEmail)', 'true'],
          ],
        },
      ],
      note: 'Excluded fields are omitted completely, not returned as null.',
    },
    accessibleDescription:
      'Table showing username with no directive, bio with @include(if: false), and email with @skip(if: true).',
    hints: [
      '`@include(if: false)` omits the field from the selection set.',
      '`@skip(if: true)` also omits the field from the selection set.',
      'Omitted fields do not even appear with a `null` value in JSON.',
    ],
  },
  {
    id: 'gql-p19',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Shipping Address Input Validation',
    scenario:
      'An engineer tries to reuse the output object type `type Address` directly as a mutation argument `createOrder(shipping: Address!)`, and the schema compiler throws an error.',
    prompt: 'How should the schema be written so `shipping` accepts a structured object?',
    options: [
      'Define `input AddressInput { ... }` using the `input` keyword and reference `shipping: AddressInput!`',
      'Declare `type Address` with `@argument` on the mutation',
      'Convert `shipping` into an `interface Address`',
      'Change `createOrder` from a `Mutation` to a `Query`',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Output Type vs Input Type Separation',
      nodes: [
        { id: 'in', label: 'input AddressInput', role: 'premise' },
        { id: 'mut', label: 'createOrder(shipping: AddressInput!)', role: 'factor' },
        { id: 'out', label: 'type Order { shipping: Address }', role: 'outcome' },
      ],
      edges: [
        { from: 'in', to: 'mut', label: 'accepted as arg' },
        { from: 'mut', to: 'out', label: 'returns object type' },
      ],
    },
    accessibleDescription:
      'Diagram separating input AddressInput passed into createOrder from output type Address returned on Order.',
    hints: [
      'GraphQL strictly separates output object types (`type`) from argument object types (`input`).',
      'Output types can contain fields with arguments and resolvers, which makes no sense for client inputs.',
      'Replace `type` with `input` for argument payloads.',
    ],
  },
  {
    id: 'gql-p20',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Designing a Rich Mutation Payload',
    scenario:
      'A SaaS team designs `updateTeamMember(input: UpdateMemberInput!)` so the React client can show field-specific validation feedback and update the cached member row without firing a follow-up query.',
    prompt: 'Select ALL best-practice fields to include on `type UpdateMemberPayload`.',
    options: [
      'member: TeamMember (nullable when validation fails)',
      'userErrors: [UserError!]! (structured field + message errors)',
      'clientMutationId: String (optional correlation token if used)',
      'passwordHash: String! (raw stored credential hash)',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'UpdateMemberPayload Design',
          columns: ['Field', 'Role in UI'],
          rows: [
            ['member', 'Updates client cache immediately on success'],
            ['userErrors', 'Drives inline form validation messages'],
            ['clientMutationId', 'Correlates concurrent client requests'],
            ['passwordHash', 'Sensitive internal storage field'],
          ],
        },
      ],
      note: 'Payload wrapper types keep mutation contracts evolvable.',
    },
    accessibleDescription:
      'Table listing candidate payload fields and their roles in the UI.',
    hints: [
      'Returning the updated entity avoids an extra round trip to refresh the cache.',
      'Expected domain/validation failures fit cleanly in a typed `userErrors` list.',
      'Never expose sensitive credentials such as `passwordHash` in an API response.',
    ],
  },
  {
    id: 'gql-p21',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'End-to-End Task Creation Flow',
    scenario:
      'A Kanban app creates a new card via a GraphQL mutation and needs the board UI to reflect the server-assigned card ID and updated column count.',
    prompt: 'Order the steps of the mutation lifecycle from client submission to UI sync.',
    orderingItems: [
      'Client updates normalized cache / UI state with the returned card ID and count',
      'Server validates the mutation document and `CreateCardInput` variable types',
      'Client sends POST /graphql with mutation operation and input variables',
      'Server runs `Mutation.createCard` resolver to persist the row and resolves the requested selection set',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Mutation Round-Trip Steps',
      items: [
        'Client updates cache / UI',
        'Server validates document & input',
        'Client sends mutation POST',
        'Resolver writes DB & returns selection',
      ],
      constraints: [
        'The server cannot validate variables before the HTTP request arrives.',
        'Validation occurs before the resolver writes to the database.',
        'UI cache reconciliation happens only after the response payload returns.',
      ],
    },
    accessibleDescription:
      'Ordering diagram covering the four sequential stages of a GraphQL mutation round trip.',
    hints: [
      'Begin with the client sending the request over HTTP.',
      'Server validation always runs before executing the resolver.',
      'End with the client refreshing its cache from the mutation payload.',
    ],
  },
  {
    id: 'gql-p22',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multiple_choice',
    scenarioTitle: 'Nullable List of Non-Null Strings',
    scenario:
      'A feature-flag schema wants `betaFlags` to be allowed to return `null` when a user has no flag record yet, OR a list of strings where no individual element inside the list can ever be `null`.',
    prompt: 'Which GraphQL SDL type expression enforces that exact contract?',
    options: [
      '[String!]',
      '[String]!',
      '[String!]!',
      '[String]',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Desired Nullability Rules',
          columns: ['Candidate Value', 'Should Be Allowed?'],
          rows: [
            ['null', 'Yes'],
            ['[]', 'Yes'],
            ['["darkMode", "aiAssist"]', 'Yes'],
            ['["darkMode", null]', 'No'],
          ],
        },
      ],
      note: 'Match the `!` position inside or outside the brackets.',
    },
    accessibleDescription:
      'Truth table specifying that null, empty array, and string arrays are valid while arrays containing null are invalid.',
    hints: [
      'If the whole list can be `null`, do NOT put `!` outside the closing bracket.',
      'If elements inside the list cannot be `null`, DO put `!` right after `String`.',
      'Combine both rules into the bracketed notation.',
    ],
  },
  {
    id: 'gql-p23',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Checking Returned List Against `[String]!`',
    scenario:
      'An API field is declared as `nicknames: [String]!`. Four resolvers in a test suite return different values for `nicknames`.',
    prompt: 'Which returned value triggers a GraphQL non-null runtime error?',
    codeSnippet: `type Profile {\n  nicknames: [String]!\n}`,
    options: [
      'null',
      '[]',
      '["Ace", null]',
      '[null, null]',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Outer-Only Non-Null Check',
      nodes: [
        { id: 'field', label: 'nicknames: [String]!', role: 'premise' },
        { id: 'outer', label: 'List itself cannot be null', role: 'factor' },
        { id: 'inner', label: 'Items inside MAY be null', role: 'outcome' },
      ],
      edges: [
        { from: 'field', to: 'outer', label: 'bang outside ]' },
        { from: 'field', to: 'inner', label: 'no bang on String' },
      ],
    },
    accessibleDescription:
      'Diagram distinguishing the non-null outer list from nullable String items inside [String]!. ',
    hints: [
      'Notice the `!` is outside the brackets only — there is no `!` after `String`.',
      'Because `String` is nullable, `null` elements inside an array are completely legal.',
      'Only returning `null` for the list itself violates `[String]!`.',
    ],
  },
  {
    id: 'gql-p24',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Designing Notification Item Types',
    scenario:
      'A notification feed returns `CommentAlert`, `MentionAlert`, and `BillingAlert`. Every single notification MUST expose `id: ID!`, `createdAt: String!`, and `isRead: Boolean!` so the list header can render timestamps directly without inline fragments.',
    prompt: 'Which GraphQL abstract type fits this requirement best?',
    options: [
      'An `interface Notification` implemented by all three alert types',
      'A `union Notification = CommentAlert | MentionAlert | BillingAlert`',
      'An `enum Notification { COMMENT MENTION BILLING }`',
      'A custom scalar `scalar Notification`',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Shared Contract Across Alert Types',
      nodes: [
        { id: 'iface', label: 'Notification (id, createdAt, isRead)', role: 'premise' },
        { id: 'c', label: 'CommentAlert (+ excerpt)', role: 'outcome' },
        { id: 'm', label: 'MentionAlert (+ sender)', role: 'outcome' },
        { id: 'b', label: 'BillingAlert (+ amountCents)', role: 'outcome' },
      ],
      edges: [
        { from: 'iface', to: 'c', label: 'implements' },
        { from: 'iface', to: 'm', label: 'implements' },
        { from: 'iface', to: 'b', label: 'implements' },
      ],
    },
    accessibleDescription:
      'Diagram showing CommentAlert, MentionAlert, and BillingAlert sharing id, createdAt, and isRead from Notification.',
    hints: [
      'Choose a `union` when member types have NO shared fields you want to query directly.',
      'Choose an `interface` when every concrete type guarantees a shared set of fields.',
      'Here clients want `id`, `createdAt`, and `isRead` without branching.',
    ],
  },
  {
    id: 'gql-p25',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Implementing a GraphQL Interface Safely',
    scenario:
      'A media schema defines `interface Node { id: ID! }` and `interface Timestamped { createdAt: String! }`. A developer defines `type Video implements Node & Timestamped`.',
    prompt: 'Select ALL rules `type Video` MUST obey to pass SDL validation.',
    codeSnippet: `interface Node {\n  id: ID!\n}\ninterface Timestamped {\n  createdAt: String!\n}\ntype Video implements Node & Timestamped {\n  # fields here\n}`,
    options: [
      'Declare `id: ID!` with a matching or covariant (stricter) type',
      'Declare `createdAt: String!`',
      'Implement a `resolveType` (or return `__typename`) on each abstract type resolver',
      'Forbid adding any extra Video-specific fields like `durationSec`',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Interface Requirements for Video',
          columns: ['Interface', 'Required Field', 'Type'],
          rows: [
            ['Node', 'id', 'ID!'],
            ['Timestamped', 'createdAt', 'String!'],
          ],
        },
      ],
      note: 'Implementing types may freely declare additional fields.',
    },
    accessibleDescription:
      'Table showing Node requires id: ID! and Timestamped requires createdAt: String! on Video.',
    hints: [
      'Implementing an interface means fulfilling every field defined by every listed interface.',
      'At runtime, GraphQL must know which concrete type an interface resolver returned.',
      'Concrete types are always allowed to add their own extra fields.',
    ],
  },
  {
    id: 'gql-p26',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'values',
    scenarioTitle: 'Counting Leaf Scalar Values Returned',
    scenario:
      'A billing service executes the query below for 1 order that contains exactly 3 line items in its `items` array.',
    prompt: 'How many total leaf scalar values (`id`, `status`, `total`, `name`, `email`, `sku`, `qty`) are returned in the JSON payload?',
    codeSnippet: `query {\n  order(id: "o-55") {\n    id\n    status\n    total\n    customer {\n      name\n      email\n    }\n    items {\n      sku\n      qty\n    }\n  }\n}`,
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Leaf Field Counts by Level',
      nodes: [
        { id: 'ord', label: 'order (3 scalars)', role: 'premise' },
        { id: 'cust', label: 'customer (2 scalars)', role: 'factor' },
        { id: 'items', label: 'items × 3 (2 scalars each)', role: 'outcome' },
      ],
      edges: [
        { from: 'ord', to: 'cust', label: '1 object' },
        { from: 'ord', to: 'items', label: '3 objects' },
      ],
    },
    accessibleDescription:
      'Diagram breaking leaf scalar counts into 3 on order, 2 on customer, and 2 per item across 3 items.',
    hints: [
      'Count scalar fields directly on `order` (3) and directly on `customer` (2).',
      'Multiply the 2 scalar fields on `items` by 3 line items.',
      'Add all three totals together.',
    ],
  },
  {
    id: 'gql-p27',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Circular Graph DoS Protection',
    scenario:
      'A public bookstore GraphQL API allows `Author.books` and `Book.authors`. An attacker sends a deeply nested query cycling `author -> books -> authors -> books` 20 levels deep, stalling CPU and database pools.',
    prompt: 'Which defense directly blocks malicious circular nesting before execution?',
    options: [
      'Enforce static query depth limiting and/or query complexity scoring during validation',
      'Convert `Author` and `Book` into GraphQL enums',
      'Disable GraphQL aliases on all queries',
      'Force clients to use inline fragments for scalar fields',
    ],
    visualizationType: 'sequence',
    visualizationData: {
      caption: 'Cyclic Nesting Pattern',
      items: [
        { label: 'author', shape: 'circle' },
        { label: 'books', shape: 'square' },
        { label: 'authors', shape: 'circle' },
        { label: 'books (depth 20...)', shape: 'diamond' },
      ],
    },
    accessibleDescription:
      'Sequence depicting alternating author and books selections spiraling to depth 20.',
    hints: [
      'GraphQL schemas naturally contain cycles because graphs model bidirectional relations.',
      'Defenses inspect the parsed AST before any resolver executes.',
      'Limiting maximum nesting depth or weighted complexity stops exponential blowups early.',
    ],
  },
  {
    id: 'gql-p28',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Top-Down Resolver Execution Order',
    scenario:
      'An execution engine evaluates `query { organization(slug: "acme") { owner { profile { avatarUrl } } } }`.',
    prompt: 'Order the resolver calls from first executed to last executed.',
    orderingItems: [
      'User.profile (receives owner object as parent)',
      'Query.organization (receives slug: "acme" in args)',
      'Profile.avatarUrl (receives profile object as parent)',
      'Organization.owner (receives organization object as parent)',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Nested Field Resolution Chain',
      items: [
        'User.profile',
        'Query.organization',
        'Profile.avatarUrl',
        'Organization.owner',
      ],
      constraints: [
        'A child field resolver cannot run until its parent returns an object.',
        'Execution always starts at the root Query type.',
        'Scalar leaf fields execute at the end of the branch.',
      ],
    },
    accessibleDescription:
      'Ordering diagram showing the four-step resolver chain from Query.organization down to Profile.avatarUrl.',
    hints: [
      'GraphQL resolves queries top-down starting at `Query`.',
      'Each resolver hands its returned object to the next nested level as `parent`.',
      '`avatarUrl` is the leaf scalar and runs last.',
    ],
  },
  {
    id: 'gql-p29',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Nullable Variable Passed to Non-Null Argument',
    scenario:
      'Schema field `user(id: ID!): User` requires a non-null `ID!`. A developer writes `query GetUser($id: ID) { user(id: $id) { name } }` without the `!` on `$id` and gets a validation error before runtime.',
    prompt: 'Why does GraphQL reject `$id: ID` even when the client actually sends `"u-9"`?',
    options: [
      'Static validation forbids passing a nullable variable (`ID`) into a non-null argument (`ID!`) without a default value',
      'Variables cannot use the `ID` scalar type at all',
      'The query must be renamed from `GetUser` to `User`',
      'GraphQL requires variables to be lowercase with underscores',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Static Variable Type Compatibility',
      nodes: [
        { id: 'var', label: '$id: ID (nullable)', role: 'premise' },
        { id: 'arg', label: 'id: ID! (non-null)', role: 'claim' },
      ],
      edges: [
        { from: 'var', to: 'arg', label: 'rejected at validation', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Relationship diagram showing nullable variable $id: ID rejected by non-null argument id: ID! during static validation.',
    hints: [
      'GraphQL validates queries statically using only the query text and schema, before looking at variable values.',
      'A variable declared as `ID` might be `null`, which violates `ID!`.',
      'Fix it by declaring `$id: ID!` or adding a non-null default value.',
    ],
  },
  {
    id: 'gql-p30',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Removing Template String Interpolation',
    scenario:
      'A code reviewer flags ``query { search(term: "${userInput}") { title } }`` in a frontend pull request and recommends switching to GraphQL variables.',
    prompt: 'Select ALL real benefits of replacing string interpolation with GraphQL variables.',
    options: [
      'Prevents GraphQL query injection when user input contains quotes or braces',
      'Lets the server parse and cache a single static query document across different inputs',
      'Enables strict schema type validation on the incoming JSON values',
      'Automatically makes every resolver execute without hitting the database',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Interpolation vs Variables',
          columns: ['Aspect', 'Template String', 'GraphQL Variable'],
          rows: [
            ['Injection Safety', 'Vulnerable to quotes/braces', 'Escaped as JSON value'],
            ['Query Document', 'Changes per input', 'Static and cacheable'],
            ['Type Check', 'Manual string building', 'Validated by GraphQL types'],
          ],
        },
      ],
      note: 'Variables are a core security and performance practice.',
    },
    accessibleDescription:
      'Comparison table contrasting template string interpolation with GraphQL variables on safety, caching, and typing.',
    hints: [
      'Think about what happens if `userInput` contains `") { secret } //`.',
      'Static query strings allow persisted queries and parse-tree caching.',
      'Variables do not bypass database calls inside resolvers.',
    ],
  },
  {
    id: 'gql-p31',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Explicit Override With Partial Defaults',
    scenario:
      'A report query declares defaults for both `$limit` and `$status`, and the client sends `{ "limit": 25 }` only.',
    prompt: 'What argument values reach the `tickets` resolver?',
    codeSnippet: `query RecentTickets($limit: Int = 10, $status: TicketStatus = OPEN) {\n  tickets(limit: $limit, status: $status) { id }\n}`,
    options: [
      '{ limit: 25, status: "OPEN" }',
      '{ limit: 10, status: "OPEN" }',
      '{ limit: 25, status: null }',
      '{ limit: null, status: "OPEN" }',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Variable Binding Inputs',
          columns: ['Variable', 'Default', 'Client Payload'],
          rows: [
            ['$limit', '10', '25'],
            ['$status', 'OPEN', '(omitted)'],
          ],
        },
      ],
      note: 'Defaults apply independently per omitted variable.',
    },
    accessibleDescription:
      'Table showing $limit overridden by 25 while $status is omitted with default OPEN.',
    hints: [
      'Each variable resolves independently.',
      'When a client explicitly supplies `$limit`, it overrides the default `10`.',
      'Because `$status` is absent from the JSON map, its default `OPEN` applies.',
    ],
  },
  {
    id: 'gql-p32',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'queries',
    scenarioTitle: 'Social Feed Double N+1 Bottleneck',
    scenario:
      'A social app fetches 12 feed posts (`Query.feed` runs 1 SQL query). For EACH post, `Post.author` runs 1 SQL query and `Post.comments` runs 1 SQL query, with no batching or joins.',
    prompt: 'How many total SQL queries hit the database for this single GraphQL request?',
    codeSnippet: `query {\n  feed(limit: 12) {\n    id\n    author { handle }\n    comments { body }\n  }\n}`,
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Unbatched SQL Queries per Resolver',
      xLabel: 'Resolver',
      yLabel: 'Queries',
      points: [
        { label: 'Query.feed', value: 1 },
        { label: 'Post.author', value: 12, highlight: true },
        { label: 'Post.comments', value: 12, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart showing 1 query for Query.feed, 12 queries for Post.author, and 12 queries for Post.comments.',
    hints: [
      'Start with the 1 query that loads the 12 posts.',
      'Notice TWO separate child resolvers execute per post.',
      'Add `1 + 12 + 12`.',
    ],
  },
  {
    id: 'gql-p33',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Lazy Computed Field Resolver',
    scenario:
      'Only 5% of clients request the expensive `shippingEstimate` field on `Cart`. Right now, `Query.cart` eagerly computes shipping estimates for 100% of cart requests before returning.',
    prompt: 'What is the cleanest GraphQL resolver fix?',
    options: [
      'Move the shipping calculation into a dedicated `Cart.shippingEstimate` field resolver so it runs only when selected',
      'Always return `shippingEstimate` as a hidden field in `Query.cart` anyway',
      'Require every client query to pass `@skip(if: true)` by default',
      'Copy the calculation into `Mutation.login` so it is ready early',
    ],
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Percentage of Cart Queries Requesting shippingEstimate',
      xLabel: 'Field Usage',
      yLabel: 'Percent of Requests',
      points: [
        { label: 'Skip shippingEstimate', value: 95 },
        { label: 'Request shippingEstimate', value: 5, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart showing 95% of cart requests omit shippingEstimate and only 5% request it.',
    hints: [
      'Field resolvers in GraphQL are executed lazily — only when the client selects that field.',
      'Moving expensive work off the parent resolver avoids wasting CPU for 95% of calls.',
      'Clients do not need extra directives when the field itself is simply omitted.',
    ],
  },
  {
    id: 'gql-p34',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Partial Data When a Nullable Field Fails',
    scenario:
      'In the schema below, `recommendations` is nullable (`[Book!]`). Its resolver throws a downstream timeout error, while `name` resolves cleanly to `"Sam"`.',
    prompt: 'What does `data` contain in the GraphQL response?',
    codeSnippet: `type Query {\n  viewer: Viewer\n}\ntype Viewer {\n  name: String!\n  recommendations: [Book!]\n}`,
    options: [
      '{ "viewer": { "name": "Sam", "recommendations": null } } (plus an errors[] entry)',
      '{ "viewer": null } (plus an errors[] entry)',
      'null (plus an errors[] entry)',
      '{ "viewer": { "name": "Sam", "recommendations": [] } } (no errors)',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Error Containment at Nullable Field',
      nodes: [
        { id: 'v', label: 'viewer: Viewer', role: 'entity' },
        { id: 'n', label: 'name: "Sam"', role: 'outcome' },
        { id: 'r', label: 'recommendations (throws)', role: 'premise' },
      ],
      edges: [
        { from: 'v', to: 'n', label: 'preserved' },
        { from: 'v', to: 'r', label: 'nullable absorbs error' },
      ],
    },
    accessibleDescription:
      'Diagram showing viewer preserving name Sam while nullable recommendations absorbs the thrown error.',
    hints: [
      'Because `recommendations` has NO outer `!`, it is allowed to become `null`.',
      'Nulling a nullable field stops error bubbling right at that field.',
      'Sibling field `name` stays intact inside `data.viewer`, and the failure appears in `errors[]`.',
    ],
  },
  {
    id: 'gql-p35',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'medium',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Machine-Readable Error Branching',
    scenario:
      'A mobile app checks `error.message.includes("expired")` to decide whether to refresh the user\'s session token. When backend copy changes the wording to `"Your login timed out"`, silent token refresh breaks in production.',
    prompt: 'Which GraphQL convention prevents fragile string matching on `error.message`?',
    options: [
      'Include a stable code inside `error.extensions.code` (e.g., `"UNAUTHENTICATED"`) and branch on that code',
      'Append an HTTP status number inside `error.locations[0].line`',
      'Encode the error code inside `error.path` as the last string',
      'Switch every error response to plain text instead of JSON',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Stable Error Contract',
          columns: ['Field', 'Audience', 'Stability'],
          rows: [
            ['message', 'Humans / debugging', 'Copy may change'],
            ['extensions.code', 'Client code logic', 'Stable machine contract'],
          ],
        },
      ],
      note: 'Human copy and programmatic codes should stay decoupled.',
    },
    accessibleDescription:
      'Table contrasting error.message for human wording against error.extensions.code for stable client branching.',
    hints: [
      'Human-readable messages change frequently for clarity or localization.',
      '`locations` and `path` represent query coordinates, not error categories.',
      'GraphQL reserves `extensions` for structured custom metadata like machine-readable codes.',
    ],
  },

  // ================= HARD (15: gql-p36 – gql-p50) =================
  {
    id: 'gql-p36',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'situational_judgment',
    scenarioTitle: 'Unified Enterprise Search Refactor',
    scenario:
      'An enterprise portal searches across `Document`, `Employee`, and `Ticket` in one search bar. Right now the query returns a flattened `GenericResult` with 24 nullable fields where callers guess which type a row represents by checking which field is non-null.',
    prompt: 'Which GraphQL query and schema redesign yields the safest, cleanest client experience?',
    options: [
      'Return a union (or interface for shared title/id) and query `__typename` plus named fragments for each concrete type',
      'Serialize every result as a single JSON string inside `rawPayload: String!`',
      'Keep 24 nullable fields and add a boolean flag for each possible missing combination',
      'Split the single search bar into three blocking sequential requests that run one after another',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Replacing God Object With Polymorphic Union',
      nodes: [
        { id: 'search', label: 'search(q): [SearchHit!]!', role: 'premise' },
        { id: 'doc', label: '...DocumentFields', role: 'factor' },
        { id: 'emp', label: '...EmployeeFields', role: 'factor' },
        { id: 'tkt', label: '...TicketFields', role: 'factor' },
      ],
      edges: [
        { from: 'search', to: 'doc', label: '__typename: Document' },
        { from: 'search', to: 'emp', label: '__typename: Employee' },
        { from: 'search', to: 'tkt', label: '__typename: Ticket' },
      ],
    },
    accessibleDescription:
      'Diagram showing a polymorphic search result branching into DocumentFields, EmployeeFields, and TicketFields fragments using __typename.',
    hints: [
      'A bag of 24 nullable fields destroys type safety and forces fragile null checks.',
      'GraphQL natively models heterogeneous lists with unions and interfaces.',
      'Named fragments paired with `__typename` give clients clean discriminated unions.',
    ],
  },
  {
    id: 'gql-p37',
    skillSlug: 'graphql',
    conceptSlug: 'queries',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'points',
    scenarioTitle: 'Weighted Query Complexity Budget',
    scenario:
      'An API gateway enforces this exact cost rule: every leaf scalar field costs `1` point, and each list field multiplies its inner selection set cost by its `limit` argument (list field names themselves add `0` overhead). The query below is submitted.',
    prompt: 'What is the total complexity cost of this query?',
    codeSnippet: `query {\n  projects(limit: 4) {\n    id\n    title\n    tasks(limit: 5) {\n      id\n      done\n    }\n  }\n}`,
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Bottom-Up Cost Multiplication',
      nodes: [
        { id: 'task', label: 'Per task: id(1) + done(1)', role: 'premise' },
        { id: 'tasks', label: 'tasks(limit: 5)', role: 'factor' },
        { id: 'proj', label: 'Per project: id(1) + title(1) + tasks', role: 'factor' },
        { id: 'total', label: 'projects(limit: 4)', role: 'outcome' },
      ],
      edges: [
        { from: 'task', to: 'tasks', label: '× 5' },
        { from: 'tasks', to: 'proj', label: '+ 2 scalars' },
        { from: 'proj', to: 'total', label: '× 4' },
      ],
    },
    accessibleDescription:
      'Flow diagram showing cost computed bottom-up: task scalars multiplied by 5, plus 2 project scalars, multiplied by 4.',
    hints: [
      'Start inside `tasks`: count `id` (1) + `done` (1), then multiply by `limit: 5`.',
      'Add `id` (1) and `title` (1) on each project to that `tasks` cost.',
      'Finally multiply the entire per-project cost by `limit: 4`.',
    ],
  },
  {
    id: 'gql-p38',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'situational_judgment',
    scenarioTitle: 'Duplicate Checkout Charge Prevention',
    scenario:
      'A rider taps "Pay Now" twice on a flaky subway connection. The `capturePayment` mutation creates two charges because it has no idempotency protection and throws generic errors when cards decline.',
    prompt: 'Which mutation contract best fixes both duplicate charges and typed decline handling?',
    options: [
      'Accept a client-generated `idempotencyKey: ID!` inside the input and return a typed payload or union covering success and card decline',
      'Tell clients to wait 10 seconds before tapping again and keep the server stateless',
      'Convert `capturePayment` into a `query` so HTTP retries cache automatically',
      'Disable error reporting so declined cards return `true`',
    ],
    visualizationType: 'sequence',
    visualizationData: {
      caption: 'Flaky Network Retry Scenario',
      items: [
        { label: 'Tap 1: key=abc', shape: 'circle' },
        { label: 'Network Timeout', shape: 'diamond' },
        { label: 'Tap 2: key=abc', shape: 'circle' },
        { label: 'Single Charge Returned', shape: 'hexagon' },
      ],
    },
    accessibleDescription:
      'Sequence showing two payment taps carrying the same idempotency key producing a single charge.',
    hints: [
      'Network retries are inevitable on mobile; the server must recognize repeated attempts.',
      'An `idempotencyKey` allows returning the original result instead of charging twice.',
      'Typed payloads or unions let the UI distinguish declined cards from unexpected 500 crashes.',
    ],
  },
  {
    id: 'gql-p39',
    skillSlug: 'graphql',
    conceptSlug: 'mutations',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'Top-Level Mutation Serial Guarantee',
    scenario:
      'A banking client puts two top-level mutations in one document: `debit: withdraw(amount: 100)` followed by `summary: accountBalance`. Under the GraphQL specification, top-level mutation fields execute serially in document order (unlike top-level query fields which may run in parallel).',
    prompt: 'Order the guaranteed execution steps for the document below.',
    codeSnippet: `mutation MoveAndCheck {\n  debit: withdraw(amount: 100) { ok }\n  summary: accountBalance { balance }\n}`,
    orderingItems: [
      'Return combined JSON containing `debit` and `summary` in `data`',
      'Start `Mutation.accountBalance` resolver after the first mutation field finishes',
      'Complete `Mutation.withdraw` resolver and its nested `ok` field completely',
      'Resolve nested `balance` on the updated account state',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'Spec-Guaranteed Mutation Serialization',
      items: [
        'Return data { debit, summary }',
        'Start accountBalance',
        'Finish withdraw + ok',
        'Resolve nested balance',
      ],
      constraints: [
        'Top-level mutation fields run strictly one after another in document order.',
        'The second mutation field cannot start until the first completes.',
        'The final response combines both aliased keys.',
      ],
    },
    accessibleDescription:
      'Ordering diagram showing Mutation.withdraw completing entirely before Mutation.accountBalance begins.',
    hints: [
      'Unlike queries, GraphQL guarantees serial execution for top-level mutation fields.',
      'All nested selections under `debit` finish before `summary` begins.',
      'The single combined response returns last.',
    ],
  },
  {
    id: 'gql-p40',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Zero-Downtime Schema Evolution Audit',
    scenario:
      'A mobile app with older versions still in the wild connects to a shared GraphQL API. Before deploying a schema pull request, the platform team checks which changes are breaking vs non-breaking.',
    prompt: 'Select ALL changes that are BREAKING for existing clients.',
    options: [
      'Changing an output field from `email: String` (nullable) to `email: String!` (non-null)',
      'Removing an existing field `legacyCode` from `type Product`',
      'Adding a new REQUIRED argument `region: String!` to an existing field `pricing`',
      'Adding a new optional nullable field `subtitle: String` to `type Product`',
      'Narrowing an argument type from `limit: Int` to `limit: Int!`',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Proposed Schema Diff',
          columns: ['Change', 'Area'],
          rows: [
            ['Remove legacyCode', 'Output object field'],
            ['Add region: String!', 'Existing field argument'],
            ['Add subtitle: String', 'Output object field'],
            ['limit: Int → Int!', 'Existing field argument'],
            ['email: String → String!', 'Output object field'],
          ],
        },
      ],
      note: 'Ask whether an existing valid query becomes invalid.',
    },
    accessibleDescription:
      'Table summarizing five proposed GraphQL schema changes for backward-compatibility review.',
    hints: [
      'An existing query breaks if it references a removed field or omits a newly required argument.',
      'Making an OUTPUT field stricter (`String` → `String!`) is actually non-breaking for existing queries because clients already handled non-null values.',
      'Adding a new optional output field never breaks old queries that do not ask for it.',
    ],
  },
  {
    id: 'gql-p41',
    skillSlug: 'graphql',
    conceptSlug: 'schema-types',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'Restricted Fields Inside Input Types',
    scenario:
      'A team tries to build a flexible filter input `input FilterInput` and puts `dateRange: DateFilterUnion` and `score(min: Int): Int` inside it. GraphQL schema parsing immediately fails.',
    prompt: 'Why does the GraphQL specification forbid those definitions inside an `input` type?',
    options: [
      'Input object fields cannot take arguments and may only use scalar, enum, or other input object types (no unions, interfaces, or output objects)',
      'Input types are limited to at most three fields per schema',
      'Input types cannot contain lists or non-null modifiers',
      'Input types can only be used on `Query`, never on `Mutation`',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Allowed Types Inside input { }',
          columns: ['Type Kind', 'Allowed?'],
          rows: [
            ['Scalar / Enum', 'Yes'],
            ['Another input object', 'Yes'],
            ['Output object / Interface / Union', 'No'],
            ['Field with arguments', 'No'],
          ],
        },
      ],
      note: 'Input objects represent pure serializable JSON data.',
    },
    accessibleDescription:
      'Table showing scalars, enums, and input objects are allowed inside input types while output objects, interfaces, unions, and field arguments are disallowed.',
    hints: [
      'Input values come directly from JSON variables or literals, not resolver functions.',
      'Only scalars, enums, and other `input` types (plus lists/non-null) are valid in inputs.',
      'Standard GraphQL does not allow unions or field arguments on `input` fields.',
    ],
  },
  {
    id: 'gql-p42',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'calls',
    scenarioTitle: 'Counting Non-Trivial Resolver Invocations',
    scenario:
      'An operations dashboard runs `query { users { orders { lineItems { sku } } } }`. The database returns 3 users: Alice has 2 orders, Ben has 0 orders, and Cara has 3 orders.',
    prompt: 'Counting ONLY the three explicit resolvers `Query.users`, `User.orders`, and `Order.lineItems`, how many total resolver calls execute?',
    codeSnippet: `query {\n  users {\n    orders {\n      lineItems { sku }\n    }\n  }\n}`,
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Orders per User Returned by Query.users',
      xLabel: 'User',
      yLabel: 'Orders Count',
      points: [
        { label: 'Alice', value: 2 },
        { label: 'Ben', value: 0 },
        { label: 'Cara', value: 3 },
      ],
    },
    accessibleDescription:
      'Bar chart showing Alice has 2 orders, Ben has 0 orders, and Cara has 3 orders.',
    hints: [
      '`Query.users` runs once and yields 3 users.',
      '`User.orders` runs once for each user (even Ben, who returns an empty array).',
      '`Order.lineItems` runs once per returned order (`2 + 0 + 3`). Sum all three resolver counts.',
    ],
  },
  {
    id: 'gql-p43',
    skillSlug: 'graphql',
    conceptSlug: 'nested-fields',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'situational_judgment',
    scenarioTitle: 'Stale Normalized Cache After Partial Query',
    scenario:
      'After updating a user\'s avatar on their Settings page using `mutation { updateProfile { avatarUrl } }`, the Header component still shows the old avatar even though both components use Apollo Client\'s normalized cache.',
    prompt: 'Why did the normalized cache fail to update the Header automatically, and how do you fix it?',
    options: [
      'The mutation selection set omitted `id`, so the cache could not match the returned object to the existing `User:<id>` record — select `id` alongside `avatarUrl`',
      'Normalized caches only work on `query` operations and never read `mutation` results',
      'GraphQL forbids returning `id` from any mutation payload',
      'Switch the Header query to an inline fragment to force cache merging',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Cache Key Matching Requirement',
      nodes: [
        { id: 'hdr', label: 'Header Cache: User:u-7', role: 'premise' },
        { id: 'mut', label: 'Mutation Payload: { avatarUrl }', role: 'factor' },
        { id: 'fix', label: 'Needs __typename + id', role: 'outcome' },
      ],
      edges: [
        { from: 'mut', to: 'hdr', label: 'cannot match key', kind: 'contradicts' },
        { from: 'fix', to: 'hdr', label: 'merges update', kind: 'supports' },
      ],
    },
    accessibleDescription:
      'Diagram showing a mutation payload missing id cannot merge into the existing User:u-7 cache entry.',
    hints: [
      'Normalized GraphQL caches store objects by a key such as `__typename + ":" + id`.',
      'Without `id` in the mutation\'s selection set, the client has no way to link the updated `avatarUrl` to the cached user.',
      'Adding `id` to the mutation selection set enables automatic cache merging.',
    ],
  },
  {
    id: 'gql-p44',
    skillSlug: 'graphql',
    conceptSlug: 'variables',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'scenario_mcq',
    scenarioTitle: 'PATCH Semantics: Omitted vs Explicit Null',
    scenario:
      'A profile update mutation accepts `input UpdateProfileInput { displayName: String, bio: String }`. A user clears their bio by sending `{ "input": { "bio": null } }` while leaving `displayName` untouched.',
    prompt: 'How should the resolver distinguish "keep `displayName` unchanged" from "clear `bio`"?',
    options: [
      'Check `Object.prototype.hasOwnProperty.call(input, "displayName")` (undefined = omitted, null = explicitly clear)',
      'Treat both `undefined` and `null` as "clear the database column"',
      'Reject any `null` value in JSON variables with HTTP 500',
      'Replace `String` with `Boolean` so omitted fields default to false',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Incoming input Object Keys',
          columns: ['Field', 'JS Presence', 'Intended Action'],
          rows: [
            ['displayName', 'absent (undefined)', 'Preserve existing value'],
            ['bio', 'present with null', 'Clear column to NULL'],
          ],
        },
      ],
      note: 'Falsy checks (`if (input.bio)`) conflate null, empty string, and omitted.',
    },
    accessibleDescription:
      'Table comparing an absent displayName key (preserve) against bio explicitly set to null (clear).',
    hints: [
      'A naive `if (input.displayName)` check treats `""`, `null`, and omitted identically.',
      'In JavaScript/TypeScript resolvers, omitted keys are absent (`undefined`) while explicit JSON `null` is present with value `null`.',
      'Check property presence or `!== undefined` before issuing updates.',
    ],
  },
  {
    id: 'gql-p45',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'numerical',
    numericUnit: 'queries',
    scenarioTitle: 'DataLoader Batching Query Count',
    scenario:
      'A newsroom API switches `Article.author` and `Article.tags` to per-request DataLoaders. A query loads 20 articles (1 SQL query), which reference 6 distinct authors and various tags. Both loaders batch all keys requested in the same tick into a single `WHERE ... IN (...)` SQL query each.',
    prompt: 'How many total SQL queries execute for this GraphQL request with DataLoader enabled?',
    codeSnippet: `query {\n  articles(limit: 20) {\n    headline\n    author { name }\n    tags { label }\n  }\n}`,
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Batched Queries With Per-Request DataLoaders',
      xLabel: 'Execution Stage',
      yLabel: 'SQL Queries',
      points: [
        { label: 'Query.articles', value: 1 },
        { label: 'userLoader.loadMany', value: 1, highlight: true },
        { label: 'tagLoader.loadMany', value: 1, highlight: true },
      ],
    },
    accessibleDescription:
      'Bar chart showing 1 query for articles, 1 batched query for userLoader, and 1 batched query for tagLoader.',
    hints: [
      'Count the initial query that loads the 20 articles.',
      'With DataLoader, all 20 author lookups collapse into 1 batched `IN (...)` query (even with 6 distinct IDs).',
      'All 20 tag lookups likewise collapse into 1 batched `IN (...)` query.',
    ],
  },
  {
    id: 'gql-p46',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'ordering',
    scenarioTitle: 'DataLoader Batching Execution Lifecycle',
    scenario:
      'An engineer traces how a per-request `authorLoader` batches 5 concurrent `authorLoader.load(authorId)` calls triggered by `Book.author` resolvers during a single event loop tick.',
    prompt: 'Order the steps inside DataLoader\'s batching lifecycle.',
    orderingItems: [
      'Run the batch function once with deduplicated keys (e.g., `SELECT * FROM authors WHERE id IN (...)`)',
      'Map returned rows back to the exact order of input keys before resolving each promise',
      'Instantiate a fresh `authorLoader` inside the HTTP request `context` factory',
      'Collect all `authorLoader.load(id)` calls made during the same event loop tick',
    ],
    visualizationType: 'ordering',
    visualizationData: {
      label: 'DataLoader Tick Lifecycle',
      items: [
        'Execute single batched SQL query',
        'Reorder results to match input keys',
        'Create loader per request context',
        'Collect load(id) calls in tick',
      ],
      constraints: [
        'Loaders must be created per request before resolvers invoke `.load()`.',
        'DataLoader waits to collect keys across the current tick before firing the batch function.',
        'The batch function must return values aligned 1-to-1 with the input key array.',
      ],
    },
    accessibleDescription:
      'Ordering diagram tracking the four phases of DataLoader: context instantiation, key collection, batched query, and ordered promise resolution.',
    hints: [
      'Begin with creating the loader instance for the incoming request.',
      'Next, resolvers enqueue keys during the same tick.',
      'After the single SQL query completes, results are aligned back to the caller keys.',
    ],
  },
  {
    id: 'gql-p47',
    skillSlug: 'graphql',
    conceptSlug: 'resolvers',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'situational_judgment',
    scenarioTitle: 'Cross-Tenant DataLoader Cache Leak',
    scenario:
      'To "save memory," a developer declares `const invoiceLoader = new DataLoader(batchInvoices)` at module top level instead of inside `context`. Weeks later, Customer B briefly sees a cached invoice belonging to Customer A — and stale edits persist for hours.',
    prompt: 'What is the root cause and proper fix?',
    options: [
      'DataLoader caches in memory for its lifetime; instantiate fresh loaders per request inside `context` and enforce tenant authorization in the batch/data layer',
      'Disable GraphQL variables so invoices never share cache keys',
      'Rename the loader variable to `_invoiceLoader` to scope it privately',
      'Increase the Node.js heap limit so the global cache grows safely',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Global Singleton vs Per-Request Scope',
      nodes: [
        { id: 'glob', label: 'Module-Level Loader Cache', role: 'premise' },
        { id: 'a', label: 'Request A (Tenant 1)', role: 'factor' },
        { id: 'b', label: 'Request B (Tenant 2)', role: 'outcome' },
      ],
      edges: [
        { from: 'a', to: 'glob', label: 'writes Tenant 1 invoice' },
        { from: 'glob', to: 'b', label: 'leaks cached row', kind: 'contradicts' },
      ],
    },
    accessibleDescription:
      'Diagram showing Request A populating a module-level DataLoader cache that leaks Tenant 1 data into Request B.',
    hints: [
      'DataLoader memoizes every loaded key by default with no automatic TTL.',
      'Sharing a single DataLoader across HTTP requests leaks both stale data and unauthorized tenant records.',
      'Per-request instantiation inside `context` isolates caching safely to one request.',
    ],
  },
  {
    id: 'gql-p48',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'code_output',
    scenarioTitle: 'Non-Null Error Bubbling Trace',
    scenario:
      'In the schema below, `Order.invoiceUrl` is `String!`, `Query.order` is `Order!` (non-null), and `Query.profile` is nullable `Profile`. The `Order.invoiceUrl` resolver throws an error while `profile.name` succeeds as `"Nila"`.',
    prompt: 'What is the resulting `data` object returned by GraphQL?',
    codeSnippet: `type Query {\n  order(id: ID!): Order!\n  profile: Profile\n}\ntype Order {\n  id: ID!\n  invoiceUrl: String!\n}\ntype Profile {\n  name: String!\n}`,
    options: [
      'null (error bubbles through Order! and Query.order! all the way to data: null)',
      '{ "order": null, "profile": { "name": "Nila" } }',
      '{ "order": { "id": "o-1", "invoiceUrl": null }, "profile": { "name": "Nila" } }',
      '{ "order": { "id": "o-1" }, "profile": { "name": "Nila" } }',
    ],
    visualizationType: 'relationship',
    visualizationData: {
      title: 'Upward Non-Null Propagation',
      nodes: [
        { id: 'inv', label: 'invoiceUrl: String! (throws)', role: 'premise' },
        { id: 'ord', label: 'order: Order! (non-null)', role: 'factor' },
        { id: 'root', label: 'data (root becomes null)', role: 'outcome' },
      ],
      edges: [
        { from: 'inv', to: 'ord', label: 'cannot be null → bubble' },
        { from: 'ord', to: 'root', label: 'cannot be null → bubble' },
      ],
    },
    accessibleDescription:
      'Diagram tracing an error thrown on non-null invoiceUrl bubbling through non-null order all the way to root data becoming null.',
    hints: [
      'A non-null field cannot hold `null`, so GraphQL nulls out its parent field instead.',
      'Check if `Query.order` is nullable or non-null.',
      'When a non-null root field fails, the entire `data` object collapses to `null` — wiping out sibling `profile` too.',
    ],
  },
  {
    id: 'gql-p49',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'multi_select',
    scenarioTitle: 'Stopping Error Bubbling Deliberately',
    scenario:
      'A storefront schema currently has `type Query { cart: Cart!, banner: Banner! }` and `type Cart { total: Int!, promoMessage: String! }`. When the promo microservice fails, the entire page (`cart` AND `banner`) wipes out to `data: null`.',
    prompt: 'Select ALL accurate statements about null bubbling in this schema.',
    codeSnippet: `type Query {\n  cart: Cart!\n  banner: Banner!\n}\ntype Cart {\n  total: Int!\n  promoMessage: String!\n}`,
    options: [
      'Changing `promoMessage: String!` to nullable `promoMessage: String` isolates promo outages so `cart.total` and `banner` still return',
      'Leaving `promoMessage: String!` non-null while changing `cart: Cart!` to `cart: Cart` would drop `cart.total` to `cart: null` but still preserve `banner`',
      'GraphQL never bubbles errors past list brackets regardless of `!` markers',
      'Excessive non-null (`!`) annotations on flaky external fields reduce GraphQL\'s partial-data resilience',
    ],
    visualizationType: 'database-table',
    visualizationData: {
      tables: [
        {
          name: 'Error Containment Blast Radius',
          columns: ['Field Made Nullable', 'Blast Radius on promoMessage Failure'],
          rows: [
            ['None (all !)', 'Entire data becomes null'],
            ['cart: Cart', 'cart becomes null; banner survives'],
            ['promoMessage: String', 'Only promoMessage becomes null; total & banner survive'],
          ],
        },
      ],
      note: 'Choose nullability carefully around unreliable downstream services.',
    },
    accessibleDescription:
      'Table comparing blast radius when none, cart, or promoMessage is nullable during a promo service failure.',
    hints: [
      'Error bubbling stops at the nearest nullable ancestor.',
      'Making `promoMessage` itself nullable minimizes the blast radius.',
      'Non-null markers inside lists (`[Item!]!`) CAN still bubble errors if an item fails.',
    ],
  },
  {
    id: 'gql-p50',
    skillSlug: 'graphql',
    conceptSlug: 'error-handling',
    difficulty: 'hard',
    isInitial: false,
    reviewStatus: 'reviewed',
    questionType: 'situational_judgment',
    scenarioTitle: 'Degrading Gracefully on Checkout Timeout',
    scenario:
      'On a GraphQL checkout screen, `orderSummary` comes from a fast primary DB, while `loyaltyPoints` comes from a third-party vendor that occasionally times out. Right now the whole checkout page shows a blank crash screen whenever the loyalty vendor hiccups.',
    prompt: 'Which combined schema + client handling strategy keeps checkout reliable?',
    options: [
      'Make `loyaltyPoints` nullable, log the `errors[]` entry with an `extensions.code`, and render `orderSummary` normally with a fallback notice for points',
      'Mark `loyaltyPoints: Int!` non-null so failures abort checkout immediately and clear the cart',
      'Retry the entire checkout mutation inside `loyaltyPoints` resolver indefinitely until the vendor recovers',
      'Hide the `errors[]` array on the server and silently return `loyaltyPoints: 0` with no warning',
    ],
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Checkout Downstream Dependencies',
      horizonLabel: 'Response Time (ms)',
      items: [
        { label: 'orderSummary (primary DB)', window: '0–45 ms', priority: 'critical', startPct: 0, spanPct: 12 },
        { label: 'loyaltyPoints (3rd-party timeout)', window: '0–3000 ms', priority: 'high', startPct: 0, spanPct: 95 },
      ],
    },
    accessibleDescription:
      'Timeline contrasting fast 45 ms orderSummary database query with a slow 3000 ms third-party loyaltyPoints timeout.',
    hints: [
      'Non-critical vendor data should never wipe out the primary checkout flow.',
      'Returning `0` with no error lies to the customer about their real points balance.',
      'Combine partial data (nullable field) with explicit error observability and graceful UI fallback.',
    ],
  },
];
