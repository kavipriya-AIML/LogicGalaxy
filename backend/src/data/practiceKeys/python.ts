import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

type PracticeAnswerKey = ServerQuestionAnswerKey & {
  reasoningSteps: string[];
};

/**
 * Authoritative server-side answer keys for the 50 Python practice questions.
 * Kept strictly out of the frontend bundle.
 */
const RAW_PYTHON_PRACTICE_KEYS: Record<string, PracticeAnswerKey> = {
  // ================= EASY (15: py-p01 – py-p15) =================
  'py-p01': {
    questionId: 'py-p01',
    questionType: 'code_output',
    correctOption: '580 420',
    explanation: 'temp stores 420 so inv_a can safely take inv_b (580), then inv_b receives temp (420).',
    reasoningSteps: [
      'Initialize inv_a = 420 and inv_b = 580.',
      'Save inv_a into temp (temp = 420).',
      'Assign inv_a = inv_b (inv_a = 580), then inv_b = temp (inv_b = 420).',
      'print(inv_a, inv_b) outputs "580 420".',
    ],
  },
  'py-p02': {
    questionId: 'py-p02',
    questionType: 'code_output',
    correctOption: '22',
    explanation: '12 doubled is 24, plus 3 is 27, minus 5 gives 22.',
    reasoningSteps: [
      'Start with reading = 12.',
      'reading *= 2 updates reading to 24.',
      'reading += 3 updates reading to 27.',
      'reading -= 5 updates reading to 22, which is printed.',
    ],
  },
  'py-p03': {
    questionId: 'py-p03',
    questionType: 'code_output',
    correctOption: 'MIST',
    explanation: '35 < 20 is False, so Python checks elif 35 < 40 (True) and prints MIST.',
    reasoningSteps: [
      'Check if moisture < 20 (35 < 20) -> False.',
      'Check elif moisture < 40 (35 < 40) -> True.',
      'Execute print("MIST") and skip the else branch.',
    ],
  },
  'py-p04': {
    questionId: 'py-p04',
    questionType: 'scenario_mcq',
    correctOption: 'if badge_valid and pin_correct:',
    explanation: 'Using `and` guarantees the door unlocks only when both the badge and PIN checks evaluate to True.',
    reasoningSteps: [
      'Requirement: valid badge AND valid PIN must both be True.',
      'The `or` operator would unlock if only one factor passed.',
      '`if badge_valid and pin_correct:` enforces both factors simultaneously.',
    ],
  },
  'py-p05': {
    questionId: 'py-p05',
    questionType: 'code_output',
    correctOption: '[2, 4, 6, 8]',
    explanation: 'range(2, 9, 2) starts at 2, steps by 2, and stops before 9, yielding 2, 4, 6, and 8.',
    reasoningSteps: [
      'Start value is 2, step size is 2.',
      'Generate values strictly less than stop value 9: 2, 4, 6, 8.',
      'Appending each yields [2, 4, 6, 8].',
    ],
  },
  'py-p06': {
    questionId: 'py-p06',
    questionType: 'ordering',
    correctOption: 'Initialize total = 0 → Start for-loop → Add fee to total → Print final total',
    correctOrder: [
      'Initialize total = 0 before starting the loop',
      'Start the for-loop over each ticket fee in the list',
      'Add the current fee to total inside the loop body',
      'Print the final total after the loop ends',
    ],
    explanation: 'An accumulator must be initialized before the loop, updated once per iteration, and printed after the loop finishes.',
    reasoningSteps: [
      'Set total = 0 first so the variable exists.',
      'Enter the for-loop over ticket fees.',
      'Update total inside each loop iteration.',
      'Print the completed sum once the loop terminates.',
    ],
  },
  'py-p07': {
    questionId: 'py-p07',
    questionType: 'code_output',
    correctOption: 'E3',
    explanation: 'After appending "X4", stops is ["N1", "C2", "E3", "X4"]. Index -2 refers to the second-to-last item, "E3".',
    reasoningSteps: [
      'Start with ["N1", "C2", "E3"].',
      'append("X4") yields ["N1", "C2", "E3", "X4"].',
      'Index -1 is "X4", so index -2 is "E3".',
    ],
  },
  'py-p08': {
    questionId: 'py-p08',
    questionType: 'debugging',
    correctOption: 'last_box = boxes[len(boxes) - 1]',
    explanation: 'Zero-based indexing means the last valid index of a 3-item list is 2, which is len(boxes) - 1.',
    reasoningSteps: [
      'boxes has 3 elements at indices 0, 1, and 2.',
      'len(boxes) is 3, which is out of range and raises IndexError.',
      'Using len(boxes) - 1 evaluates to index 2 ("Bagel").',
    ],
  },
  'py-p09': {
    questionId: 'py-p09',
    questionType: 'code_output',
    correctOption: '46',
    explanation: 'calc_tip(40, 15) returns 40 * 15 // 100 = 6. Adding 6 to subtotal 40 produces 46.',
    reasoningSteps: [
      'subtotal is 40.',
      'calc_tip(40, 15) evaluates 600 // 100 = 6.',
      'total = 40 + 6 = 46.',
      'print(total) outputs 46.',
    ],
  },
  'py-p10': {
    questionId: 'py-p10',
    questionType: 'debugging',
    correctOption: 'print() outputs text to screen and does not send a value back; it needs return points * 2',
    explanation: 'Functions without a return statement implicitly return None, so 50 + None raises TypeError.',
    reasoningSteps: [
      'add_bonus prints 20 as a side effect instead of returning it.',
      'Because there is no return statement, add_bonus(10) evaluates to None.',
      '50 + None triggers a TypeError; replacing print with return fixes it.',
    ],
  },
  'py-p11': {
    questionId: 'py-p11',
    questionType: 'code_output',
    correctOption: '3 10',
    explanation: 'Dune drops from 4 to 3, Hobbit rises from 2 to 4, Emma stays 3. Sum of values = 3 + 4 + 3 = 10.',
    reasoningSteps: [
      'stock["Dune"] becomes 4 - 1 = 3.',
      'stock["Hobbit"] becomes 2 + 2 = 4; Emma remains 3.',
      'sum(stock.values()) = 3 + 4 + 3 = 10.',
      'print outputs "3 10".',
    ],
  },
  'py-p12': {
    questionId: 'py-p12',
    questionType: 'code_output',
    correctOption: 'VIP-42A',
    explanation: 'strip() removes leading and trailing whitespace, and upper() capitalizes the letters while preserving the hyphen.',
    reasoningSteps: [
      '"  vip-42a  ".strip() -> "vip-42a".',
      '"vip-42a".upper() -> "VIP-42A".',
      'print(clean) outputs VIP-42A.',
    ],
  },
  'py-p13': {
    questionId: 'py-p13',
    questionType: 'code_output',
    correctOption: '[6, 10, 16]',
    explanation: 'The list comprehension doubles each element of [3, 5, 8], yielding [6, 10, 16].',
    reasoningSteps: [
      'w = 3 -> 3 * 2 = 6.',
      'w = 5 -> 5 * 2 = 10.',
      'w = 8 -> 8 * 2 = 16.',
      'Resulting list is [6, 10, 16].',
    ],
  },
  'py-p14': {
    questionId: 'py-p14',
    questionType: 'scenario_mcq',
    correctOption: 'ValueError',
    explanation: 'int() accepts a string argument, but "twenty" does not represent valid base-10 digits, so Python raises ValueError.',
    reasoningSteps: [
      'The type (str) is allowed by int().',
      'The string content "twenty" cannot be converted to an integer.',
      'Invalid literal conversion raises ValueError.',
    ],
  },
  'py-p15': {
    questionId: 'py-p15',
    questionType: 'debugging',
    correctOption: 'Change `if score = 100:` to `if score == 100:`',
    explanation: 'Python uses `=` for assignment and `==` for equality comparison inside conditions.',
    reasoningSteps: [
      'Line 1 validly assigns 100 to score.',
      'Line 2 uses `=`, which is illegal in an if-condition (SyntaxError).',
      'Replacing `=` with `==` properly compares score to 100.',
    ],
  },

  // ================= MEDIUM (20: py-p16 – py-p35) =================
  'py-p16': {
    questionId: 'py-p16',
    questionType: 'code_output',
    correctOption: '2h 25m',
    explanation: '145 // 60 equals 2 full hours (120 minutes), and 145 % 60 equals 25 remaining minutes.',
    reasoningSteps: [
      'hours = 145 // 60 = 2.',
      'mins = 145 % 60 = 25.',
      'f"{hours}h {mins}m" evaluates to "2h 25m".',
    ],
  },
  'py-p17': {
    questionId: 'py-p17',
    questionType: 'multi_select',
    correctOption: 'payload_kg_2 and _sensor_offset',
    correctOptions: ['payload_kg_2', '_sensor_offset'],
    explanation: 'Valid Python identifiers start with a letter or underscore and cannot be reserved keywords like `class` or start with a digit like `2nd_stage_temp`.',
    reasoningSteps: [
      'payload_kg_2 starts with a letter and uses only letters, digits, and underscores -> valid.',
      '2nd_stage_temp starts with a digit -> SyntaxError.',
      '_sensor_offset starts with an underscore -> valid.',
      '`class` is a reserved Python keyword -> SyntaxError.',
    ],
  },
  'py-p18': {
    questionId: 'py-p18',
    questionType: 'code_output',
    correctOption: 'CAUTION',
    explanation: 'With wind = 22 and raining = False, the first if is False, while wind > 15 and not raining is True, printing CAUTION.',
    reasoningSteps: [
      'wind > 30 is False; (wind > 20 and raining) is (True and False) = False.',
      'First if evaluates False or False -> False.',
      'elif wind > 15 and not raining -> True and True -> True.',
      'Prints "CAUTION".',
    ],
  },
  'py-p19': {
    questionId: 'py-p19',
    questionType: 'debugging',
    correctOption: 'Any amount >= 100 also satisfies amount >= 50 first, so check >= 100 before >= 50',
    explanation: 'In an if/elif chain, the first matching branch wins. Broad checks like >= 50 shadow narrower checks like >= 100 below them.',
    reasoningSteps: [
      'When amount is 140, Python tests `amount >= 50` first.',
      '140 >= 50 is True, so discount becomes 10 and elif is skipped.',
      'Ordering the highest threshold (`>= 100`) first resolves the shadowing bug.',
    ],
  },
  'py-p20': {
    questionId: 'py-p20',
    questionType: 'code_output',
    correctOption: '3',
    explanation: 'Power drops 12 -> 9 -> 6 -> 3 across 3 iterations before failing power > 4.',
    reasoningSteps: [
      'Start: power = 12 (> 4) -> power = 9, retries = 1.',
      'Check: power = 9 (> 4) -> power = 6, retries = 2.',
      'Check: power = 6 (> 4) -> power = 3, retries = 3.',
      'Check: power = 3 (> 4 is False) -> exit and print 3.',
    ],
  },
  'py-p21': {
    questionId: 'py-p21',
    questionType: 'debugging',
    correctOption: 'samples is never incremented inside the loop body, so samples < 4 stays True forever',
    explanation: 'Without updating samples (e.g., `samples += 1`), the loop termination condition never becomes False.',
    reasoningSteps: [
      'samples starts at 0 and the loop runs while samples < 4.',
      'The body only calls print("Reading...") and never modifies samples.',
      'Adding `samples += 1` ensures the loop finishes after 4 readings.',
    ],
  },
  'py-p22': {
    questionId: 'py-p22',
    questionType: 'code_output',
    correctOption: '[40, 30, 20]',
    explanation: 'times[1:4] yields [20, 30, 40]; calling reverse() reverses it in place to [40, 30, 20].',
    reasoningSteps: [
      'times[1:4] picks indices 1, 2, and 3 -> [20, 30, 40].',
      'window.reverse() reverses window in place to [40, 30, 20].',
      'print(window) outputs [40, 30, 20].',
    ],
  },
  'py-p23': {
    questionId: 'py-p23',
    questionType: 'ordering',
    correctOption: 'Check list length → Compute indices → Slice list → Return average',
    correctOrder: [
      'Check that the list contains enough elements to trim both ends',
      'Compute start_idx and end_idx using list length',
      'Slice the list from start_idx to end_idx',
      'Return the average of the sliced middle values',
    ],
    explanation: 'Input validation comes first, followed by index computation, slicing, and finally computing and returning the average.',
    reasoningSteps: [
      'Guard against short or empty lists first.',
      'Compute slice start and end indices from len(values).',
      'Extract the middle slice.',
      'Compute and return its average.',
    ],
  },
  'py-p24': {
    questionId: 'py-p24',
    questionType: 'code_output',
    correctOption: 'OK:5',
    explanation: 'to_celsius(41) computes (41 - 32) * 5 // 9 = 45 // 9 = 5. Since 5 > 8 is False, check_temp returns "OK:5".',
    reasoningSteps: [
      'to_celsius(41): (41 - 32) = 9; 9 * 5 = 45; 45 // 9 = 5.',
      'In check_temp, c = 5; check if 5 > 8 -> False.',
      'Return f"OK:{5}" -> "OK:5".',
    ],
  },
  'py-p25': {
    questionId: 'py-p25',
    questionType: 'scenario_mcq',
    correctOption: 'Assigning `limit = 10` inside the function creates a new local variable that disappears on return',
    explanation: 'Python treats names assigned inside a function as local unless explicitly declared global or returned to the caller.',
    reasoningSteps: [
      'Global `limit` is bound to 100 in module scope.',
      'Inside reset_limit(), `limit = 10` creates a separate local binding.',
      'When reset_limit() finishes, the local frame is discarded and global `limit` remains 100.',
    ],
  },
  'py-p26': {
    questionId: 'py-p26',
    questionType: 'code_output',
    correctOption: 'False True',
    explanation: '`.get()` returns the default only if the key is absent. "sync" exists with value False; "beta" is missing so it returns True.',
    reasoningSteps: [
      'flags.get("sync", True) finds key "sync" -> returns False.',
      'flags.get("beta", True) does not find key "beta" -> returns default True.',
      'print(a, b) outputs "False True".',
    ],
  },
  'py-p27': {
    questionId: 'py-p27',
    questionType: 'multi_select',
    correctOption: 'Use .get(), check `in` before lookup, or handle KeyError',
    correctOptions: [
      'Use `profile.get("nickname", "Guest")`',
      'Check `if "nickname" in profile:` before reading `profile["nickname"]`',
      'Wrap the direct lookup in `try / except KeyError:` when a custom fallback workflow is needed',
    ],
    explanation: 'Direct `profile["nickname"]` raises KeyError when missing; `.get()`, `in` membership tests, and `except KeyError` prevent crashes.',
    reasoningSteps: [
      'profile.get("nickname", "Guest") safely supplies a default.',
      'Checking `"nickname" in profile` guards direct subscript access.',
      'try / except KeyError handles missing keys cleanly when complex fallback logic is needed.',
      'Direct unguarded lookup crashes with KeyError, not None.',
    ],
  },
  'py-p28': {
    questionId: 'py-p28',
    questionType: 'code_output',
    correctOption: 'EAST-WEST',
    explanation: 'split(",") produces ["NORTH", "EAST", "WEST"], parts[1:] keeps ["EAST", "WEST"], and "-".join(...) yields "EAST-WEST".',
    reasoningSteps: [
      'raw.split(",") -> ["NORTH", "EAST", "WEST"].',
      'parts[1:] -> ["EAST", "WEST"].',
      '"-".join(["EAST", "WEST"]) -> "EAST-WEST".',
    ],
  },
  'py-p29': {
    questionId: 'py-p29',
    questionType: 'debugging',
    correctOption: 'Assign the return value: `sku = sku.replace("-", "_")`',
    explanation: 'Strings in Python are immutable, so `.replace()` returns a new string rather than modifying the original in place.',
    reasoningSteps: [
      'Calling sku.replace("-", "_") builds "AB_10_CD" but discards it.',
      'sku still points to the original immutable string "AB-10-CD".',
      'Reassigning `sku = sku.replace("-", "_")` saves the updated string.',
    ],
  },
  'py-p30': {
    questionId: 'py-p30',
    questionType: 'code_output',
    correctOption: '[65, 77, 85]',
    explanation: 'Filtering s >= 60 keeps [60, 72, 80]; adding 5 to each yields [65, 77, 85].',
    reasoningSteps: [
      'Keep scores >= 60: 60, 72, 80 (45 and 58 are skipped).',
      'Apply s + 5: 65, 77, 85.',
      'print(boosted) outputs [65, 77, 85].',
    ],
  },
  'py-p31': {
    questionId: 'py-p31',
    questionType: 'ordering',
    correctOption: 'Output expression → Iteration header → Source iterable → Optional filter clause',
    correctOrder: [
      'Output expression (e.g., p * 1.1)',
      'Iteration header (e.g., for p in)',
      'Source iterable (e.g., prices)',
      'Optional filter clause (e.g., if p > 0)',
    ],
    explanation: 'A filtered comprehension reads `[expr for item in iterable if condition]`.',
    reasoningSteps: [
      'Open with the output expression `p * 1.1`.',
      'Follow with `for p in`.',
      'Name the source iterable `prices`.',
      'Append the optional filter `if p > 0`.',
    ],
  },
  'py-p32': {
    questionId: 'py-p32',
    questionType: 'code_output',
    correctOption: '50',
    explanation: '15, 25, and 10 convert cleanly to integers and sum to 50; "N/A" triggers ValueError and adds 0.',
    reasoningSteps: [
      '"15" -> total = 15.',
      '"N/A" raises ValueError -> caught, total += 0 (still 15).',
      '"25" -> total = 40.',
      '"10" -> total = 50, then printed.',
    ],
  },
  'py-p33': {
    questionId: 'py-p33',
    questionType: 'multi_select',
    correctOption: 'Specific except types, focused try blocks, clear contextual logs/messages',
    correctOptions: [
      'Catch specific exception types like `ValueError` or `ZeroDivisionError` instead of a bare `except:`',
      'Keep the `try` block focused strictly on the line(s) expected to raise the error',
      'Return or log a clear contextual message when recovery cannot complete',
    ],
    explanation: 'Catching specific exceptions around small try blocks with clear logging keeps failures diagnosable; silent `pass` hides bugs.',
    reasoningSteps: [
      'Specific exception classes prevent accidentally swallowing unrelated bugs.',
      'Small try blocks pinpoint the exact failing operation.',
      'Contextual logging helps operators diagnose recovery failures.',
      'Bare silent `except: pass` masks real errors and should be avoided.',
    ],
  },
  'py-p34': {
    questionId: 'py-p34',
    questionType: 'debugging',
    correctOption: 'The `else: return False` sits inside the loop, exiting after checking only the first element (101)',
    explanation: 'Returning False inside the else branch terminates the function on the very first non-matching item instead of searching the rest of the list.',
    reasoningSteps: [
      'Iteration 1 checks x = 101 against target = 303 -> False.',
      'The else branch immediately executes return False.',
      'Elements 202 and 303 are never inspected; return False belongs after the loop.',
    ],
  },
  'py-p35': {
    questionId: 'py-p35',
    questionType: 'scenario_mcq',
    correctOption: 'Check closeness with a small tolerance, e.g., `abs((0.1 + 0.2) - 0.3) < 1e-9`',
    explanation: 'IEEE-754 binary floats approximate decimal tenths, so checking within a tiny tolerance avoids false mismatches from rounding noise.',
    reasoningSteps: [
      '0.1 and 0.2 cannot be represented exactly in binary floating point.',
      '0.1 + 0.2 evaluates to ~0.30000000000000004.',
      'Comparing abs(a - b) < 1e-9 reliably tests floating-point equality.',
    ],
  },

  // ================= HARD (15: py-p36 – py-p50) =================
  'py-p36': {
    questionId: 'py-p36',
    questionType: 'scenario_mcq',
    correctOption: 'Both names reference the exact same list object in memory; use `readings.copy()` or `readings[:]` for an independent copy',
    explanation: 'Assigning a list to another variable aliases the same mutable object rather than duplicating it.',
    reasoningSteps: [
      'backup = readings copies the reference, not the list elements.',
      'backup.append(99) mutates that single shared list object.',
      'Creating a shallow copy via readings.copy() or readings[:] isolates changes.',
    ],
  },
  'py-p37': {
    questionId: 'py-p37',
    questionType: 'code_output',
    correctOption: 'SAFE',
    explanation: 'Because `count > 0` is False, Python short-circuits `and` without evaluating `total / count`, avoiding ZeroDivisionError and running else.',
    reasoningSteps: [
      'Evaluate left side of `and`: count > 0 (0 > 0) -> False.',
      'Short-circuit skips `total / count > 10` completely.',
      'Execution enters the else branch and prints SAFE.',
    ],
  },
  'py-p38': {
    questionId: 'py-p38',
    questionType: 'code_output',
    correctOption: '6',
    explanation: 'A 3x3 grid has 9 cells; continue skips the 3 diagonal cells (0,0), (1,1), and (2,2), leaving 6 hits.',
    reasoningSteps: [
      'Outer loop r in [0, 1, 2], inner loop c in [0, 1, 2] -> 9 pairs.',
      'Diagonal pairs skipped by continue: (0,0), (1,1), (2,2) -> 3 skipped.',
      '9 - 3 = 6 increments of hits.',
    ],
  },
  'py-p39': {
    questionId: 'py-p39',
    questionType: 'debugging',
    correctOption: 'Removing `-5` shifts `-2` left into the index just visited, so the iterator advances straight past it to `8`',
    explanation: 'Mutating a list while iterating forward shifts subsequent elements backward, causing the iterator to skip the next element.',
    reasoningSteps: [
      'At index 1, x is -5, so vals.remove(-5) removes it.',
      'The remaining elements shift left: -2 moves into index 1 and 8 moves into index 2.',
      'Next iteration advances to index 2 (8), completely skipping -2.',
    ],
  },
  'py-p40': {
    questionId: 'py-p40',
    questionType: 'code_output',
    correctOption: '10',
    explanation: 'collect(4) evaluates 4 + collect(3) = 4 + 3 + 2 + 1 = 10.',
    reasoningSteps: [
      'collect(4) = 4 + collect(3).',
      'collect(3) = 3 + collect(2).',
      'collect(2) = 2 + collect(1).',
      'collect(1) returns 1 -> total = 4 + 3 + 2 + 1 = 10.',
    ],
  },
  'py-p41': {
    questionId: 'py-p41',
    questionType: 'ordering',
    correctOption: 'factorial(3) calls (2) → factorial(1) returns 1 → factorial(2) returns 2 → factorial(3) returns 6',
    correctOrder: [
      'factorial(3) calls factorial(2)',
      'factorial(1) hits base case and returns 1',
      'factorial(2) receives 1 and returns 2',
      'factorial(3) receives 2 and returns 6',
    ],
    explanation: 'Calls push downward until the base case returns 1, then frames unwind in LIFO order back to factorial(3).',
    reasoningSteps: [
      'factorial(3) invokes factorial(2) (which later invokes factorial(1)).',
      'Base case factorial(1) returns 1 first.',
      'factorial(2) multiplies 2 * 1 and returns 2.',
      'factorial(3) multiplies 3 * 2 and returns 6 last.',
    ],
  },
  'py-p42': {
    questionId: 'py-p42',
    questionType: 'code_output',
    correctOption: '3 1',
    explanation: 'Counting occurrences yields {"INFO": 2, "WARN": 3, "ERROR": 1}, so printing WARN and ERROR outputs "3 1".',
    reasoningSteps: [
      'INFO appears 2 times.',
      'WARN appears 3 times.',
      'ERROR appears 1 time.',
      'print(counts["WARN"], counts["ERROR"]) outputs "3 1".',
    ],
  },
  'py-p43': {
    questionId: 'py-p43',
    questionType: 'debugging',
    correctOption: 'Replace `totals[region] += amt` with `totals[region] = totals.get(region, 0) + amt`',
    explanation: 'Using `.get(region, 0) + amt` safely treats unseen keys as 0 while preserving prior sums for repeated regions.',
    reasoningSteps: [
      'totals[region] += amt attempts to read totals["North"] before it exists, raising KeyError.',
      'Replacing it with totals[region] = amt would overwrite previous sales for North.',
      'totals.get(region, 0) + amt initializes missing keys to 0 and accumulates properly.',
    ],
  },
  'py-p44': {
    questionId: 'py-p44',
    questionType: 'code_output',
    correctOption: 'auth/timeout/user 2',
    explanation: 'line[4:] removes "ERR:", yielding "auth:timeout:user". Replacing ":" with "/" gives "auth/timeout/user", which has 2 slashes.',
    reasoningSteps: [
      'line.startswith("ERR:") is True.',
      'line[4:] -> "auth:timeout:user".',
      '.replace(":", "/") -> "auth/timeout/user".',
      'body.count("/") -> 2, printing "auth/timeout/user 2".',
    ],
  },
  'py-p45': {
    questionId: 'py-p45',
    questionType: 'code_output',
    correctOption: '[4, 7, 3]',
    explanation: 'Stripped commands starting with "run" are "run1" (4), "run_all" (7), and "run" (3). "stop" is filtered out.',
    reasoningSteps: [
      '"  run1 ".strip() = "run1" -> starts with "run", len 4.',
      '"stop".strip() = "stop" -> filtered out.',
      '"run_all".strip() = "run_all" -> len 7.',
      '"  run".strip() = "run" -> len 3 -> [4, 7, 3].',
    ],
  },
  'py-p46': {
    questionId: 'py-p46',
    questionType: 'multi_select',
    correctOption: 'Error handling, side effects/early break, and complex nested branching',
    correctOptions: [
      'You need `try/except` error handling around each element conversion',
      'The logic requires mutating state, logging steps, or early `break` exits',
      'Multiple nested branches make the one-liner hard for teammates to scan',
    ],
    explanation: 'Comprehensions are best for concise, pure transformations; loops are clearer when error handling, side effects, or complex branching are needed.',
    reasoningSteps: [
      'try/except blocks are not valid inside comprehension expressions.',
      'Logging, state mutation, and early breaks fit naturally inside regular loops.',
      'Deeply nested comprehensions hurt readability and maintainability.',
      'Simple squaring (`[x * x for x in nums]`) is the textbook case where a comprehension excels.',
    ],
  },
  'py-p47': {
    questionId: 'py-p47',
    questionType: 'code_output',
    correctOption: 'SAFE_MODE',
    explanation: 'slots[5] raises IndexError caught by the inner handler; 100 // 0 then raises ZeroDivisionError caught by the outer handler, setting SAFE_MODE.',
    reasoningSteps: [
      'slots[5] raises IndexError before status = "PRIMARY".',
      'Inner except IndexError runs 100 // 0, raising ZeroDivisionError before status = "BACKUP".',
      'Outer except ZeroDivisionError catches it and sets status = "SAFE_MODE".',
      'print(status) outputs SAFE_MODE.',
    ],
  },
  'py-p48': {
    questionId: 'py-p48',
    questionType: 'ordering',
    correctOption: 'Reject empty input → Parse inside try/except → Validate > 0 → Add to ledger',
    correctOrder: [
      'Reject empty or whitespace-only input rows before parsing',
      'Parse the numeric amount inside a targeted try/except ValueError block',
      'Check that the parsed amount is strictly positive (> 0)',
      'Add the validated positive amount to the running ledger total',
    ],
    explanation: 'Defensive ingestion rejects blank input first, parses safely, checks domain bounds, and updates state last.',
    reasoningSteps: [
      'Guard empty/whitespace rows before attempting conversion.',
      'Parse text into a number inside try/except ValueError.',
      'Verify business constraint (amount > 0) on the parsed number.',
      'Commit the validated amount to the running ledger.',
    ],
  },
  'py-p49': {
    questionId: 'py-p49',
    questionType: 'debugging',
    correctOption: '`total = 0` is placed inside the loop, wiping the accumulated sum on every iteration',
    explanation: 'Resetting total = 0 inside the loop discards all prior sums so only the final element (50) remains.',
    reasoningSteps: [
      'Iteration 1 sets total = 0, then total = 120.',
      'Iteration 2 resets total = 0, then total = 80.',
      'Iteration 3 resets total = 0, then total = 50 -> wrong output 50.',
      'Moving `total = 0` above the for-loop produces 250.',
    ],
  },
  'py-p50': {
    questionId: 'py-p50',
    questionType: 'multi_select',
    correctOption: 'Minimal repro, inspect traceback/state, add regression test',
    correctOptions: [
      'Reproduce the crash with a minimal input subset that triggers the same exception',
      'Inspect the full traceback line number and variable state just before failure',
      'Add a regression test covering the offending edge case once fixed',
    ],
    explanation: 'Disciplined debugging isolates the minimal trigger, inspects exact failure state, and locks in the fix with a regression test.',
    reasoningSteps: [
      'Minimal reproductions turn rare failures into deterministic checks.',
      'Full tracebacks and variable state reveal the exact root cause.',
      'Regression tests ensure the bug cannot silently return.',
      'Random rewrites waste time and can introduce new defects.',
    ],
  },
};

export const PYTHON_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> =
  RAW_PYTHON_PRACTICE_KEYS;
