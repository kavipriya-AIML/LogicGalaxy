import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';

type PracticeAnswerKey = ServerQuestionAnswerKey & {
  reasoningSteps: string[];
};

/**
 * Authoritative server-side answer keys for the 50 Java practice questions.
 * Kept strictly out of the frontend bundle.
 */
const RAW_JAVA_PRACTICE_KEYS: Record<string, PracticeAnswerKey> = {
  // ================= EASY (15: java-p01 – java-p15) =================
  'java-p01': {
    questionId: 'java-p01',
    questionType: 'code_output',
    correctOption: '3.0',
    explanation:
      'Both operands in `total / boxes` are `int`, so integer division produces `3` before widening to `double` (`3.0`).',
    reasoningSteps: [
      'Evaluate the right-hand side `total / boxes` using `int` arithmetic: `7 / 2` truncates to `3`.',
      'Assign `3` to `double avg`, which widens it to `3.0`.',
      '`System.out.println(avg)` prints `3.0`.',
    ],
  },
  'java-p02': {
    questionId: 'java-p02',
    questionType: 'debugging',
    correctOption: 'double avg = (double) sum / count;',
    explanation:
      'Casting `sum` to `double` before division forces floating-point division (`15.0 / 4`), yielding `3.75`.',
    reasoningSteps: [
      'In `(double) (sum / count)`, parentheses evaluate `15 / 4` as integer division first (`3`).',
      'Casting one operand via `(double) sum / count` promotes `count` to `double` too.',
      'Floating-point division computes `15.0 / 4.0 = 3.75`.',
    ],
  },
  'java-p03': {
    questionId: 'java-p03',
    questionType: 'code_output',
    correctOption: 'fragile',
    explanation:
      'Java `String` instances are immutable; calling `label.toUpperCase()` returns a new `String` that is discarded because it is never reassigned.',
    reasoningSteps: [
      '`label` points to the immutable `String` `"fragile"`.',
      '`label.toUpperCase()` allocates `"FRAGILE"` and returns it, leaving `label` unchanged.',
      '`System.out.println(label)` prints `"fragile"`.',
    ],
  },
  'java-p04': {
    questionId: 'java-p04',
    questionType: 'code_output',
    correctOption: '409',
    explanation:
      '`substring(4, 7)` starts at index `4` (inclusive) and stops before index `7` (exclusive), extracting characters 4, 5, and 6 (`"409"`).',
    reasoningSteps: [
      'Index `"IND-4092"`: `0=I, 1=N, 2=D, 3=-, 4=4, 5=0, 6=9, 7=2`.',
      '`beginIndex` 4 is inclusive (`\'4\'`), and `endIndex` 7 is exclusive (`\'2\'`).',
      'Concatenating indices 4, 5, and 6 produces `"409"`.',
    ],
  },
  'java-p05': {
    questionId: 'java-p05',
    questionType: 'code_output',
    correctOption: '3',
    explanation:
      'A `HashSet` stores only unique elements, so the duplicate `"A12"` is ignored and the set holds three items.',
    reasoningSteps: [
      'Add `"A12"` -> `{"A12"}` (size 1).',
      'Add `"B04"` -> `{"A12", "B04"}` (size 2).',
      'Add `"A12"` again -> duplicate ignored (size 2).',
      'Add `"C09"` -> `{"A12", "B04", "C09"}` (size 3).',
    ],
  },
  'java-p06': {
    questionId: 'java-p06',
    questionType: 'scenario_mcq',
    correctOption: 'Queue<Ticket> queue = new ArrayDeque<>();',
    explanation:
      '`Queue<Ticket>` backed by `ArrayDeque` gives amortized O(1) tail insertion (`offer`) and head removal (`poll`) for FIFO ticket intake.',
    reasoningSteps: [
      'FIFO intake requires inserting at the tail and removing from the head.',
      '`HashSet` and `TreeSet` do not preserve FIFO arrival order.',
      '`Queue<Ticket> queue = new ArrayDeque<>()` is Java\'s standard FIFO queue idiom.',
    ],
  },
  'java-p07': {
    questionId: 'java-p07',
    questionType: 'code_output',
    correctOption: 'Standard:100',
    explanation:
      'The no-argument constructor chains to `Van(String, int)` via `this("Standard", 100)`, populating both fields before returning.',
    reasoningSteps: [
      '`new Van()` enters the no-arg constructor.',
      '`this("Standard", 100)` invokes the two-argument constructor on the same instance.',
      '`this.name` becomes `"Standard"` and `this.fuel` becomes `100`.',
      'Printing `v.name + ":" + v.fuel` outputs `Standard:100`.',
    ],
  },
  'java-p08': {
    questionId: 'java-p08',
    questionType: 'ordering',
    correctOption:
      'Declare private field → Validate in constructor → Expose getBalance() → Add validated deposit()',
    correctOrder: [
      'Declare the balance field as private double balance',
      'Initialize balance safely inside the constructor with validation',
      'Expose a read-only getBalance() getter method',
      'Add a deposit(double amount) method that rejects non-positive amounts',
    ],
    explanation:
      'Proper encapsulation hides the raw field first, guarantees valid construction, provides read access, and gates mutations through validated methods.',
    reasoningSteps: [
      'Start by marking `balance` as `private` to prevent direct external writes.',
      'Validate the initial balance inside the constructor.',
      'Expose `getBalance()` for safe read-only inspection.',
      'Add `deposit(double amount)` guarding against non-positive values.',
    ],
  },
  'java-p09': {
    questionId: 'java-p09',
    questionType: 'scenario_mcq',
    correctOption: 'public abstract',
    explanation:
      'Body-less method declarations inside a Java interface are implicitly `public abstract`.',
    reasoningSteps: [
      'Interface contracts must be accessible to implementing classes in any package (`public`).',
      'Because `charge(int cents)` has no method body, it must be implemented by concrete classes (`abstract`).',
      'Therefore the compiler treats it as `public abstract void charge(int cents);`.',
    ],
  },
  'java-p10': {
    questionId: 'java-p10',
    questionType: 'code_output',
    correctOption: 'UNASSIGNED',
    explanation:
      '`Objects.requireNonNullElse(zone, "UNASSIGNED")` returns its first argument when non-null, or the non-null fallback `"UNASSIGNED"` when `zone` is `null`.',
    reasoningSteps: [
      '`zone` is `null`.',
      '`Objects.requireNonNullElse` detects `zone == null` and checks that the fallback `"UNASSIGNED"` is non-null.',
      'It returns `"UNASSIGNED"`, which is printed.',
    ],
  },
  'java-p11': {
    questionId: 'java-p11',
    questionType: 'debugging',
    correctOption: 'if (patient != null && patient.isSenior()) { applyDiscount(); }',
    explanation:
      'Short-circuit `&&` evaluates left to right, so placing `patient != null` first prevents `patient.isSenior()` from running when `patient` is `null`.',
    reasoningSteps: [
      'When `patient` is `null`, calling `patient.isSenior()` on the left throws `NullPointerException`.',
      'Moving `patient != null` to the left short-circuits the `&&` expression to `false` safely.',
      'Avoid single `&`, which evaluates both sides regardless of the left result.',
    ],
  },
  'java-p12': {
    questionId: 'java-p12',
    questionType: 'code_output',
    correctOption: 'ERR then CLEAN',
    explanation:
      '`10 / 0` throws `ArithmeticException` skipping `"OK"`, the `catch` prints `"ERR"`, and `finally` always runs to print `"CLEAN"`.',
    reasoningSteps: [
      '`int ratio = 10 / 0;` throws `ArithmeticException`, skipping `println("OK")`.',
      'Control transfers to `catch (ArithmeticException e)`, printing `"ERR"`.',
      '`finally` executes afterward, printing `"CLEAN"`.',
    ],
  },
  'java-p13': {
    questionId: 'java-p13',
    questionType: 'scenario_mcq',
    correctOption: 'List<Integer> weights = new ArrayList<>();',
    explanation:
      'Java generic type arguments must be reference types, so primitive `int` must be replaced with its wrapper class `Integer`.',
    reasoningSteps: [
      'Type erasure represents generic type parameters as reference types (`Object` or their upper bound).',
      'Primitive `int` is not a subtype of `Object` and is rejected by `javac`.',
      'Use `Integer` (capitalized wrapper class in `java.lang`) with the diamond operator `<>`.',
    ],
  },
  'java-p14': {
    questionId: 'java-p14',
    questionType: 'code_output',
    correctOption: '2',
    explanation:
      'Only `120` and `200` satisfy `a >= 100`, so `.count()` returns `2`.',
    reasoningSteps: [
      'Stream elements: `50`, `120`, `80`, `200`.',
      'Apply predicate `a >= 100`: `50` (false), `120` (true), `80` (false), `200` (true).',
      '`.count()` counts the 2 matching elements and prints `2`.',
    ],
  },
  'java-p15': {
    questionId: 'java-p15',
    questionType: 'debugging',
    correctOption: 'worker.start();',
    explanation:
      'Calling `worker.start()` asks the JVM to spawn a new thread and invoke `run()` asynchronously; calling `worker.run()` executes synchronously on the caller thread.',
    reasoningSteps: [
      '`worker.run()` is a plain method call on the current (`main`) thread.',
      '`worker.start()` allocates a new call stack, schedules a separate OS/JVM thread, and invokes `run()` there.',
      'Replace `worker.run();` with `worker.start();`.',
    ],
  },

  // ================= MEDIUM (20: java-p16 – java-p35) =================
  'java-p16': {
    questionId: 'java-p16',
    questionType: 'code_output',
    correctOption: 'true false',
    explanation:
      'Autoboxed `Integer` values in `-128..127` come from the shared cache (`a == b` is `true`), whereas `128` creates distinct objects (`c == d` is `false`).',
    reasoningSteps: [
      '`Integer.valueOf(127)` hits the default Integer cache, so `a` and `b` reference the same object (`true`).',
      '`Integer.valueOf(128)` lies outside `-128..127`, allocating two separate objects (`false`).',
      'Always use `.equals()` to compare boxed wrapper values.',
    ],
  },
  'java-p17': {
    questionId: 'java-p17',
    questionType: 'code_output',
    correctOption: '-126',
    explanation:
      'Compound assignment `stock += 5` implicitly casts `(byte) (125 + 5)`, and `130` wraps around signed 8-bit bounds to `130 - 256 = -126`.',
    reasoningSteps: [
      'Compute `stock + 5` as `int`: `125 + 5 = 130`.',
      'Compound assignment `+=` applies an implicit narrowing cast `(byte) 130`.',
      'In signed 8-bit two\'s complement (`-128..127`), `130 - 256 = -126`.',
    ],
  },
  'java-p18': {
    questionId: 'java-p18',
    questionType: 'code_output',
    correctOption: 'A-1GOL',
    explanation:
      '`"LOG"` becomes `"LOG-A"`, then inserting `"1"` at index 3 yields `"LOG1-A"`, and reversing yields `"A-1GOL"`.',
    reasoningSteps: [
      'Start with `"LOG"`.',
      '`.append("-A")` mutates buffer to `"LOG-A"` (indices `0:L, 1:O, 2:G, 3:-, 4:A`).',
      '`.insert(3, "1")` produces `"LOG1-A"`.',
      '`.reverse()` reverses characters to `"A-1GOL"`.',
    ],
  },
  'java-p19': {
    questionId: 'java-p19',
    questionType: 'multi_select',
    correctOption: 'Escape regex dot in split(), strip() handles Unicode, equalsIgnoreCase() is non-mutating',
    correctOptions: [
      '"a.b".split("\\\\.") splits on a literal period because split() takes a regex',
      'strip() removes Unicode whitespace whereas trim() only removes characters <= U+0020',
      'equalsIgnoreCase() compares text ignoring letter case without mutating either String',
    ],
    explanation:
      '`split()` parses a regular expression (so `.` must be escaped as `\\.`), `strip()` handles Unicode whitespace, and `equalsIgnoreCase()` never mutates strings.',
    reasoningSteps: [
      'Unescaped `.` in `split(".")` is a regex wildcard matching every character, returning an empty array.',
      'Java string literal `"\\\\."` passes regex `\\.` to split on a literal period.',
      '`strip()` removes Unicode whitespace (`Character.isWhitespace`), unlike legacy `trim()`.',
      '`equalsIgnoreCase()` reads characters without mutating either immutable `String`.',
    ],
  },
  'java-p20': {
    questionId: 'java-p20',
    questionType: 'debugging',
    correctOption: 'cart.removeIf(item -> item.startsWith("PROMO_"));',
    explanation:
      'Removing elements through `cart.remove(item)` inside a for-each loop corrupts the fail-fast iterator; `removeIf(...)` removes matching entries safely in one pass.',
    reasoningSteps: [
      'The enhanced for-each loop uses a fail-fast `Iterator` checking `modCount`.',
      'Calling `cart.remove(item)` directly changes `modCount` behind the iterator\'s back, throwing `ConcurrentModificationException`.',
      '`cart.removeIf(...)` (or `Iterator.remove()`) updates the collection safely.',
    ],
  },
  'java-p21': {
    questionId: 'java-p21',
    questionType: 'code_output',
    correctOption: '[A, B, C]:40',
    explanation:
      'In a default insertion-order `LinkedHashMap`, updating an existing key `"B"` replaces its value (`40`) without changing its position in key iteration order.',
    reasoningSteps: [
      'Insert `"A" -> 20`, `"B" -> 15`, `"C" -> 30` (order: `[A, B, C]`).',
      '`rooms.put("B", 40)` updates `"B"`\'s value to `40` while keeping `"B"` between `"A"` and `"C"`.',
      'Printing `rooms.keySet() + ":" + rooms.get("B")` outputs `[A, B, C]:40`.',
    ],
  },
  'java-p22': {
    questionId: 'java-p22',
    questionType: 'code_output',
    correctOption: '10 5',
    explanation:
      'Field accesses bind statically to the reference type (`Ticket.base` is `10`), while overridden instance methods dispatch dynamically (`StudentTicket.fare()` returns `5`).',
    reasoningSteps: [
      '`t` has declared type `Ticket` and runtime object type `StudentTicket`.',
      '`t.base` resolves statically against `Ticket`, reading `10`.',
      '`t.fare()` dispatches dynamically to `StudentTicket.fare()`, which returns `StudentTicket.base` (`5`).',
      'Output is `10 5`.',
    ],
  },
  'java-p23': {
    questionId: 'java-p23',
    questionType: 'multi_select',
    correctOption: 'Equal objects share hashCode, equals is reflexive, equals(null) returns false',
    correctOptions: [
      'If a.equals(b) is true, then a.hashCode() == b.hashCode() must also be true',
      'equals() must be reflexive: a.equals(a) returns true for non-null a',
      'a.equals(null) must return false rather than throwing NullPointerException',
    ],
    explanation:
      'The `equals`/`hashCode` contract requires equal objects to share the same hash code, reflexivity, and returning `false` for `null` — hash collisions among unequal objects are allowed.',
    reasoningSteps: [
      'Equal keys must produce identical `hashCode()` values so `HashMap` finds them in the same bucket.',
      'The reverse is false: distinct objects may legally collide on the same hash code.',
      'Non-null objects must equal themselves (reflexive) and return `false` when compared to `null`.',
    ],
  },
  'java-p24': {
    questionId: 'java-p24',
    questionType: 'debugging',
    correctOption: 'Override public String status() in SmartHub (optionally calling WifiLogger.super.status())',
    explanation:
      'When two unrelated interfaces provide conflicting `default` methods with the same signature, the implementing class must explicitly override the method.',
    reasoningSteps: [
      'Both `WifiLogger` and `BleLogger` supply a `default String status()`.',
      'Java does not resolve the ambiguity by declaration order — `javac` fails to compile.',
      'Override `public String status()` in `SmartHub` and optionally delegate with `WifiLogger.super.status()` or `BleLogger.super.status()`.',
    ],
  },
  'java-p25': {
    questionId: 'java-p25',
    questionType: 'ordering',
    correctOption:
      'Start comparingDouble(price) → Chain thenComparing(name) → Call products.sort → Inspect sorted list',
    correctOrder: [
      'Start with Comparator.comparingDouble(Product::price)',
      'Chain .thenComparing(Product::name, String.CASE_INSENSITIVE_ORDER)',
      'Pass the composed Comparator to products.sort(byPriceThenName)',
      'Inspect the sorted products list with price ties ordered alphabetically',
    ],
    explanation:
      'Build the primary comparator first, chain the tie-breaker second, apply it to `products.sort(...)`, and then inspect the ordered result.',
    reasoningSteps: [
      'Create the primary comparator using `Comparator.comparingDouble(Product::price)`.',
      'Attach `.thenComparing(Product::name, String.CASE_INSENSITIVE_ORDER)` for ties.',
      'Pass the finished comparator to `products.sort(byPriceThenName)`.',
      'Verify the sorted list order.',
    ],
  },
  'java-p26': {
    questionId: 'java-p26',
    questionType: 'code_output',
    correctOption: 'NONE',
    explanation:
      'Trimming `"   "` yields `""`, which fails `!s.isEmpty()` and turns the `Optional` empty, so `.orElse("NONE")` returns `"NONE"`.',
    reasoningSteps: [
      '`Optional.ofNullable("   ")` is present with value `"   "`.',
      '`.map(String::trim)` transforms it to `Optional.of("")`.',
      '`.filter(s -> !s.isEmpty())` rejects `""`, producing `Optional.empty()`.',
      '`.orElse("NONE")` supplies the fallback `"NONE"`.',
    ],
  },
  'java-p27': {
    questionId: 'java-p27',
    questionType: 'scenario_mcq',
    correctOption:
      'orElse() evaluates its argument eagerly even when present; switch to .orElseGet(this::loadDefaultSettings)',
    explanation:
      'Java evaluates the expression passed to `orElse(...)` before calling `orElse()`, hitting the DB on every request; `orElseGet(Supplier)` runs only when the `Optional` is empty.',
    reasoningSteps: [
      'In Java, method call arguments are evaluated eagerly before entering the method.',
      'So `loadDefaultSettings()` runs on cache hits as well as cache misses.',
      '`.orElseGet(this::loadDefaultSettings)` accepts a lazy `Supplier` invoked only if the `Optional` is empty.',
    ],
  },
  'java-p28': {
    questionId: 'java-p28',
    questionType: 'scenario_mcq',
    correctOption:
      'IOException is a checked exception that must be caught or declared with throws; IllegalArgumentException is unchecked (RuntimeException)',
    explanation:
      'Checked exceptions like `IOException` are enforced at compile time via catch-or-specify, while `RuntimeException` subclasses like `IllegalArgumentException` are unchecked.',
    reasoningSteps: [
      '`IOException` extends `Exception` directly (not `RuntimeException`), so `javac` requires `try/catch` or `throws IOException`.',
      '`IllegalArgumentException` extends `RuntimeException`, making it unchecked.',
      'Never swallow `IOException` silently in an empty catch block.',
    ],
  },
  'java-p29': {
    questionId: 'java-p29',
    questionType: 'ordering',
    correctOption:
      'FileNotFoundException → IOException → Exception → finally',
    correctOrder: [
      'catch (FileNotFoundException e) { loadDefaults(); }',
      'catch (IOException e) { logIoFailure(e); }',
      'catch (Exception e) { logUnexpected(e); }',
      'finally { releaseLock(); }',
    ],
    explanation:
      'Java requires `catch` blocks ordered from most specific subclass to broadest superclass, followed by the `finally` block.',
    reasoningSteps: [
      '`FileNotFoundException` extends `IOException`, so it must come first.',
      '`IOException` extends `Exception`, so it must precede `catch (Exception e)`.',
      '`catch (Exception e)` acts as the broad fallback handler.',
      '`finally` always comes last to release resources.',
    ],
  },
  'java-p30': {
    questionId: 'java-p30',
    questionType: 'code_output',
    correctOption: 'beta',
    explanation:
      '`"beta".compareTo("alpha")` is positive (`\'b\' > \'a\'`), so `maxOf` returns `"beta"`.',
    reasoningSteps: [
      'Compiler infers `T = String`, which satisfies `Comparable<String>`.',
      '`"beta".compareTo("alpha")` compares `\'b\'` (98) minus `\'a\'` (97) = `+1` (`>= 0`).',
      'The ternary expression returns `a` (`"beta"`).',
    ],
  },
  'java-p31': {
    questionId: 'java-p31',
    questionType: 'multi_select',
    correctOption: 'Generics are invariant, new T() is erased, reading ? extends Number yields Number',
    correctOptions: [
      'List<String> is NOT a subtype of List<Object>',
      'Inside a generic class Box<T>, calling new T() fails to compile because of type erasure',
      'Reading an element from List<? extends Number> safely yields a Number reference',
    ],
    explanation:
      'Generics are invariant, erase `T` at runtime (preventing `new T()`), and allow safe reads as `Number` from `List<? extends Number>` while disallowing `list.add(42)`.',
    reasoningSteps: [
      '`List<String>` cannot be assigned to `List<Object>` because generics are invariant.',
      'Type erasure discards `T` before runtime, so `new T()` is illegal.',
      'Calling `list.add(42)` on `List<? extends Number>` fails because the backing list might be `List<Double>`.',
      'Every element in `List<? extends Number>` is guaranteed to be at least a `Number`, so reading is safe.',
    ],
  },
  'java-p32': {
    questionId: 'java-p32',
    questionType: 'code_output',
    correctOption: '0',
    explanation:
      'Stream intermediate operations such as `map()` are lazy and never execute without a terminal operation, so `log.size()` remains `0`.',
    reasoningSteps: [
      '`.stream()` and `.map(...)` only construct the lazy pipeline specification.',
      'No terminal operation (like `.toList()`, `.count()`, or `.forEach()`) is invoked.',
      'The lambda never runs, so `log` stays empty and `log.size()` prints `0`.',
    ],
  },
  'java-p33': {
    questionId: 'java-p33',
    questionType: 'code_output',
    correctOption: '50',
    explanation:
      'Mapping doubles `12, 8, 5` to `24, 16, 10`, and reducing from identity `0` with `Integer::sum` totals `50`.',
    reasoningSteps: [
      '`.map(x -> x * 2)` yields `24`, `16`, `10`.',
      '`.reduce(0, Integer::sum)` accumulates `0 + 24 + 16 + 10 = 50`.',
      '`System.out.println(units)` prints `50`.',
    ],
  },
  'java-p34': {
    questionId: 'java-p34',
    questionType: 'scenario_mcq',
    correctOption: 'volatile',
    explanation:
      'Marking `stopRequested` as `volatile` establishes a happens-before memory visibility guarantee so writes by one thread are promptly observed by other threads.',
    reasoningSteps: [
      'Without `volatile`, the reader thread may hoist or cache `stopRequested` in a CPU register indefinitely.',
      '`volatile` forbids stale thread-local caching of the flag and guarantees cross-thread visibility.',
      'Note that `volatile` solves visibility, not compound atomicity (like `count++`).',
    ],
  },
  'java-p35': {
    questionId: 'java-p35',
    questionType: 'multi_select',
    correctOption: 'shutdown() drains tasks, Future.get() blocks, unclosed non-daemon pools keep JVM alive',
    correctOptions: [
      'shutdown() stops accepting new tasks while allowing previously submitted tasks to finish',
      'Future.get() blocks the calling thread until the task completes, fails, or is cancelled',
      'Forgetting to shut down a pool with non-daemon threads can prevent the JVM from exiting',
    ],
    explanation:
      '`ExecutorService.shutdown()` drains queued tasks gracefully, `Future.get()` blocks for completion, and live non-daemon pool threads keep the JVM running until shut down.',
    reasoningSteps: [
      '`shutdown()` rejects new submissions while finishing existing work.',
      '`Future.get()` blocks until the task finishes or throws.',
      'Default fixed-pool workers are non-daemon threads, keeping the JVM alive if never closed.',
      '`submit()` never terminates the pool automatically.',
    ],
  },

  // ================= HARD (15: java-p36 – java-p50) =================
  'java-p36': {
    questionId: 'java-p36',
    questionType: 'code_output',
    correctOption: 'long',
    explanation:
      'Java overload resolution prefers primitive widening (`int` -> `long`) over autoboxing (`Integer`) and varargs (`int...`).',
    reasoningSteps: [
      'Phase 1 checks exact match and primitive widening: `int` widens to `long`, matching `route(long)`.',
      'Phase 2 (boxing to `Integer`) is never entered because Phase 1 succeeded.',
      'Phase 3 (varargs `int...`) has lowest priority.',
      'Therefore `route(id)` prints `long`.',
    ],
  },
  'java-p37': {
    questionId: 'java-p37',
    questionType: 'code_output',
    correctOption: 'true false true',
    explanation:
      '`"o" + "k"` is constant-folded into the pooled `"ok"` literal (`a == b` is `true`), runtime `part + "k"` allocates a new heap object (`a == c` is `false`), and `c.intern()` returns the pooled reference (`a == c.intern()` is `true`).',
    reasoningSteps: [
      '`a` and compile-time constant `b = "o" + "k"` point to the same interned literal -> `true`.',
      '`part` is a non-final variable, so `c = part + "k"` allocates a distinct `String` at runtime -> `false`.',
      '`c.intern()` looks up and returns the canonical pooled `"ok"` instance -> `true`.',
      'Output is `true false true`.',
    ],
  },
  'java-p38': {
    questionId: 'java-p38',
    questionType: 'debugging',
    correctOption:
      'Mutating a field used in hashCode() changes the lookup bucket; make map key fields immutable (e.g., Java record)',
    explanation:
      'Changing `key.floor` after `put()` alters `hashCode()`, sending `get(key)` to the wrong bucket even though the entry remains stored in the original bucket.',
    reasoningSteps: [
      '`cache.put(key, reservation)` stores the entry in the bucket computed from `floor = 2`.',
      'Mutating `key.floor = 3` changes `key.hashCode()` without rehashing the map.',
      '`cache.get(key)` searches the bucket for `floor = 3` and returns `null`.',
      'Use immutable keys (such as a Java `record`) so `hashCode()` and `equals()` never change.',
    ],
  },
  'java-p39': {
    questionId: 'java-p39',
    questionType: 'code_output',
    correctOption: '0',
    explanation:
      'Calling an overridable method from a superclass constructor runs the subclass override before subclass field initializers execute, printing the default `int` value `0`.',
    reasoningSteps: [
      'JVM allocates `CachePlugin` with all numeric fields zeroed (`size = 0`).',
      'Superclass constructor `Plugin()` runs before `CachePlugin`\'s initializer `int size = 42;`.',
      '`init()` dynamically dispatches to `CachePlugin.init()`, printing `0`.',
      'Only afterward is `size` initialized to `42`.',
    ],
  },
  'java-p40': {
    questionId: 'java-p40',
    questionType: 'scenario_mcq',
    correctOption:
      'The compiler fails with an error because the switch expression no longer covers all permitted subtypes',
    explanation:
      'Exhaustive `switch` expressions over a `sealed` hierarchy fail to compile as soon as a new permitted subtype is added without a matching `case` branch.',
    reasoningSteps: [
      'A `sealed` interface enumerates its exact closed set of subtypes.',
      'A pattern-matching `switch` expression without `default` must handle every permitted subtype.',
      'Adding `Wire` to `permits` turns unhandled `switch` sites into immediate compile-time errors.',
    ],
  },
  'java-p41': {
    questionId: 'java-p41',
    questionType: 'multi_select',
    correctOption: 'Exactly one abstract method, compiler guard via annotation, lambdas work without annotation',
    correctOptions: [
      'It must have exactly one abstract method (not counting public Object methods like toString)',
      'The @FunctionalInterface annotation makes the compiler fail if someone later adds a second abstract method',
      'A lambda expression can target any functional interface even if the annotation itself is omitted',
    ],
    explanation:
      'Functional interfaces require one abstract method (ignoring `default`, `static`, and public `Object` methods), lambdas do not require the annotation, and `@FunctionalInterface` acts as a compile-time safeguard.',
    reasoningSteps: [
      '`default`, `static`, and public `Object` method declarations do not violate SAM status.',
      '`@FunctionalInterface` forces `javac` to reject any extra abstract method added later.',
      'Any interface meeting the SAM rule can be targeted by a lambda even without the annotation.',
    ],
  },
  'java-p42': {
    questionId: 'java-p42',
    questionType: 'debugging',
    correctOption:
      'Collectors.toMap uses Map.merge internally, which rejects null values with Objects.requireNonNull; use a fallback or HashMap via collect()',
    explanation:
      'Even though `HashMap.put(k, null)` allows nulls, `Collectors.toMap` delegates to `Map.merge`, which throws `NullPointerException` on a `null` value.',
    reasoningSteps: [
      '`User::nickname` returns `null` for a user without a nickname.',
      '`Collectors.toMap` calls `map.merge(key, value, mergeFn)` internally.',
      '`Map.merge` executes `Objects.requireNonNull(value)`, throwing `NullPointerException`.',
      'Substitute a non-null fallback or collect with `HashMap::new` and `Map::put`.',
    ],
  },
  'java-p43': {
    questionId: 'java-p43',
    questionType: 'code_output',
    correctOption: 'BODY|CLOSE',
    explanation:
      'In try-with-resources, the `try` body exception (`"BODY"`) remains primary while the exception from `close()` (`"CLOSE"`) is attached via `getSuppressed()`.',
    reasoningSteps: [
      'The `try` body throws `RuntimeException("BODY")`.',
      'Before entering `catch`, Java automatically invokes `c.close()`, which throws `RuntimeException("CLOSE")`.',
      'Java preserves `"BODY"` as the primary exception `e` and attaches `"CLOSE"` at `e.getSuppressed()[0]`.',
      'Output is `BODY|CLOSE`.',
    ],
  },
  'java-p44': {
    questionId: 'java-p44',
    questionType: 'ordering',
    correctOption:
      'Open A & B → process() throws → Close B → Close A → catch & finally',
    correctOrder: [
      'Open Resource A, then open Resource B',
      'process() executes and throws an exception',
      'Resource B.close() runs',
      'Resource A.close() runs',
      'catch runs handle() and finally runs audit()',
    ],
    explanation:
      'Resources open left to right, the body throws, resources close in reverse LIFO order (`B` then `A`), and only then do `catch` and `finally` run.',
    reasoningSteps: [
      'Try-with-resources initializes `A` first, then `B`.',
      'The `try` body (`process()`) executes and throws.',
      'Automatic cleanup closes resources in LIFO order: `B.close()`, then `A.close()`.',
      'Finally control passes to `catch` (`handle()`) and `finally` (`audit()`).',
    ],
  },
  'java-p45': {
    questionId: 'java-p45',
    questionType: 'debugging',
    correctOption: 'static void copyAll(List<? extends Number> src, List<? super Number> dst)',
    explanation:
      'Under PECS (Producer Extends, Consumer Super), `src` produces `Number`s (`? extends Number`) and `dst` consumes `Number`s (`? super Number`).',
    reasoningSteps: [
      '`src` is only read from (Producer), so `List<? extends Number>` lets callers pass `List<Integer>` or `List<Double>`.',
      '`dst` is written into (Consumer), and `List<? extends Number>` rejects `.add(n)` for type safety.',
      'Typing `dst` as `List<? super Number>` permits adding any `Number` into `List<Number>` or `List<Object>`.',
    ],
  },
  'java-p46': {
    questionId: 'java-p46',
    questionType: 'scenario_mcq',
    correctOption:
      'Type erasure strips generic type arguments, leaving both methods with the identical bytecode signature export(List)',
    explanation:
      'Because Java erases generic type parameters during compilation, `export(List<String>)` and `export(List<Integer>)` collapse to the same bytecode method signature.',
    reasoningSteps: [
      'During compilation, `javac` removes `<String>` and `<Integer>` via type erasure.',
      'Both methods compile down to `export(List)`.',
      'A class cannot declare two methods with the identical erased parameter list.',
    ],
  },
  'java-p47': {
    questionId: 'java-p47',
    questionType: 'code_output',
    correctOption: '7,1',
    explanation:
      'The merge function `Integer::sum` combines the two `"api"` counts (`2 + 5 = 7`), leaving `"web"` at `1`.',
    reasoningSteps: [
      'Split tokens into `["api","2"]`, `["web","1"]`, and `["api","5"]`.',
      'Insert `"api" -> 2` and `"web" -> 1`.',
      'Duplicate key `"api"` merges via `Integer::sum(2, 5) = 7`.',
      'Prints `7,1`.',
    ],
  },
  'java-p48': {
    questionId: 'java-p48',
    questionType: 'debugging',
    correctOption: 'List<Integer> out = nums.parallelStream().filter(n -> n % 2 == 0).toList();',
    explanation:
      'Mutating a shared non-thread-safe `ArrayList` from `parallelStream().forEach(...)` creates a data race; collecting via `.toList()` merges thread-local buffers safely.',
    reasoningSteps: [
      'Multiple ForkJoin threads calling `out.add(...)` simultaneously race on `ArrayList`\'s internal array and size counter.',
      'Making the reference `final` does not synchronize list mutation.',
      'Replacing the side effect with `.toList()` (or `Collectors.toList()`) performs safe parallel reduction.',
    ],
  },
  'java-p49': {
    questionId: 'java-p49',
    questionType: 'debugging',
    correctOption:
      'Always acquire the two account locks in a consistent global order (e.g., ordered by account ID)',
    explanation:
      'Enforcing a consistent global lock acquisition order eliminates the circular-wait condition required for deadlock.',
    reasoningSteps: [
      'Deadlock happens when Thread 1 holds `acctA` waiting for `acctB` while Thread 2 holds `acctB` waiting for `acctA`.',
      'Swapping the lock order simply flips who blocks whom.',
      'Sorting the two accounts by a canonical key (like account ID) ensures both threads always lock in the same order.',
    ],
  },
  'java-p50': {
    questionId: 'java-p50',
    questionType: 'ordering',
    correctOption:
      'T1 reads 0 → T2 reads 0 → T1 writes 1 → T2 writes 1',
    correctOrder: [
      'Thread 1 reads count (0) and computes 0 + 1',
      'Thread 2 reads count (0) and computes 0 + 1',
      'Thread 1 writes 1 back to count',
      'Thread 2 writes 1 back to count (overwriting Thread 1)',
    ],
    explanation:
      '`count++` is a non-atomic read-modify-write sequence. When both threads read `0` before either writes, the second write overwrites the first, leaving `count = 1`.',
    reasoningSteps: [
      '`volatile` guarantees each read sees the latest committed write, not atomicity across read + add + write.',
      'Thread 1 reads `0` and Thread 2 also reads `0` before any write commits.',
      'Thread 1 writes `1`, then Thread 2 writes `1`, losing one increment.',
      'Use `AtomicInteger.incrementAndGet()` or `synchronized` for atomic increments.',
    ],
  },
};

export const JAVA_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> =
  RAW_JAVA_PRACTICE_KEYS;
