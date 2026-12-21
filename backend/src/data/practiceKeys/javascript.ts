import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

type PracticeAnswerKey = ServerQuestionAnswerKey & {
  reasoningSteps: string[];
};

/**
 * Authoritative server-side answer keys for the 50 JavaScript practice questions.
 * Kept strictly out of the frontend bundle.
 */
const RAW_JAVASCRIPT_PRACTICE_KEYS: Record<string, PracticeAnswerKey> = {
  // ================= EASY (15: js-p01 – js-p15) =================
  'js-p01': {
    questionId: 'js-p01',
    questionType: 'code_output',
    correctOption: '18',
    explanation: '`let` is block-scoped, so the inner `let temp = 24` shadows the outer binding only inside the `if` block and leaves the outer `temp` equal to `18`.',
    reasoningSteps: [
      'Outer scope initializes `temp` to `18`.',
      'Entering `if (true) { ... }` creates a new block scope with its own `temp = 24`.',
      'Exiting the block discards the inner `temp` binding.',
      '`console.log(temp)` prints the outer value `18`.',
    ],
  },
  'js-p02': {
    questionId: 'js-p02',
    questionType: 'debugging',
    correctOption: 'Declare `let discount = 10;` so it can be reassigned inside the `if` block',
    explanation: '`const` prevents reassigning the variable binding. Declaring `discount` with `let` allows conditional reassignment for VIP users.',
    reasoningSteps: [
      '`const discount = 10` locks the binding so it cannot be reassigned.',
      'When `isVip` is truthy, `discount = 25` throws a `TypeError`.',
      'Switching `const` to `let` permits safe reassignment within the function scope.',
    ],
  },
  'js-p03': {
    questionId: 'js-p03',
    questionType: 'code_output',
    correctOption: 'object true',
    explanation: 'Due to a legacy JavaScript quirk, `typeof null` evaluates to `"object"`, while `Array.isArray([])` evaluates to `true`.',
    reasoningSteps: [
      '`raw` is `null`, and `typeof null` returns `"object"`.',
      '`Array.isArray([])` checks whether the value is an actual array and returns `true`.',
      'Printing both space-separated outputs `"object true"`.',
    ],
  },
  'js-p04': {
    questionId: 'js-p04',
    questionType: 'scenario_mcq',
    correctOption: 'if (Number.isNaN(val))',
    explanation: '`NaN` is never equal to itself under `===` or `==`. `Number.isNaN(val)` checks accurately without coercing non-numeric strings.',
    reasoningSteps: [
      '`NaN === NaN` and `NaN == NaN` are always `false` in JavaScript.',
      '`typeof NaN` is `"number"`, never `"nan"`.',
      '`Number.isNaN(val)` returns `true` specifically when `val` is the numeric value `NaN`.',
    ],
  },
  'js-p05': {
    questionId: 'js-p05',
    questionType: 'code_output',
    correctOption: '55',
    explanation: 'Starting from `0`, `reduce` sums `12 + 18 + 25` to produce `55`.',
    reasoningSteps: [
      'Initial accumulator `acc` is `0`.',
      'Add `12` -> `12`; add `18` -> `30`; add `25` -> `55`.',
      '`console.log` prints `55`.',
    ],
  },
  'js-p06': {
    questionId: 'js-p06',
    questionType: 'code_output',
    correctOption: 'B2',
    explanation: '`.find()` returns the first element matching the predicate (`{ id: "B2", urgent: true }`) and stops before inspecting `C3`.',
    reasoningSteps: [
      '`A1` has `urgent: false`, so `.find()` moves on.',
      '`B2` has `urgent: true`, so `.find()` returns `B2` immediately.',
      'Accessing `.id` yields `"B2"`.',
    ],
  },
  'js-p07': {
    questionId: 'js-p07',
    questionType: 'code_output',
    correctOption: 'dark sans',
    explanation: 'Destructuring defaults apply only when a property is missing or `undefined`. `theme` keeps `"dark"`, while `font` falls back to `"sans"`.',
    reasoningSteps: [
      '`theme` is `"dark"` (not `undefined`), so it stays `"dark"`.',
      '`font` is `undefined`, so its default `"sans"` is applied.',
      '`console.log(theme, font)` prints `"dark sans"`.',
    ],
  },
  'js-p08': {
    questionId: 'js-p08',
    questionType: 'scenario_mcq',
    correctOption: 'const next = { ...prefs, theme: "night" };',
    explanation: 'Spreading `prefs` first copies all existing properties into a brand-new object, and specifying `theme: "night"` afterward overrides only `theme` immutably.',
    reasoningSteps: [
      '`const next = prefs` aliases the same object and mutates it.',
      '`Object.assign(prefs, ...)` mutates the first argument `prefs` in place.',
      '`{ theme: "night", ...prefs }` lets the old `prefs.theme` overwrite `"night"`.',
      '`{ ...prefs, theme: "night" }` creates a new object with `theme` updated.',
    ],
  },
  'js-p09': {
    questionId: 'js-p09',
    questionType: 'scenario_mcq',
    correctOption: 'event.preventDefault();',
    explanation: 'Calling `event.preventDefault()` cancels the browser’s built-in form submission navigation so JavaScript validation stays visible.',
    reasoningSteps: [
      'A form `submit` event triggers a full page navigation by default.',
      '`stopPropagation()` only halts event bubbling to parent elements.',
      '`event.preventDefault()` cancels the native reload action.',
    ],
  },
  'js-p10': {
    questionId: 'js-p10',
    questionType: 'ordering',
    correctOption: 'Wait for DOM → Query close button → Verify not null → Attach click listener',
    correctOrder: [
      'Wait until the DOM is parsed (DOMContentLoaded or deferred script)',
      'Query the close button element with document.querySelector',
      'Verify the button element is not null before wiring events',
      'Attach a click listener that closes the modal',
    ],
    explanation: 'Safe DOM wiring waits until elements exist, queries them, checks for null, and only then attaches the event listener.',
    reasoningSteps: [
      'Wait for DOM parsing so elements exist in the document tree.',
      'Query the close button node.',
      'Guard against `null` to prevent runtime TypeErrors.',
      'Attach the click handler to close the modal.',
    ],
  },
  'js-p11': {
    questionId: 'js-p11',
    questionType: 'code_output',
    correctOption: '25',
    explanation: 'Each `.then()` forwards its return value: `10 * 2` gives `20`, then `20 + 5` gives `25`.',
    reasoningSteps: [
      '`Promise.resolve(10)` fulfills with `10`.',
      'First `.then()` computes `10 * 2 = 20`.',
      'Second `.then()` computes `20 + 5 = 25`.',
      'Final `.then()` prints `25`.',
    ],
  },
  'js-p12': {
    questionId: 'js-p12',
    questionType: 'debugging',
    correctOption: '`fetch()` only rejects on network failures; check `if (!res.ok) throw new Error(...)` before `res.json()`',
    explanation: 'HTTP error responses like 404 still fulfill the `fetch()` Promise with `res.ok === false`. Throwing explicitly routes them into `.catch()`.',
    reasoningSteps: [
      'A 404 response means the server replied, so `fetch()` fulfills rather than rejects.',
      'Checking `if (!res.ok)` detects any status outside 200–299.',
      'Throwing an Error sends control directly to `.catch(showError)`.',
    ],
  },
  'js-p13': {
    questionId: 'js-p13',
    questionType: 'code_output',
    correctOption: '1 2',
    explanation: 'The returned arrow function closes over `n = 0`. Prefix `++n` increments before returning, producing `1` then `2`.',
    reasoningSteps: [
      '`makeCounter()` initializes `n = 0` inside its lexical scope.',
      'First `next()` increments `n` to `1` and returns `1`.',
      'Second `next()` increments the same `n` to `2` and returns `2`.',
    ],
  },
  'js-p14': {
    questionId: 'js-p14',
    questionType: 'ordering',
    correctOption: 'Synchronous stack → Microtasks → setTimeout macrotask → Next macrotask turn',
    correctOrder: [
      'Current synchronous code on the call stack',
      'Microtask callbacks queued by resolved Promises',
      'Macrotask callback queued by setTimeout(..., 0)',
      'Next macrotask turn after queued timers finish',
    ],
    explanation: 'JavaScript executes synchronous code first, drains all queued microtasks next, and then executes timer macrotasks one turn at a time.',
    reasoningSteps: [
      'Finish all active synchronous code on the call stack.',
      'Drain the entire Promise microtask queue.',
      'Pick and execute the queued `setTimeout` macrotask callback.',
      'Proceed to subsequent macrotask turns.',
    ],
  },
  'js-p15': {
    questionId: 'js-p15',
    questionType: 'scenario_mcq',
    correctOption: 'Debouncing the input handler',
    explanation: 'Debouncing resets a delay timer on every keystroke so the API call runs only once after the user pauses for 300ms.',
    reasoningSteps: [
      'Each keystroke cancels the previous pending timeout.',
      'A single 300ms pause triggers one final search request.',
      'This eliminates 9 redundant requests while typing `"headphones"`.',
    ],
  },

  // ================= MEDIUM (20: js-p16 – js-p35) =================
  'js-p16': {
    questionId: 'js-p16',
    questionType: 'code_output',
    correctOption: '4,4,4',
    explanation: '`var i` is shared across every loop iteration. When the loop exits, `i` is `4`, so all three closures read `4`.',
    reasoningSteps: [
      '`var` does not create a fresh binding per loop iteration.',
      'All pushed arrow functions reference the same variable `i`.',
      'After iteration 3, `i++` sets `i` to `4` and exits the loop.',
      'Invoking all three callbacks returns `4`, joined as `"4,4,4"`.',
    ],
  },
  'js-p17': {
    questionId: 'js-p17',
    questionType: 'debugging',
    correctOption: 'The inner `const mode` shadows the outer one throughout `logMode`, placing lines before its declaration in the Temporal Dead Zone (TDZ)',
    explanation: 'Because `logMode` declares `const mode`, the inner binding shadows the outer one from the top of the function block and cannot be accessed before initialization.',
    reasoningSteps: [
      'JavaScript binds the local `const mode` to the entire `logMode` block.',
      'Before `const mode = "live"` executes, that local binding is uninitialized (TDZ).',
      '`console.log(mode)` hits the uninitialized local binding and throws `ReferenceError`.',
    ],
  },
  'js-p18': {
    questionId: 'js-p18',
    questionType: 'code_output',
    correctOption: '52 3 2',
    explanation: '`"5" + 2` concatenates into `"52"`, `"5" - 2` coerces numerically to `3`, and `true + 1` coerces `true` to `1` yielding `2`.',
    reasoningSteps: [
      '`+` with a string operand concatenates: `"5" + "2"` -> `"52"`.',
      '`-` forces numeric coercion: `5 - 2` -> `3`.',
      '`true` converts to `1` in numeric addition: `1 + 1` -> `2`.',
    ],
  },
  'js-p19': {
    questionId: 'js-p19',
    questionType: 'multi_select',
    correctOption: '"" (empty string), 0 (number zero), null',
    correctOptions: [
      '"" (empty string)',
      '0 (number zero)',
      'null',
    ],
    explanation: 'Empty string `""`, numeric `0`, and `null` are falsy. Any non-empty string (`"0"`) and any object/array (`[]`) are truthy.',
    reasoningSteps: [
      'JavaScript falsy values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN`.',
      'Non-empty strings like `"0"` are always truthy.',
      'All arrays and objects, including `[]`, are always truthy.',
    ],
  },
  'js-p20': {
    questionId: 'js-p20',
    questionType: 'code_output',
    correctOption: '120,300,45,9',
    explanation: 'Default `Array.prototype.sort()` converts elements to strings and orders them lexicographically (`"120"`, `"300"`, `"45"`, `"9"`).',
    reasoningSteps: [
      'No comparator `(a, b) => a - b` was supplied.',
      'Convert values to strings: `"120"`, `"45"`, `"300"`, `"9"`.',
      'Sort by UTF-16 code unit order: `"120"`, `"300"`, `"45"`, `"9"`.',
    ],
  },
  'js-p21': {
    questionId: 'js-p21',
    questionType: 'code_output',
    correctOption: 'true false',
    explanation: '`91 >= 90` makes `.some()` return `true`, while `72 >= 80` is false so `.every()` returns `false`.',
    reasoningSteps: [
      '`.some(s => s >= 90)` checks if any score is >= 90: `91` matches -> `true`.',
      '`.every(s => s >= 80)` fails on `72` -> `false`.',
      'Output is `"true false"`.',
    ],
  },
  'js-p22': {
    questionId: 'js-p22',
    questionType: 'code_output',
    correctOption: 'true',
    explanation: 'Object spread performs a shallow copy, so `copy.ui` and `base.ui` reference the same nested object. Mutating `copy.ui.dark` changes `base.ui.dark` to `true`.',
    reasoningSteps: [
      '`{ ...base }` creates a new top-level object only.',
      '`copy.ui` points to the exact same object reference as `base.ui`.',
      'Setting `copy.ui.dark = true` updates the shared object seen via `base.ui.dark`.',
    ],
  },
  'js-p23': {
    questionId: 'js-p23',
    questionType: 'debugging',
    correctOption: '`Object.freeze()` is shallow: it freezes `cfg` top-level properties, not nested objects like `cfg.limits`',
    explanation: '`Object.freeze` only prevents adding/deleting/reassigning direct properties of `cfg`; nested object properties remain mutable unless frozen recursively.',
    reasoningSteps: [
      '`Object.freeze(cfg)` locks `cfg.env` and locks which object `cfg.limits` points to.',
      'It does not recursively freeze the object referenced by `cfg.limits`.',
      'Therefore `cfg.limits.retries = 5` mutates the nested object freely.',
    ],
  },
  'js-p24': {
    questionId: 'js-p24',
    questionType: 'scenario_mcq',
    correctOption: 'Call `event.stopPropagation()` inside the Delete button handler',
    explanation: 'Stopping propagation prevents the click event on the Delete button from bubbling upward and triggering the row’s click listener.',
    reasoningSteps: [
      'Click events bubble from child `<button>` up to parent `<tr>`.',
      '`event.preventDefault()` does not stop bubbling.',
      '`event.stopPropagation()` stops the row listener from running.',
    ],
  },
  'js-p25': {
    questionId: 'js-p25',
    questionType: 'ordering',
    correctOption: 'Capturing phase → Target phase → Bubbling phase → Dispatch completes',
    correctOrder: [
      'Capturing phase travels downward from window/document through <section>',
      'Target phase invokes listeners attached directly to the clicked <button>',
      'Bubbling phase returns from <section> back up toward document',
      'Event object finishes dispatch cycle after top-level bubble listeners run',
    ],
    explanation: 'W3C DOM events capture downward from window/document to the target, fire target listeners, bubble back upward, and finish dispatch.',
    reasoningSteps: [
      'Capture descends from outer ancestors down toward the target.',
      'Target phase invokes handlers on the clicked `<button>`.',
      'Bubble ascends back through `<section>` up to `document`.',
      'Dispatch concludes once top-level bubble handlers finish.',
    ],
  },
  'js-p26': {
    questionId: 'js-p26',
    questionType: 'code_output',
    correctOption: 'true function',
    explanation: 'Every `async` function returns a Promise instance wrapping its return value, so `r instanceof Promise` is `true` and `typeof r.then` is `"function"`.',
    reasoningSteps: [
      'Calling `async function ping()` wraps `"ok"` in a fulfilled Promise.',
      '`r instanceof Promise` evaluates to `true`.',
      'Promises are thenables, so `typeof r.then` is `"function"`.',
    ],
  },
  'js-p27': {
    questionId: 'js-p27',
    questionType: 'scenario_mcq',
    correctOption: 'Run all three concurrently with `Promise.allSettled([...])` and inspect each result’s `status`',
    explanation: '`Promise.allSettled` launches all three independent requests in parallel (~300ms total) and reports each outcome individually without failing the whole dashboard.',
    reasoningSteps: [
      'Sequential `await` wastes 600ms waiting unnecessarily.',
      '`Promise.race` returns only the single fastest call.',
      '`Promise.allSettled` executes concurrently and isolates individual failures.',
    ],
  },
  'js-p28': {
    questionId: 'js-p28',
    questionType: 'code_output',
    correctOption: 'SyntaxError, done',
    explanation: '`JSON.parse("{bad")` throws a `SyntaxError`, caught in `catch`, and `finally` always executes afterward to append `"done"`.',
    reasoningSteps: [
      'Invalid JSON triggers a `SyntaxError` inside `try`.',
      '`catch (e)` pushes `e.name` (`"SyntaxError"`).',
      '`finally` runs unconditionally and pushes `"done"`.',
      'Joined output is `"SyntaxError, done"`.',
    ],
  },
  'js-p29': {
    questionId: 'js-p29',
    questionType: 'multi_select',
    correctOption: 'Check response.ok, attach AbortSignal timeout, parse JSON safely',
    correctOptions: [
      'Check `response.ok` and throw a contextual error on HTTP 4xx/5xx responses',
      'Attach an `AbortSignal` timeout so hung requests do not stall the UI forever',
      'Parse JSON safely and handle non-JSON error bodies gracefully',
    ],
    explanation: 'Production `fetch` wrappers check `response.ok`, enforce timeouts via `AbortSignal`, and parse bodies safely without swallowing errors.',
    reasoningSteps: [
      'HTTP 4xx/5xx do not reject `fetch()`, so check `response.ok`.',
      '`AbortSignal` prevents hung network requests from blocking UI flows.',
      'Safe JSON parsing handles plain-text or empty error responses.',
      'Swallowing errors silently hides real outages.',
    ],
  },
  'js-p30': {
    questionId: 'js-p30',
    questionType: 'code_output',
    correctOption: '220',
    explanation: '`applyTax(0.1)` closes over `rate = 0.1`, so `vat(200)` computes `200 * 1.1` which rounds to `220`.',
    reasoningSteps: [
      '`applyTax(0.1)` returns `(price) => price * 1.1`.',
      '`vat(200)` calculates `200 * 1.1` (approx `220.00000000000003`).',
      '`Math.round(...)` produces `220`.',
    ],
  },
  'js-p31': {
    questionId: 'js-p31',
    questionType: 'debugging',
    correctOption: 'Returning `{ balance }` copied the primitive `0` once; expose a closure method `getBalance() { return balance; }` instead',
    explanation: 'Putting the primitive `balance` directly on the returned object snapshots its initial value `0`. A getter or `getBalance()` method reads the live closure variable.',
    reasoningSteps: [
      'Object literal shorthand `{ balance }` copies the value `0` when created.',
      '`deposit(50)` updates the private variable `balance`, not `wallet.balance`.',
      'Exposing `getBalance() { return balance; }` reads the updated closure value.',
    ],
  },
  'js-p32': {
    questionId: 'js-p32',
    questionType: 'code_output',
    correctOption: '1,4,3,2',
    explanation: 'Sync code pushes `1` and `4`, then the resolved Promise microtask pushes `3`, and finally the `setTimeout(..., 0)` macrotask pushes `2` and logs `1,4,3,2`.',
    reasoningSteps: [
      'Sync stack runs `out.push("1")` and `out.push("4")`.',
      'Microtask queue runs `out.push("3")`.',
      'Macrotask timer runs `out.push("2")` and prints `"1,4,3,2"`.',
    ],
  },
  'js-p33': {
    questionId: 'js-p33',
    questionType: 'ordering',
    correctOption: 'S → M1 → M2 → T',
    correctOrder: [
      'S: synchronous console.log on the main stack',
      'M1: first .then() microtask callback',
      'M2: second .then() microtask callback',
      'T: setTimeout(..., 0) macrotask callback',
    ],
    explanation: 'The engine drains the entire microtask queue — including `M2` scheduled by `M1` — before moving to timer macrotask `T`.',
    reasoningSteps: [
      'Synchronous `S` executes first on the call stack.',
      '`M1` runs in the microtask turn and enqueues `M2`.',
      '`M2` drains before yielding to macrotasks.',
      'Timer `T` runs last.',
    ],
  },
  'js-p34': {
    questionId: 'js-p34',
    questionType: 'debugging',
    correctOption: 'Declaring `let timer;` inside the listener creates a brand-new `undefined` variable on every keystroke; move `timer` into an outer scope or closure',
    explanation: 'Each invocation creates a new local `timer`, so `clearTimeout(undefined)` never cancels prior timeouts. Storing `timer` outside lets calls share the active ID.',
    reasoningSteps: [
      'A local variable inside the handler does not persist between events.',
      'Every event sees `timer === undefined` and leaves older timers running.',
      'Lift `let timer;` into an outer closure so `clearTimeout` cancels the pending timer.',
    ],
  },
  'js-p35': {
    questionId: 'js-p35',
    questionType: 'scenario_mcq',
    correctOption: 'Throttling the scroll handler to run at most once per 100ms',
    explanation: 'Throttling caps execution frequency while keeping continuous visual feedback responsive during a long scroll.',
    reasoningSteps: [
      'Raw scroll events fire excessively and waste frame budget.',
      'Debouncing waits until scrolling stops, making the bar appear frozen.',
      'Throttling at 100ms yields smooth updates at a safe cadence.',
    ],
  },

  // ================= HARD (15: js-p36 – js-p50) =================
  'js-p36': {
    questionId: 'js-p36',
    questionType: 'code_output',
    correctOption: 'function undefined',
    explanation: 'Function declarations hoist with their body (`typeof greet === "function"`), whereas `var run` hoists only the binding initialized to `undefined`.',
    reasoningSteps: [
      'During creation phase, `greet` is hoisted as a callable function.',
      '`var run` is hoisted and initialized to `undefined` before assignment.',
      '`console.log(typeof greet, typeof run)` prints `"function undefined"`.',
    ],
  },
  'js-p37': {
    questionId: 'js-p37',
    questionType: 'code_output',
    correctOption: 'false true false',
    explanation: '`NaN === NaN` is `false`, `Object.is(NaN, NaN)` is `true`, and `Object.is(+0, -0)` is `false` because `Object.is` distinguishes signed zeros.',
    reasoningSteps: [
      'Strict equality says `NaN === NaN` is `false`.',
      '`Object.is` treats `NaN` as equal to `NaN` (`true`).',
      '`Object.is` distinguishes `+0` and `-0` (`false`).',
    ],
  },
  'js-p38': {
    questionId: 'js-p38',
    questionType: 'code_output',
    correctOption: '20,30 10,99,30,40',
    explanation: '`slice(1, 3)` returns a new array `[20, 30]`; `splice(1, 1, 99)` mutates `nums` in place to `[10, 99, 30, 40]`.',
    reasoningSteps: [
      '`nums.slice(1, 3)` copies indices 1 and 2 (`[20, 30]`).',
      '`nums.splice(1, 1, 99)` replaces `20` at index 1 with `99`.',
      'Joined outputs are `"20,30"` and `"10,99,30,40"`.',
    ],
  },
  'js-p39': {
    questionId: 'js-p39',
    questionType: 'code_output',
    correctOption: 'false true false',
    explanation: 'Spreading both levels creates a new nested `prefs` object, preserving `state.prefs.tips` as `false` while giving `next.prefs.tips === true` and distinct references.',
    reasoningSteps: [
      '`state.prefs.tips` remains `false`.',
      '`next.prefs.tips` is set to `true`.',
      'Because `next.prefs` is a new object literal, `state.prefs === next.prefs` is `false`.',
    ],
  },
  'js-p40': {
    questionId: 'js-p40',
    questionType: 'multi_select',
    correctOption: 'Use AbortController signal, remove listeners with saved ref, mark scroll/touch passive',
    correctOptions: [
      'Pass an `AbortController` `signal` to `addEventListener` and call `controller.abort()` on unmount',
      'Remove `window` resize/scroll listeners using the exact same function reference during cleanup',
      'Mark touch/scroll listeners `{ passive: true }` when they do not call `preventDefault()`',
    ],
    explanation: 'AbortController signals, matching removal references, and passive listeners prevent memory leaks and main-thread scroll blocking.',
    reasoningSteps: [
      '`AbortController.abort()` cleanly removes grouped listeners on unmount.',
      'Exact function references are required for `removeEventListener`.',
      '`{ passive: true }` lets browsers composite scrolling immediately.',
    ],
  },
  'js-p41': {
    questionId: 'js-p41',
    questionType: 'code_output',
    correctOption: 'fallback!',
    explanation: 'Returning `"fallback"` from `.catch()` resolves the Promise chain back to fulfilled state, so the next `.then()` receives `"fallback"` and appends `"!"`.',
    reasoningSteps: [
      '`Promise.reject("timeout")` skips straight to `.catch()`.',
      '`.catch()` returns `"fallback"`, converting the chain back to fulfilled.',
      '`.then(v => v + "!")` produces `"fallback!"`.',
    ],
  },
  'js-p42': {
    questionId: 'js-p42',
    questionType: 'code_output',
    correctOption: 'B',
    explanation: '`Promise.any` ignores individual rejections and resolves with the first fulfilled value (`"B"`), unlike `Promise.race` which would reject with `"A"`.',
    reasoningSteps: [
      'Mirror A rejects, so `Promise.any` ignores it and keeps waiting.',
      'Mirror B is the first fulfilled Promise (`"B"`).',
      '`Promise.any` resolves with `"B"` and prints `"B"`.',
    ],
  },
  'js-p43': {
    questionId: 'js-p43',
    questionType: 'debugging',
    correctOption: 'Missing `await` before `fetchJson(...)` means the Promise is returned immediately before it rejects, escaping the local `try/catch`',
    explanation: 'Inside an `async` function, `return promise` exits the `try` block immediately. Using `return await fetchJson(...)` catches asynchronous rejections locally.',
    reasoningSteps: [
      'Without `await`, `try` only wraps creating and returning the Promise object.',
      'The rejection happens asynchronously after `loadProfile` already left `try/catch`.',
      'Changing to `return await fetchJson(...)` routes rejections into `catch`.',
    ],
  },
  'js-p44': {
    questionId: 'js-p44',
    questionType: 'ordering',
    correctOption: 'Abort previous → Create new AbortController → Render active response → Ignore AbortError',
    correctOrder: [
      'Abort any previous in-flight controller before launching the new search request',
      'Create a fresh AbortController and pass controller.signal into fetch()',
      'Update rendered results only when the active non-aborted request resolves',
      'Ignore AbortError in catch so intentional cancellations do not show an error banner',
    ],
    explanation: 'Aborting the old request before creating a new `AbortController`, updating UI only from active responses, and suppressing `AbortError` prevents stale UI overwrites.',
    reasoningSteps: [
      'Cancel any superseded request first.',
      'Create a fresh `AbortController` and pass its `signal` to `fetch`.',
      'Render results only from the active request.',
      'Filter out `AbortError` in `catch` so cancellations do not trigger fake errors.',
    ],
  },
  'js-p45': {
    questionId: 'js-p45',
    questionType: 'code_output',
    correctOption: '8:1 8:1 10:2',
    explanation: 'First `dbl(4)` computes and increments `runs` to `1` (`8:1`); second `dbl(4)` hits cache (`8:1`); `dbl(5)` computes and increments `runs` to `2` (`10:2`).',
    reasoningSteps: [
      '`dbl(4)` misses cache -> `runs` becomes `1`, stores `4 => 8`, returns `"8:1"`.',
      'Second `dbl(4)` hits cache -> `runs` stays `1`, returns `"8:1"`.',
      '`dbl(5)` misses cache -> `runs` becomes `2`, stores `5 => 10`, returns `"10:2"`.',
    ],
  },
  'js-p46': {
    questionId: 'js-p46',
    questionType: 'code_output',
    correctOption: '1 0 -1 1',
    explanation: 'Bucket `a` decrements from `2` to `1`, then `0`, then returns `-1`. Bucket `b` maintains its own independent closure starting at `2`, so `b()` returns `1`.',
    reasoningSteps: [
      '`a()` decrements `a`\'s `left` from `2` to `1` -> `1`.',
      '`a()` decrements `a`\'s `left` from `1` to `0` -> `0`.',
      '`a()` sees `left === 0` -> `-1`.',
      '`b()` uses a separate `left = 2` -> decrements to `1` and returns `1`.',
    ],
  },
  'js-p47': {
    questionId: 'js-p47',
    questionType: 'code_output',
    correctOption: 'S1,A1,S2,A2,T1',
    explanation: 'An `async` function runs synchronously up to `await`. So `S1`, `A1`, and `S2` run first; then microtask `A2` resumes; finally timer macrotask `T1` runs.',
    reasoningSteps: [
      'Sync stack pushes `S1`, calls `task()`, pushes `A1`, suspends at `await`.',
      'Sync stack schedules timer and pushes `S2`.',
      'Microtask resumes `task()` and pushes `A2`.',
      'Macrotask timer pushes `T1` and logs `"S1,A1,S2,A2,T1"`.',
    ],
  },
  'js-p48': {
    questionId: 'js-p48',
    questionType: 'scenario_mcq',
    correctOption: 'The engine drains the entire microtask queue before yielding to macrotasks or paint; infinite microtasks starve timers and rendering',
    explanation: 'Because microtasks continuously refill the queue before it empties, the event loop never advances to `setTimeout` callbacks, user input, or painting.',
    reasoningSteps: [
      'The event loop must drain every pending microtask before the next macrotask or frame paint.',
      'Recursively queuing microtasks prevents the queue from ever emptying.',
      'Timers and UI events are indefinitely starved.',
    ],
  },
  'js-p49': {
    questionId: 'js-p49',
    questionType: 'code_output',
    correctOption: '30 30',
    explanation: 'The first call computes and caches `3 * 10 = 30` and sets `called = true`. The second call skips `fn(7)` and returns the cached `30`.',
    reasoningSteps: [
      '`init(3)` sees `called === false`, sets `called = true`, computes `res = 30`, returns `30`.',
      '`init(7)` sees `called === true`, skips `fn(7)`, returns cached `30`.',
      'Prints `"30 30"`.',
    ],
  },
  'js-p50': {
    questionId: 'js-p50',
    questionType: 'multi_select',
    correctOption: 'rAF batching, separate reads/writes, debounce heavy filters, memoize derived totals',
    correctOptions: [
      'Batch visual DOM updates inside `requestAnimationFrame` instead of mutating styles on every raw mousemove',
      'Separate DOM layout reads from DOM writes to eliminate forced layout thrashing',
      'Debounce expensive full-dataset search/filter passes while keeping lightweight slider visuals instant',
      'Memoize derived summary totals instead of recomputing them when source data has not changed',
    ],
    explanation: 'Batching updates with `requestAnimationFrame`, separating layout reads from writes, debouncing heavy filters, and memoizing totals remove frame bottlenecks. Reading `getBoundingClientRect()` right after each write causes layout thrashing.',
    reasoningSteps: [
      'Align visual writes with display refresh via `requestAnimationFrame`.',
      'Group reads before writes to prevent forced synchronous layouts.',
      'Debounce heavy filtering over 5,000 rows while keeping direct feedback responsive.',
      'Memoize derived totals so unchanged data is not recomputed per frame.',
    ],
  },
};

export const JAVASCRIPT_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> =
  RAW_JAVASCRIPT_PRACTICE_KEYS;
