import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

/**
 * Authoritative server-side answer keys for GraphQL (gql-q1..gql-q5 + gql-p01..gql-p50).
 * NEVER import or bundle this file into the frontend build.
 */
export const GRAPHQL_ALL_KEYS: Record<string, ServerQuestionAnswerKey> = {
  // ================= DIAGNOSTIC (gql-q1 .. gql-q5) =================
  'gql-q1': {
    questionId: 'gql-q1',
    questionType: 'scenario_mcq',
    correctOption: 'query { books { title price } }',
    explanation:
      'GraphQL selection sets let the client ask strictly for `title` and `price`, avoiding over-fetching the other 12 fields.',
    reasoningSteps: [
      'Identify the two fields needed on the mobile card: `title` and `price`.',
      'Reject invalid wildcard (`*`) and REST-style string `fields` argument syntax.',
      'Drop extra unused fields (`id`, `synopsis`) from the selection set.',
    ],
  },
  'gql-q2': {
    questionId: 'gql-q2',
    questionType: 'code_output',
    correctOption: '{ "data": { "student": { "name": "Maya Lin", "advisor": { "office": "B-204" } } } }',
    explanation:
      'Successful GraphQL responses wrap the result under `"data"` and mirror the exact nesting depth of the requested selection set.',
    reasoningSteps: [
      'Wrap the top-level response inside `"data"`.',
      'Place `"student"` directly under `"data"`.',
      'Keep `"office"` nested inside `"advisor"` rather than flattening it onto `"student"`.',
    ],
  },
  'gql-q3': {
    questionId: 'gql-q3',
    questionType: 'multi_select',
    correctOption: '[] and [item1, item2]',
    correctOptions: [
      'An empty list: []',
      'A list containing two valid OrderItem objects: [item1, item2]',
    ],
    explanation:
      'In `[OrderItem!]!`, the outer `!` forbids a `null` list while the inner `!` forbids `null` elements. An empty list `[]` is still a valid non-null list.',
    reasoningSteps: [
      'Outer `!` rejects returning `null` for `items`.',
      'Inner `!` rejects `[item1, null]` because elements must be non-null `OrderItem` objects.',
      'Both `[]` and `[item1, item2]` satisfy both constraints.',
    ],
  },
  'gql-q4': {
    questionId: 'gql-q4',
    questionType: 'ordering',
    correctOption: 'Declare variable → Reference in argument → Send POST body → Server validates variables',
    correctOrder: [
      'Declare the operation variable name and exact type in the query header (e.g., $userId: ID!)',
      'Pass $userId as the argument value inside the field selection (e.g., user(id: $userId))',
      'Send the JSON POST body containing both query and variables fields',
      'Validate and coerce the incoming variables against the operation definition on the server',
    ],
    explanation:
      'GraphQL variables must be declared with a type on the operation header, referenced in a field argument, transmitted in the JSON body, and then validated by the server.',
    reasoningSteps: [
      'Start by defining `$userId: ID!` in the operation header.',
      'Reference `$userId` inside `user(id: $userId)`.',
      'Transmit both `query` and `variables` in the JSON POST request.',
      'Server validates variable types before invoking resolvers.',
    ],
  },
  'gql-q5': {
    questionId: 'gql-q5',
    questionType: 'numerical',
    correctOption: '9',
    numericAnswer: 9,
    numericTolerance: 0.01,
    numericUnit: 'queries',
    explanation:
      'This is the classic N+1 problem: 1 SQL query fetches the 8 books, and `Book.author` runs 1 SQL query per book (8 more), totaling 9 queries.',
    reasoningSteps: [
      'Count `Query.books`: 1 SQL query returning 8 rows.',
      'Count `Book.author`: executed once per book = 8 SQL queries.',
      'Add `1 + 8 = 9` total SQL queries.',
    ],
  },

  // ================= EASY (15: gql-p01 – gql-p15) =================
  'gql-p01': {
    questionId: 'gql-p01',
    questionType: 'scenario_mcq',
    correctOption:
      'The client specifies only temperatureC and windKph in the selection set so unused fields are omitted',
    explanation:
      'GraphQL prevents over-fetching by letting each client request only the exact fields it renders.',
    reasoningSteps: [
      'Compare fixed REST payloads (42 fields) with client-driven selection sets (2 fields).',
      'Reject claims that GraphQL removes HTTP requests or turns responses into images.',
    ],
  },
  'gql-p02': {
    questionId: 'gql-p02',
    questionType: 'multiple_choice',
    correctOption: 'Field aliases (`eastCoast:` and `westCoast:`)',
    explanation:
      'Aliases rename a field in the JSON output so the same field can be queried multiple times with different arguments without colliding.',
    reasoningSteps: [
      'Spot the two `store(...)` calls in one query.',
      'Note the prefixes `eastCoast:` and `westCoast:` give each result a unique JSON key.',
    ],
  },
  'gql-p03': {
    questionId: 'gql-p03',
    questionType: 'code_output',
    correctOption:
      '{ "data": { "mentor": { "name": "Ada", "role": "staff" }, "mentee": { "name": "Luis", "role": "student" } } }',
    explanation:
      'Spreading a fragment (`...UserBadge`) inlines its fields directly into each parent selection without adding the fragment name as a JSON key.',
    reasoningSteps: [
      'Expand `...UserBadge` into `name` and `role` under `mentor`.',
      'Expand `...UserBadge` into `name` and `role` under `mentee`.',
      'Verify no `"UserBadge"` wrapper key appears in the JSON.',
    ],
  },
  'gql-p04': {
    questionId: 'gql-p04',
    questionType: 'scenario_mcq',
    correctOption: 'A `mutation` operation',
    explanation:
      'GraphQL reserves `mutation` operations for writes and side effects such as inserting, updating, or deleting records.',
    reasoningSteps: [
      'Adding a bookmark writes a new database row.',
      'By convention and spec, state-changing operations use `mutation`.',
    ],
  },
  'gql-p05': {
    questionId: 'gql-p05',
    questionType: 'code_output',
    correctOption: '{ "data": { "renamePlaylist": { "name": "Deep Focus" } } }',
    explanation:
      'Mutations also return a top-level `"data"` object keyed by the mutation field name, containing only the selected return fields.',
    reasoningSteps: [
      'Wrap the output inside `"data"`.',
      'Nest under `"renamePlaylist"`.',
      'Include only `"name"` because `"id"` was not requested.',
    ],
  },
  'gql-p06': {
    questionId: 'gql-p06',
    questionType: 'multiple_choice',
    correctOption: 'Int, Float, String, Boolean, ID',
    explanation:
      'The GraphQL specification defines exactly five built-in scalar types: `Int`, `Float`, `String`, `Boolean`, and `ID`.',
    reasoningSteps: [
      'Eliminate options containing non-built-in types like `Double`, `UUID`, `Date`, `DateTime`, or `Bool`.',
      'Confirm the five spec scalars: `Int`, `Float`, `String`, `Boolean`, `ID`.',
    ],
  },
  'gql-p07': {
    questionId: 'gql-p07',
    questionType: 'scenario_mcq',
    correctOption: 'mutation { setStatus(id: "t-7", status: IN_PROGRESS) { id status } }',
    explanation:
      'GraphQL enum values are written unquoted, are case-sensitive, and must match one of the declared members (`OPEN`, `IN_PROGRESS`, `CLOSED`).',
    reasoningSteps: [
      'Reject quoted `"IN_PROGRESS"` (treated as a String literal).',
      'Reject lowercase `in_progress` and undeclared `RESOLVED`.',
    ],
  },
  'gql-p08': {
    questionId: 'gql-p08',
    questionType: 'code_output',
    correctOption:
      '{ "data": { "instructor": { "name": "Dr. Rao", "courses": [ { "title": "Algorithms" }, { "title": "Databases" } ] } } }',
    explanation:
      'Each item in a list of objects keeps its selected field object structure (`{ "title": ... }`) nested inside `instructor.courses`.',
    reasoningSteps: [
      'Place `"name": "Dr. Rao"` directly on `"instructor"`.',
      'Render `"courses"` as an array of objects, each containing `"title"`.',
    ],
  },
  'gql-p09': {
    questionId: 'gql-p09',
    questionType: 'numerical',
    correctOption: '7',
    numericAnswer: 7,
    numericTolerance: 0.01,
    numericUnit: 'lessons',
    explanation:
      'Summing the nested `lessons` arrays across all three courses gives `2 + 4 + 1 = 7` Lesson objects.',
    reasoningSteps: [
      'Course 1 contains 2 Lesson objects.',
      'Course 2 contains 4 Lesson objects.',
      'Course 3 contains 1 Lesson object; total = `2 + 4 + 1 = 7`.',
    ],
  },
  'gql-p10': {
    questionId: 'gql-p10',
    questionType: 'multiple_choice',
    correctOption:
      'query GetOrder($orderId: ID!) { order(id: $orderId) { total } }  with  { "orderId": "ord-88" }',
    explanation:
      'Variable names carry `$` inside the GraphQL operation document (unquoted when passed as arguments), while the JSON `variables` map omits `$`.',
    reasoningSteps: [
      'Verify `$orderId` is declared and referenced unquoted with `$`.',
      'Verify the JSON key is `"orderId"` without the `$` prefix.',
    ],
  },
  'gql-p11': {
    questionId: 'gql-p11',
    questionType: 'scenario_mcq',
    correctOption: '10 (the declared default value)',
    explanation:
      'When a variable with a default (`$limit: Int = 10`) is omitted from the `variables` object, GraphQL supplies the default value `10`.',
    reasoningSteps: [
      'Check the operation header: `$limit: Int = 10`.',
      'Because `{}` omits `limit`, GraphQL coerces `$limit` to `10`.',
    ],
  },
  'gql-p12': {
    questionId: 'gql-p12',
    questionType: 'multiple_choice',
    correctOption: 'parent (1st parameter)',
    explanation:
      'GraphQL invokes field resolvers with `(parent, args, context, info)`, where `parent` holds the object resolved by the enclosing field.',
    reasoningSteps: [
      '1st arg `parent`: the `User` object returned by `Query.user`.',
      '2nd arg `args`: field arguments; 3rd `context`: request state; 4th `info`: query AST metadata.',
    ],
  },
  'gql-p13': {
    questionId: 'gql-p13',
    questionType: 'scenario_mcq',
    correctOption: 'In the per-request `context` object',
    explanation:
      'The `context` object is created fresh for every incoming request and passed as the third argument to every resolver, making it ideal for authenticated user state.',
    reasoningSteps: [
      'Reject global variables because concurrent requests would leak users across sessions.',
      'Pass `currentUser` via per-request `context` so any resolver can read it safely.',
    ],
  },
  'gql-p14': {
    questionId: 'gql-p14',
    questionType: 'scenario_mcq',
    correctOption:
      'GraphQL servers typically return HTTP 200 OK with a JSON body containing an `errors` array',
    explanation:
      'Because GraphQL reports query and resolver errors in the JSON body (`errors[]`) while often responding with HTTP 200 OK, clients must check `json.errors` rather than relying solely on `res.ok`.',
    reasoningSteps: [
      'HTTP 200 OK causes `res.ok` to evaluate to `true`.',
      'Always parse the JSON response and inspect `errors` for GraphQL failures.',
    ],
  },
  'gql-p15': {
    questionId: 'gql-p15',
    questionType: 'multi_select',
    correctOption: 'message, locations, path, extensions',
    correctOptions: ['message', 'locations', 'path', 'extensions'],
    explanation:
      'The GraphQL specification defines `message`, `locations`, `path`, and `extensions` on error entries; database-specific fields like `sqlState` are not top-level spec keys.',
    reasoningSteps: [
      '`message` describes the error; `locations` points to query line/column.',
      '`path` locates the failing response field; `extensions` holds custom metadata.',
      'Exclude non-standard top-level key `sqlState`.',
    ],
  },

  // ================= MEDIUM (20: gql-p16 – gql-p35) =================
  'gql-p16': {
    questionId: 'gql-p16',
    questionType: 'multi_select',
    correctOption: '__typename, ... on Track, and ... on Artist',
    correctOptions: [
      '__typename',
      '... on Track { title durationSec }',
      '... on Artist { stageName }',
    ],
    explanation:
      'Unions expose no common fields beyond `__typename`; concrete fields must be requested inside inline fragments (`... on Track`, `... on Artist`).',
    reasoningSteps: [
      'Request `__typename` to identify each returned union member.',
      'Use inline fragments for `Track` and `Artist` fields.',
      'Selecting `title` directly on a union fails schema validation.',
    ],
  },
  'gql-p17': {
    questionId: 'gql-p17',
    questionType: 'situational_judgment',
    correctOption:
      'Combine all three root fields into one named query using aliases for the two `summaryStats` calls',
    explanation:
      'GraphQL executes multiple root fields in a single HTTP round trip; aliasing the two `summaryStats` calls prevents key collision.',
    reasoningSteps: [
      'Merge the three separate POST requests into one named query.',
      'Alias `summaryStats(range: "7d")` and `summaryStats(range: "30d")` to avoid collisions.',
    ],
  },
  'gql-p18': {
    questionId: 'gql-p18',
    questionType: 'code_output',
    correctOption: '{ "username": "kavi" }',
    explanation:
      '`bio @include(if: false)` and `email @skip(if: true)` are both excluded completely from the response, leaving only `username`.',
    reasoningSteps: [
      '`username` has no directive, so it is always returned.',
      '`@include(if: false)` omits `bio` (no `null` key).',
      '`@skip(if: true)` omits `email`.',
    ],
  },
  'gql-p19': {
    questionId: 'gql-p19',
    questionType: 'scenario_mcq',
    correctOption:
      'Define `input AddressInput { ... }` using the `input` keyword and reference `shipping: AddressInput!`',
    explanation:
      'GraphQL strictly separates output object types (`type`) from argument object types (`input`).',
    reasoningSteps: [
      'Output `type` definitions cannot be passed as field arguments.',
      'Create `input AddressInput` for structured mutation input arguments.',
    ],
  },
  'gql-p20': {
    questionId: 'gql-p20',
    questionType: 'multi_select',
    correctOption: 'member, userErrors, and clientMutationId',
    correctOptions: [
      'member: TeamMember (nullable when validation fails)',
      'userErrors: [UserError!]! (structured field + message errors)',
      'clientMutationId: String (optional correlation token if used)',
    ],
    explanation:
      'Returning the updated `member` and structured `userErrors` lets the UI update its cache and render field errors cleanly, while sensitive fields like `passwordHash` must never be exposed.',
    reasoningSteps: [
      'Include nullable `member` for immediate cache updates on success.',
      'Include `userErrors` for structured form validation messages.',
      'Never return sensitive internal credentials like `passwordHash`.',
    ],
  },
  'gql-p21': {
    questionId: 'gql-p21',
    questionType: 'ordering',
    correctOption: 'Send POST → Validate document/input → Run resolver & selection → Update cache',
    correctOrder: [
      'Client sends POST /graphql with mutation operation and input variables',
      'Server validates the mutation document and `CreateCardInput` variable types',
      'Server runs `Mutation.createCard` resolver to persist the row and resolves the requested selection set',
      'Client updates normalized cache / UI state with the returned card ID and count',
    ],
    explanation:
      'A GraphQL mutation travels from client POST to server validation, database persistence & response selection, and finally client cache/UI update.',
    reasoningSteps: [
      'First the client sends the mutation HTTP request.',
      'Next the server validates syntax and input variable types.',
      'Then the resolver mutates data and resolves requested fields.',
      'Finally the client updates its cache with the returned ID and count.',
    ],
  },
  'gql-p22': {
    questionId: 'gql-p22',
    questionType: 'multiple_choice',
    correctOption: '[String!]',
    explanation:
      '`[String!]` allows the list itself to be `null` or empty `[]`, while forbidding `null` elements inside the list.',
    reasoningSteps: [
      'No outer `!` allows `null` when no flag record exists.',
      'Inner `!` after `String` forbids `["darkMode", null]`.',
    ],
  },
  'gql-p23': {
    questionId: 'gql-p23',
    questionType: 'code_output',
    correctOption: 'null',
    explanation:
      'In `[String]!`, only the outer list is non-null. Arrays containing `null` elements are valid, whereas returning `null` for the whole field fails.',
    reasoningSteps: [
      'Outer `!` forbids returning `null` for `nicknames`.',
      'Because `String` inside the brackets has no `!`, `["Ace", null]` and `[null, null]` are allowed.',
    ],
  },
  'gql-p24': {
    questionId: 'gql-p24',
    questionType: 'scenario_mcq',
    correctOption: 'An `interface Notification` implemented by all three alert types',
    explanation:
      'Use an `interface` when multiple concrete object types share required common fields (`id`, `createdAt`, `isRead`) that clients want to query directly without inline fragments.',
    reasoningSteps: [
      'Unions do not expose shared fields directly on the abstract type.',
      'An `interface` guarantees common fields on every implementing type.',
    ],
  },
  'gql-p25': {
    questionId: 'gql-p25',
    questionType: 'multi_select',
    correctOption: 'Declare id: ID!, declare createdAt: String!, and resolve concrete type',
    correctOptions: [
      'Declare `id: ID!` with a matching or covariant (stricter) type',
      'Declare `createdAt: String!`',
      'Implement a `resolveType` (or return `__typename`) on each abstract type resolver',
    ],
    explanation:
      'An object implementing multiple interfaces must satisfy every required field across them and provide runtime concrete type resolution; extra fields like `durationSec` are allowed.',
    reasoningSteps: [
      'Include `id: ID!` from `Node` and `createdAt: String!` from `Timestamped`.',
      'Provide `resolveType` (or `__typename`) so execution picks the right concrete type.',
      'Reject the false rule claiming extra fields are forbidden.',
    ],
  },
  'gql-p26': {
    questionId: 'gql-p26',
    questionType: 'numerical',
    correctOption: '11',
    numericAnswer: 11,
    numericTolerance: 0.01,
    numericUnit: 'values',
    explanation:
      'The payload contains 3 scalars on `order`, 2 scalars on `customer`, and `3 × 2 = 6` scalars across the 3 `items`, totaling `11` leaf scalar values.',
    reasoningSteps: [
      '`order`: `id`, `status`, `total` = 3.',
      '`customer`: `name`, `email` = 2.',
      '`items` (3 rows × `sku`, `qty`) = 6. Total = `3 + 2 + 6 = 11`.',
    ],
  },
  'gql-p27': {
    questionId: 'gql-p27',
    questionType: 'scenario_mcq',
    correctOption:
      'Enforce static query depth limiting and/or query complexity scoring during validation',
    explanation:
      'Static depth limits and complexity analysis inspect the query AST before execution and reject maliciously deep cyclic queries immediately.',
    reasoningSteps: [
      'Graph relationships naturally form cycles like `Author ↔ Book`.',
      'Validate depth or complexity before running any resolver.',
    ],
  },
  'gql-p28': {
    questionId: 'gql-p28',
    questionType: 'ordering',
    correctOption: 'Query.organization → Organization.owner → User.profile → Profile.avatarUrl',
    correctOrder: [
      'Query.organization (receives slug: "acme" in args)',
      'Organization.owner (receives organization object as parent)',
      'User.profile (receives owner object as parent)',
      'Profile.avatarUrl (receives profile object as parent)',
    ],
    explanation:
      'GraphQL executes resolvers top-down so each parent resolver supplies the object passed as `parent` to its child field resolvers.',
    reasoningSteps: [
      'Start at root `Query.organization`.',
      'Chain through `Organization.owner` and `User.profile`.',
      'End at leaf scalar `Profile.avatarUrl`.',
    ],
  },
  'gql-p29': {
    questionId: 'gql-p29',
    questionType: 'scenario_mcq',
    correctOption:
      'Static validation forbids passing a nullable variable (`ID`) into a non-null argument (`ID!`) without a default value',
    explanation:
      'GraphQL checks variable usage statically against the schema before inspecting runtime values; a nullable `$id: ID` is incompatible with non-null `id: ID!`.',
    reasoningSteps: [
      'Compare `$id: ID` (allows null) against `id: ID!` (rejects null).',
      'Fix by writing `$id: ID!` or supplying a non-null default.',
    ],
  },
  'gql-p30': {
    questionId: 'gql-p30',
    questionType: 'multi_select',
    correctOption: 'Prevents injection, enables static query caching, and enforces schema type validation',
    correctOptions: [
      'Prevents GraphQL query injection when user input contains quotes or braces',
      'Lets the server parse and cache a single static query document across different inputs',
      'Enables strict schema type validation on the incoming JSON values',
    ],
    explanation:
      'Variables isolate untrusted values from query syntax, keep query documents static for caching/persisted queries, and let GraphQL enforce strict input types.',
    reasoningSteps: [
      'Separate data from query syntax to stop injection.',
      'Keep the document text identical for parse caching.',
      'Reject the false claim that variables bypass database access.',
    ],
  },
  'gql-p31': {
    questionId: 'gql-p31',
    questionType: 'code_output',
    correctOption: '{ limit: 25, status: "OPEN" }',
    explanation:
      'Default values apply independently: explicit `"limit": 25` overrides `10`, while omitted `$status` falls back to `OPEN`.',
    reasoningSteps: [
      '`$limit` is provided as `25`, overriding default `10`.',
      '`$status` is omitted, falling back to default `OPEN`.',
    ],
  },
  'gql-p32': {
    questionId: 'gql-p32',
    questionType: 'numerical',
    correctOption: '25',
    numericAnswer: 25,
    numericTolerance: 0.01,
    numericUnit: 'queries',
    explanation:
      'With no batching, `Query.feed` executes 1 query, `Post.author` executes 12 queries, and `Post.comments` executes 12 queries (`1 + 12 + 12 = 25`).',
    reasoningSteps: [
      '1 query for the 12 posts.',
      '12 queries for `Post.author` + 12 queries for `Post.comments`.',
      'Total = `1 + 12 + 12 = 25` SQL queries.',
    ],
  },
  'gql-p33': {
    questionId: 'gql-p33',
    questionType: 'scenario_mcq',
    correctOption:
      'Move the shipping calculation into a dedicated `Cart.shippingEstimate` field resolver so it runs only when selected',
    explanation:
      'Field resolvers execute lazily only when a client explicitly requests that field, eliminating wasted work for the 95% of queries that omit it.',
    reasoningSteps: [
      'Identify that `Query.cart` eagerly computes a rarely used field.',
      'Relocate the expensive computation to `Cart.shippingEstimate`.',
    ],
  },
  'gql-p34': {
    questionId: 'gql-p34',
    questionType: 'code_output',
    correctOption: '{ "viewer": { "name": "Sam", "recommendations": null } } (plus an errors[] entry)',
    explanation:
      'Because `recommendations` is nullable, its failure sets only `recommendations` to `null`, appends an error entry to `errors[]`, and preserves `viewer.name`.',
    reasoningSteps: [
      'Error occurs on nullable `recommendations: [Book!]`.',
      'Error stops bubbling immediately at `recommendations`.',
      'Sibling `name: "Sam"` remains intact inside `data.viewer`.',
    ],
  },
  'gql-p35': {
    questionId: 'gql-p35',
    questionType: 'scenario_mcq',
    correctOption:
      'Include a stable code inside `error.extensions.code` (e.g., `"UNAUTHENTICATED"`) and branch on that code',
    explanation:
      'Human-readable `error.message` text evolves over time, whereas `extensions.code` provides a stable machine-readable contract for client logic.',
    reasoningSteps: [
      'Avoid brittle substring matching on `error.message`.',
      'Store structured error codes inside `extensions.code`.',
    ],
  },

  // ================= HARD (15: gql-p36 – gql-p50) =================
  'gql-p36': {
    questionId: 'gql-p36',
    questionType: 'situational_judgment',
    correctOption:
      'Return a union (or interface for shared title/id) and query `__typename` plus named fragments for each concrete type',
    explanation:
      'Modeling heterogeneous hits with a union/interface plus `__typename` and named fragments eliminates sparse god objects and preserves strict client typing.',
    reasoningSteps: [
      'Replace the 24-nullable-field bag with explicit concrete types.',
      'Query `__typename` alongside named fragments for `Document`, `Employee`, and `Ticket`.',
    ],
  },
  'gql-p37': {
    questionId: 'gql-p37',
    questionType: 'numerical',
    correctOption: '48',
    numericAnswer: 48,
    numericTolerance: 0.01,
    numericUnit: 'points',
    explanation:
      'Each task costs `id (1) + done (1) = 2`, times `limit: 5` = `10`. Each project costs `id (1) + title (1) + 10 = 12`, times `limit: 4` = `48` points.',
    reasoningSteps: [
      'Per task: `1 + 1 = 2` points.',
      '`tasks(limit: 5)`: `5 × 2 = 10` points.',
      'Per project: `1 + 1 + 10 = 12` points.',
      '`projects(limit: 4)`: `4 × 12 = 48` points.',
    ],
  },
  'gql-p38': {
    questionId: 'gql-p38',
    questionType: 'situational_judgment',
    correctOption:
      'Accept a client-generated `idempotencyKey: ID!` inside the input and return a typed payload or union covering success and card decline',
    explanation:
      'An `idempotencyKey` prevents duplicate charges across network retries, while a typed payload or union lets clients handle declines cleanly without opaque exceptions.',
    reasoningSteps: [
      'Deduplicate retried requests server-side via `idempotencyKey`.',
      'Model expected domain outcomes (success vs declined card) in the return type.',
    ],
  },
  'gql-p39': {
    questionId: 'gql-p39',
    questionType: 'ordering',
    correctOption: 'Complete withdraw + ok → Start accountBalance → Resolve balance → Return combined data',
    correctOrder: [
      'Complete `Mutation.withdraw` resolver and its nested `ok` field completely',
      'Start `Mutation.accountBalance` resolver after the first mutation field finishes',
      'Resolve nested `balance` on the updated account state',
      'Return combined JSON containing `debit` and `summary` in `data`',
    ],
    explanation:
      'Per the GraphQL specification, top-level fields in a `mutation` execute serially in document order so `accountBalance` observes the completed `withdraw`.',
    reasoningSteps: [
      'First complete `withdraw` including its nested `ok` selection.',
      'Only then begin `accountBalance`.',
      'Resolve `balance` and return both aliased fields together.',
    ],
  },
  'gql-p40': {
    questionId: 'gql-p40',
    questionType: 'multi_select',
    correctOption: 'Removing legacyCode, adding required region: String!, and narrowing limit: Int to Int!',
    correctOptions: [
      'Removing an existing field `legacyCode` from `type Product`',
      'Adding a new REQUIRED argument `region: String!` to an existing field `pricing`',
      'Narrowing an argument type from `limit: Int` to `limit: Int!`',
    ],
    explanation:
      'Removing queried output fields, adding required arguments, or making input arguments non-null all invalidate existing client queries. Making an output field stricter (`String` → `String!`) or adding optional fields does not break existing queries.',
    reasoningSteps: [
      'Removing `legacyCode` breaks any client selecting it.',
      'Adding required `region: String!` breaks callers omitting it.',
      'Changing arg `limit: Int` → `Int!` breaks callers passing `null`.',
      'Output non-null tightening and new optional fields are backward-compatible.',
    ],
  },
  'gql-p41': {
    questionId: 'gql-p41',
    questionType: 'scenario_mcq',
    correctOption:
      'Input object fields cannot take arguments and may only use scalar, enum, or other input object types (no unions, interfaces, or output objects)',
    explanation:
      'GraphQL `input` types model pure serializable arguments from JSON/literals and therefore disallow field arguments, output objects, interfaces, and unions.',
    reasoningSteps: [
      'Inputs receive data rather than running resolver functions.',
      'Only scalars, enums, lists, non-null wrappers, and other `input` types are permitted.',
    ],
  },
  'gql-p42': {
    questionId: 'gql-p42',
    questionType: 'numerical',
    correctOption: '9',
    numericAnswer: 9,
    numericTolerance: 0.01,
    numericUnit: 'calls',
    explanation:
      '`Query.users` runs 1 time (returning 3 users), `User.orders` runs 3 times (once per user, including Ben), and `Order.lineItems` runs 5 times (`2 + 0 + 3`), totaling `9` calls.',
    reasoningSteps: [
      '`Query.users`: 1 call.',
      '`User.orders`: 3 calls (Alice, Ben, Cara).',
      '`Order.lineItems`: `2 + 0 + 3 = 5` calls.',
      'Total = `1 + 3 + 5 = 9`.',
    ],
  },
  'gql-p43': {
    questionId: 'gql-p43',
    questionType: 'situational_judgment',
    correctOption:
      'The mutation selection set omitted `id`, so the cache could not match the returned object to the existing `User:<id>` record — select `id` alongside `avatarUrl`',
    explanation:
      'Normalized caches identify records by keys like `__typename + id`; omitting `id` prevents the client from updating the existing `User` entity in cache.',
    reasoningSteps: [
      'Normalized caches rely on `id` (plus `__typename`) to locate cached entities.',
      'Selecting `id` alongside `avatarUrl` automatically updates the Header.',
    ],
  },
  'gql-p44': {
    questionId: 'gql-p44',
    questionType: 'scenario_mcq',
    correctOption:
      'Check `Object.prototype.hasOwnProperty.call(input, "displayName")` (undefined = omitted, null = explicitly clear)',
    explanation:
      'Distinguishing absent properties (`undefined`) from explicit JSON `null` enables true PATCH semantics without accidentally clearing untouched columns.',
    reasoningSteps: [
      'Omitted keys are absent (`undefined`) and mean "keep current DB value".',
      'Keys explicitly set to `null` mean "clear the column to NULL".',
    ],
  },
  'gql-p45': {
    questionId: 'gql-p45',
    questionType: 'numerical',
    correctOption: '3',
    numericAnswer: 3,
    numericTolerance: 0.01,
    numericUnit: 'queries',
    explanation:
      'With DataLoader batching in place: 1 SQL query fetches the 20 articles, 1 batched query fetches all 6 authors, and 1 batched query fetches all article tags (`1 + 1 + 1 = 3`).',
    reasoningSteps: [
      '1 SQL query for `Query.articles`.',
      '1 batched SQL query for `userLoader`.',
      '1 batched SQL query for `tagLoader`. Total = `3`.',
    ],
  },
  'gql-p46': {
    questionId: 'gql-p46',
    questionType: 'ordering',
    correctOption: 'Instantiate per request → Collect load() calls → Run single batch SQL → Reorder results',
    correctOrder: [
      'Instantiate a fresh `authorLoader` inside the HTTP request `context` factory',
      'Collect all `authorLoader.load(id)` calls made during the same event loop tick',
      'Run the batch function once with deduplicated keys (e.g., `SELECT * FROM authors WHERE id IN (...)`)',
      'Map returned rows back to the exact order of input keys before resolving each promise',
    ],
    explanation:
      'DataLoader isolates caches per request, batches `.load()` calls across one tick into a single query, and realigns returned rows to the exact input key order.',
    reasoningSteps: [
      'Create a fresh loader inside request `context`.',
      'Accumulate keys across the current tick.',
      'Execute one deduplicated SQL query.',
      'Return values aligned 1-to-1 with the input key array.',
    ],
  },
  'gql-p47': {
    questionId: 'gql-p47',
    questionType: 'situational_judgment',
    correctOption:
      'DataLoader caches in memory for its lifetime; instantiate fresh loaders per request inside `context` and enforce tenant authorization in the batch/data layer',
    explanation:
      'A module-level DataLoader caches indefinitely across requests, causing stale reads and dangerous cross-tenant data leaks. Always create loaders per request.',
    reasoningSteps: [
      'Recognize DataLoader memoizes keys indefinitely without per-request scoping.',
      'Move instantiation into `context` and enforce tenant scoping in data access.',
    ],
  },
  'gql-p48': {
    questionId: 'gql-p48',
    questionType: 'code_output',
    correctOption: 'null (error bubbles through Order! and Query.order! all the way to data: null)',
    explanation:
      'Because `invoiceUrl: String!` and `order: Order!` are both non-null, the thrown error bubbles straight up to root `data: null`, discarding even sibling `profile`.',
    reasoningSteps: [
      '`invoiceUrl: String!` throws and cannot become `null`.',
      'Bubbles into `order: Order!`, which also cannot become `null`.',
      'Bubbles to root, turning the entire `data` field into `null`.',
    ],
  },
  'gql-p49': {
    questionId: 'gql-p49',
    questionType: 'multi_select',
    correctOption: 'Nullability of promoMessage, cart, and resilience trade-off',
    correctOptions: [
      'Changing `promoMessage: String!` to nullable `promoMessage: String` isolates promo outages so `cart.total` and `banner` still return',
      'Leaving `promoMessage: String!` non-null while changing `cart: Cart!` to `cart: Cart` would drop `cart.total` to `cart: null` but still preserve `banner`',
      'Excessive non-null (`!`) annotations on flaky external fields reduce GraphQL\'s partial-data resilience',
    ],
    explanation:
      'GraphQL bubbles errors up to the nearest nullable ancestor (including out of non-null lists). Deliberate nullability keeps failures localized.',
    reasoningSteps: [
      'Nullable `promoMessage` contains the error to that single field.',
      'Nullable `cart` contains the error to `cart` while keeping `banner`.',
      'Reject the false claim that errors never bubble past list brackets.',
    ],
  },
  'gql-p50': {
    questionId: 'gql-p50',
    questionType: 'situational_judgment',
    correctOption:
      'Make `loyaltyPoints` nullable, log the `errors[]` entry with an `extensions.code`, and render `orderSummary` normally with a fallback notice for points',
    explanation:
      'Isolating flaky third-party data with a nullable field preserves critical checkout flows while keeping real failure visibility in `errors[]`.',
    reasoningSteps: [
      'Make non-critical `loyaltyPoints` nullable to contain timeouts.',
      'Preserve `errors[]` observability with `extensions.code` instead of faking `0` points.',
      'Render `orderSummary` normally with a clear points fallback UI.',
    ],
  },
};
