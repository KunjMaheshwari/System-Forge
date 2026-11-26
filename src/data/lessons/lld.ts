import type { Lesson } from "@/types/lesson";

interface LldSpec {
  slug: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  summary: string;
  requirements: string[];
  entities: string[];
  uml: string;
  patterns: string[];
  filename: string;
  code: string;
  annotations: { lines: string; explanation: string }[];
  edgeCases: string[];
  extensions: string[];
  quiz: { q: string; opts: [string, string, string, string]; correct: "A" | "B" | "C" | "D"; exp: string };
}

const LLD_SPECS: LldSpec[] = [
  {
    slug: "elevator-system",
    title: "LLD: Elevator System (Starvation-Free LOOK Scheduler)",
    difficulty: "Intermediate",
    minutes: 22,
    summary:
      "Design a thread-safe multi-floor elevator dispatcher using a direction-aware LOOK scheduling algorithm, fair ReentrantLock concurrency, and clean state transitions.",
    requirements: [
      "Track current floor and travel direction (UP, DOWN, IDLE).",
      "Serve all pending requests in the current travel direction before reversing (LOOK algorithm).",
      "Handle requests on the current floor, requests arriving mid-travel, and empty queues safely.",
      "Prevent directional starvation and guarantee thread safety under concurrent rider calls.",
    ],
    entities: ["ElevatorDispatcher (state + LOOK queue)", "Direction enum (UP, DOWN, IDLE)", "ElevatorRequest record(floor, direction)", "DoorState enum"],
    uml: `+-----------------------------------+
|        ElevatorDispatcher         |
+-----------------------------------+
| - lock: ReentrantLock(fair=true)  |
| - upStops: TreeSet<Integer>       |
| - downStops: TreeSet<Integer>     |
| - currentFloor: int               |
| - direction: Direction            |
+-----------------------------------+
| + requestFloor(floor: int): void  |
| + step(): OptionalInt             |
| + getDirection(): Direction       |
+-----------------------------------+`,
    patterns: ["State", "Strategy (Scheduling Policy)", "Observer (Floor Display)"],
    filename: "ElevatorDispatcher.java",
    code: `package com.systemforge.algorithms;

import java.util.OptionalInt;
import java.util.TreeSet;
import java.util.concurrent.locks.ReentrantLock;

public final class ElevatorDispatcher {
    public enum Direction { UP, DOWN, IDLE }

    private final ReentrantLock lock = new ReentrantLock(true);
    private final TreeSet<Integer> upStops = new TreeSet<>();
    private final TreeSet<Integer> downStops = new TreeSet<>();
    private final int minFloor;
    private final int maxFloor;
    private int currentFloor;
    private Direction direction = Direction.IDLE;

    public ElevatorDispatcher(int minFloor, int maxFloor, int initialFloor) {
        if (minFloor > maxFloor || initialFloor < minFloor || initialFloor > maxFloor) {
            throw new IllegalArgumentException("Invalid floor bounds");
        }
        this.minFloor = minFloor;
        this.maxFloor = maxFloor;
        this.currentFloor = initialFloor;
    }

    public void requestFloor(int floor) {
        if (floor < minFloor || floor > maxFloor) {
            throw new IllegalArgumentException("Floor out of bounds: " + floor);
        }
        lock.lock();
        try {
            if (floor == currentFloor) return;
            if (floor > currentFloor) {
                upStops.add(floor);
                if (direction == Direction.IDLE) direction = Direction.UP;
            } else {
                downStops.add(floor);
                if (direction == Direction.IDLE) direction = Direction.DOWN;
            }
        } finally {
            lock.unlock();
        }
    }

    public OptionalInt step() {
        lock.lock();
        try {
            if (upStops.isEmpty() && downStops.isEmpty()) {
                direction = Direction.IDLE;
                return OptionalInt.empty();
            }
            if (direction == Direction.UP || direction == Direction.IDLE) {
                Integer nextUp = upStops.ceiling(currentFloor);
                if (nextUp != null) {
                    upStops.remove(nextUp);
                    currentFloor = nextUp;
                    if (upStops.isEmpty() && !downStops.isEmpty()) direction = Direction.DOWN;
                    else if (upStops.isEmpty()) direction = Direction.IDLE;
                    return OptionalInt.of(currentFloor);
                }
                direction = Direction.DOWN;
            }
            Integer nextDown = downStops.floor(currentFloor);
            if (nextDown != null) {
                downStops.remove(nextDown);
                currentFloor = nextDown;
                if (downStops.isEmpty() && !upStops.isEmpty()) direction = Direction.UP;
                else if (downStops.isEmpty()) direction = Direction.IDLE;
                return OptionalInt.of(currentFloor);
            }
            // Fallback if requests exist strictly above while heading down
            if (!upStops.isEmpty()) {
                direction = Direction.UP;
                Integer fallback = upStops.pollFirst();
                currentFloor = fallback;
                return OptionalInt.of(currentFloor);
            }
            direction = Direction.IDLE;
            return OptionalInt.empty();
        } finally {
            lock.unlock();
        }
    }

    public int getCurrentFloor() { lock.lock(); try { return currentFloor; } finally { lock.unlock(); } }
    public Direction getDirection() { lock.lock(); try { return direction; } finally { lock.unlock(); } }
}`,
    annotations: [
      { lines: "10–12", explanation: "Two TreeSets partition stops above and below the cabin in O(log F) while ReentrantLock(true) guarantees FIFO thread fairness." },
      { lines: "53–62", explanation: "LOOK upward sweep uses ceiling(currentFloor) to serve strictly ascending stops, reversing to DOWN only when no higher stops remain." },
      { lines: "64–72", explanation: "LOOK downward sweep uses floor(currentFloor) to serve descending stops before reversing back UP—preventing directional starvation." },
    ],
    edgeCases: [
      "Request for the current floor is treated as an immediate door-open no-op.",
      "New request below currentFloor while traveling UP is queued into downStops and served on the return sweep.",
      "Empty queues transition direction cleanly back to IDLE.",
    ],
    extensions: ["Multi-car ElevatorBank coordinator scoring nearest car by direction & load", "Express/VIP floor access control", "Weight sensor overload state"],
    quiz: {
      q: "How does LOOK scheduling improve over basic SCAN (elevator) scheduling?",
      opts: ["It serves requests in random order", "It reverses direction at the furthest requested floor instead of traveling all the way to the top/bottom shaft end", "It ignores downward requests", "It requires O(N^2) time per step"],
      correct: "B",
      exp: "LOOK reverses as soon as no further requests exist in the current direction, eliminating wasted travel to empty end floors.",
    },
  },
  {
    slug: "parking-lot",
    title: "LLD: Multi-Level Parking Lot & Dynamic Pricing",
    difficulty: "Beginner",
    minutes: 18,
    summary: "Model vehicle types, floor spot allocation, concurrent entry gates, tickets, and pluggable pricing strategies.",
    requirements: ["Multiple floors with Compact, Large, EV, and Motorcycle spots", "Atomic spot assignment across concurrent entry gates", "Hourly/tiered pricing strategy on exit"],
    entities: ["ParkingLot", "ParkingFloor", "ParkingSpot", "Vehicle (sealed hierarchy)", "Ticket", "PricingStrategy"],
    uml: `ParkingLot 1──* ParkingFloor 1──* ParkingSpot
ParkingLot ──► PricingStrategy (Strategy Pattern)
Ticket ──► Vehicle, ParkingSpot, entryTime`,
    patterns: ["Strategy (Pricing)", "Factory (Vehicle/Ticket)", "Singleton (Lot Coordinator)"],
    filename: "ParkingLotService.java",
    code: `package com.systemforge.lld.parking;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

public final class ParkingLotService {
    public enum SpotType { MOTORCYCLE, COMPACT, LARGE }
    public record Ticket(String ticketId, String spotId, SpotType type, Instant entryTime) {}

    public interface PricingStrategy {
        BigDecimal calculate(SpotType type, Duration duration);
    }

    private final Map<SpotType, Deque<String>> freeSpots = new EnumMap<>(SpotType.class);
    private final Map<String, Ticket> activeTickets = new ConcurrentHashMap<>();
    private final PricingStrategy pricing;

    public ParkingLotService(PricingStrategy pricing) {
        this.pricing = pricing;
        for (SpotType t : SpotType.values()) freeSpots.put(t, new ArrayDeque<>());
    }

    public synchronized void addSpot(SpotType type, String spotId) {
        freeSpots.get(type).addLast(spotId);
    }

    public synchronized Optional<Ticket> park(SpotType type) {
        String spotId = freeSpots.get(type).pollFirst();
        if (spotId == null) return Optional.empty();
        Ticket ticket = new Ticket(UUID.randomUUID().toString(), spotId, type, Instant.now());
        activeTickets.put(ticket.ticketId(), ticket);
        return Optional.of(ticket);
    }

    public synchronized BigDecimal leave(String ticketId) {
        Ticket ticket = activeTickets.remove(ticketId);
        if (ticket == null) throw new IllegalArgumentException("Unknown ticket: " + ticketId);
        freeSpots.get(ticket.type()).addLast(ticket.spotId());
        return pricing.calculate(ticket.type(), Duration.between(ticket.entryTime(), Instant.now()));
    }
}`,
    annotations: [
      { lines: "13–15", explanation: "PricingStrategy decouples billing rules (flat, hourly, surge) from spot allocation." },
      { lines: "30–36", explanation: "Synchronized park/leave guarantees two entry gates never assign the same spot." },
    ],
    edgeCases: ["Lot full returns Optional.empty()", "Duplicate exit attempt throws IllegalArgumentException"],
    extensions: ["Nearest-spot PriorityQueue per entry gate", "EV charger kWh billing add-on"],
    quiz: {
      q: "Which design pattern best supports swapping hourly, weekend, and EV surge billing without changing ParkingLotService?",
      opts: ["Singleton", "Strategy", "Flyweight", "Memento"],
      correct: "B",
      exp: "Strategy encapsulates interchangeable pricing algorithms behind a clean interface.",
    },
  },
  {
    slug: "rate-limiter",
    title: "LLD: Thread-Safe Token Bucket Rate Limiter",
    difficulty: "Intermediate",
    minutes: 18,
    summary: "Implement a lock-free / fine-grained concurrent Token Bucket rate limiter in Java 21 using monotonic `System.nanoTime()`.",
    requirements: ["Configurable capacity and refill rate per client key", "Thread-safe per-key buckets without global lock contention", "Immune to wall-clock NTP jumps"],
    entities: ["RateLimiter interface", "TokenBucketLimiter", "BucketState"],
    uml: `RateLimiter (interface) ◄── TokenBucketLimiter
  └── ConcurrentHashMap<String, Bucket> (per-key synchronized refill)`,
    patterns: ["Strategy (Algorithm)", "Decorator (HTTP Filter)"],
    filename: "TokenBucketRateLimiter.java",
    code: `package com.systemforge.lld.ratelimit;

import java.util.concurrent.ConcurrentHashMap;

public final class TokenBucketRateLimiter {
    private static final class Bucket {
        double tokens;
        long lastRefillNanos;
        Bucket(double capacity, long nowNanos) {
            this.tokens = capacity;
            this.lastRefillNanos = nowNanos;
        }
    }

    private final double capacity;
    private final double refillPerSecond;
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    public TokenBucketRateLimiter(double capacity, double refillPerSecond) {
        this.capacity = capacity;
        this.refillPerSecond = refillPerSecond;
    }

    public boolean allowRequest(String clientKey) {
        long now = System.nanoTime();
        Bucket bucket = buckets.computeIfAbsent(clientKey, k -> new Bucket(capacity, now));
        synchronized (bucket) {
            double elapsedSec = (now - bucket.lastRefillNanos) / 1_000_000_000.0;
            bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSec * refillPerSecond);
            bucket.lastRefillNanos = now;
            if (bucket.tokens >= 1.0) {
                bucket.tokens -= 1.0;
                return true;
            }
            return false;
        }
    }
}`,
    annotations: [
      { lines: "25", explanation: "System.nanoTime() is monotonic and immune to NTP clock rollbacks." },
      { lines: "27", explanation: "Synchronizing on the individual client Bucket eliminates global contention across different tenants." },
    ],
    edgeCases: ["Evict stale client keys via Caffeine/LRU to prevent unbounded map growth", "Sub-millisecond fractional token refill"],
    extensions: ["Redis Lua distributed backend implementation of the same RateLimiter interface"],
    quiz: {
      q: "Why should an in-memory Token Bucket use `System.nanoTime()` instead of `System.currentTimeMillis()`?",
      opts: ["nanoTime is shorter to type", "nanoTime is monotonic and unaffected by NTP wall-clock jumps", "currentTimeMillis is deprecated", "nanoTime persists across restarts"],
      correct: "B",
      exp: "Wall clocks can jump backward during NTP sync, which would produce negative elapsed times and stall token refills.",
    },
  },
  {
    slug: "splitwise",
    title: "LLD: Splitwise Expense Sharing & Debt Simplification",
    difficulty: "Intermediate",
    minutes: 20,
    summary: "Model equal, exact, and percentage expense splits with BigDecimal precision and greedy min-cash-flow debt settlement.",
    requirements: ["Support EQUAL, EXACT, and PERCENT splits", "Use BigDecimal to avoid floating-point cent drift", "Compute minimal settlement transfers across a group"],
    entities: ["Expense", "SplitStrategy", "BalanceSheet", "Settlement(from, to, amount)"],
    uml: `ExpenseService ──► SplitStrategy (Equal / Exact / Percent)
BalanceSheet ──► Map<UserId, BigDecimal> netBalances ──► simplifyDebts()`,
    patterns: ["Strategy (Split Calculation)", "Factory (Split Validation)"],
    filename: "DebtSimplifier.java",
    code: `package com.systemforge.lld.splitwise;

import java.math.BigDecimal;
import java.util.*;

public final class DebtSimplifier {
    public record Settlement(String fromUser, String toUser, BigDecimal amount) {}

    public List<Settlement> simplify(Map<String, BigDecimal> netBalances) {
        PriorityQueue<Map.Entry<String, BigDecimal>> debtors =
            new PriorityQueue<>(Comparator.comparing(Map.Entry::getValue));
        PriorityQueue<Map.Entry<String, BigDecimal>> creditors =
            new PriorityQueue<>((a, b) -> b.getValue().compareTo(a.getValue()));

        for (var e : netBalances.entrySet()) {
            int cmp = e.getValue().compareTo(BigDecimal.ZERO);
            if (cmp < 0) debtors.add(Map.entry(e.getKey(), e.getValue()));
            else if (cmp > 0) creditors.add(Map.entry(e.getKey(), e.getValue()));
        }

        List<Settlement> plan = new ArrayList<>();
        while (!debtors.isEmpty() && !creditors.isEmpty()) {
            var d = debtors.poll();
            var c = creditors.poll();
            BigDecimal settle = d.getValue().abs().min(c.getValue());
            plan.add(new Settlement(d.getKey(), c.getKey(), settle));
            BigDecimal remDebt = d.getValue().add(settle);
            BigDecimal remCred = c.getValue().subtract(settle);
            if (remDebt.compareTo(BigDecimal.ZERO) < 0) debtors.add(Map.entry(d.getKey(), remDebt));
            if (remCred.compareTo(BigDecimal.ZERO) > 0) creditors.add(Map.entry(c.getKey(), remCred));
        }
        return plan;
    }
}`,
    annotations: [
      { lines: "10–13", explanation: "Two heaps match the largest debtor with the largest creditor greedily in O(N log N)." },
      { lines: "25", explanation: "BigDecimal arithmetic prevents IEEE-754 floating-point penny rounding errors." },
    ],
    edgeCases: ["Remainder pennies on 3-way $10 split (assign remainder deterministically)", "Zero net balance users skipped"],
    extensions: ["Multi-currency FX rates", "Group-level vs global debt simplification toggle"],
    quiz: {
      q: "Why must financial split applications use `BigDecimal` instead of `double` in Java?",
      opts: ["BigDecimal is faster than double", "Binary floating-point cannot represent decimal fractions like 0.1 exactly, causing cent drift", "double cannot be negative", "PriorityQueue rejects doubles"],
      correct: "B",
      exp: "Exact base-10 arithmetic via BigDecimal (or integer minor units like cents) guarantees debits and credits balance to the exact cent.",
    },
  },
  {
    slug: "movie-ticket-booking",
    title: "LLD: Movie Ticket Booking & Concurrent Seat Locks",
    difficulty: "Intermediate",
    minutes: 18,
    summary: "Prevent double-booking of cinema seats with time-bounded seat holds, optimistic versioning, and booking state transitions.",
    requirements: ["Search shows by city/movie", "Temporarily lock selected seats with TTL", "Confirm or release seats atomically"],
    entities: ["Show", "Seat", "SeatLockManager", "Booking"],
    uml: `BookingService ──► SeatLockManager (ConcurrentHashMap + expiry Instant)
Booking (CREATED → CONFIRMED | EXPIRED | CANCELLED)`,
    patterns: ["State (Booking Lifecycle)", "Strategy (Seat Pricing)"],
    filename: "SeatLockManager.java",
    code: `package com.systemforge.lld.booking;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

public final class SeatLockManager {
    public record SeatLock(String userId, Instant expiresAt) {
        boolean isExpired(Instant now) { return now.isAfter(expiresAt); }
    }

    private final ConcurrentHashMap<String, SeatLock> locks = new ConcurrentHashMap<>();

    public boolean tryLock(String showSeatKey, String userId, Duration ttl) {
        Instant now = Instant.now();
        SeatLock result = locks.compute(showSeatKey, (k, existing) -> {
            if (existing == null || existing.isExpired(now) || existing.userId().equals(userId)) {
                return new SeatLock(userId, now.plus(ttl));
            }
            return existing;
        });
        return result.userId().equals(userId);
    }

    public void unlock(String showSeatKey, String userId) {
        locks.computeIfPresent(showSeatKey, (k, existing) ->
            existing.userId().equals(userId) ? null : existing);
    }
}`,
    annotations: [
      { lines: "16–21", explanation: "ConcurrentHashMap.compute executes atomically per key, reclaiming expired locks inline without a separate cleanup lock." },
    ],
    edgeCases: ["Multi-seat reservation must acquire locks in sorted seatId order to prevent deadlocks"],
    extensions: ["Distributed Redis SET NX PX backing store for multi-instance deployments"],
    quiz: {
      q: "How do you prevent deadlocks when User A books seats [A1, A2] while User B books [A2, A1]?",
      opts: ["Use random sleep", "Sort seat IDs canonically before acquiring locks", "Disable locking", "Lock the entire database"],
      correct: "B",
      exp: "Canonical lock ordering breaks the circular-wait condition required for deadlocks.",
    },
  },
  {
    slug: "vending-machine",
    title: "LLD: Vending Machine (Exhaustive Sealed State Pattern)",
    difficulty: "Beginner",
    minutes: 15,
    summary: "Model idle, coin-inserted, dispensing, and out-of-stock transitions cleanly using Java 21 sealed state interfaces.",
    requirements: ["Accept coins/notes", "Validate item selection & stock", "Dispense item + exact change", "Support cancel/refund"],
    entities: ["VendingMachine", "MachineState (sealed)", "Inventory", "Coin"],
    uml: `MachineState (sealed): IdleState | HasMoneyState | DispensingState`,
    patterns: ["State Pattern", "Factory"],
    filename: "VendingState.java",
    code: `package com.systemforge.lld.vending;

public sealed interface VendingState permits VendingState.Idle, VendingState.HasMoney, VendingState.Dispensing {
    record Idle() implements VendingState {}
    record HasMoney(int balanceCents) implements VendingState {}
    record Dispensing(String itemCode, int changeCents) implements VendingState {}

    static VendingState insertCoin(VendingState state, int cents) {
        return switch (state) {
            case Idle() -> new HasMoney(cents);
            case HasMoney(int bal) -> new HasMoney(bal + cents);
            case Dispensing d -> throw new IllegalStateException("Dispensing in progress");
        };
    }
}`,
    annotations: [
      { lines: "3–6", explanation: "Java 21 sealed interfaces + records guarantee exhaustive compiler-checked state transitions." },
    ],
    edgeCases: ["Insufficient change in coin drawer", "Item out of stock refunds full balance"],
    extensions: ["Contactless card payment adapter", "Remote inventory telemetry"],
    quiz: {
      q: "What compile-time benefit do Java 21 sealed interfaces give the State pattern?",
      opts: ["Faster garbage collection", "Exhaustive switch verification ensures no state transition is accidentally omitted", "Automatic SQL mapping", "Zero memory usage"],
      correct: "B",
      exp: "The compiler verifies every permitted state subtype is handled in pattern-matching switches.",
    },
  },
  {
    slug: "library-management",
    title: "LLD: Library Management System",
    difficulty: "Beginner",
    minutes: 15,
    summary: "Separate catalog Book metadata from physical BookCopy items, loans, reservations, and overdue fine calculations.",
    requirements: ["Distinguish Book (ISBN) from physical BookCopy (barcode)", "Checkout, return, reserve, and fine calculation", "Search by title, author, ISBN"],
    entities: ["Book", "BookCopy", "Member", "Loan", "ReservationQueue"],
    uml: `Book (ISBN) 1──* BookCopy (barcode, status)
Member 1──* Loan ──1 BookCopy`,
    patterns: ["Observer (Hold Available Notification)", "Strategy (Fine Policy)"],
    filename: "LibraryCatalog.java",
    code: `package com.systemforge.lld.library;

import java.time.LocalDate;
import java.util.*;

public final class LibraryCatalog {
    public record BookCopy(String barcode, String isbn, boolean checkedOut) {}
    public record Loan(String barcode, String memberId, LocalDate dueDate) {}

    private final Map<String, BookCopy> copies = new HashMap<>();
    private final Map<String, Loan> activeLoans = new HashMap<>();

    public Loan checkout(String barcode, String memberId, int loanDays) {
        BookCopy copy = copies.get(barcode);
        if (copy == null || copy.checkedOut()) throw new IllegalStateException("Copy unavailable");
        copies.put(barcode, new BookCopy(barcode, copy.isbn(), true));
        Loan loan = new Loan(barcode, memberId, LocalDate.now().plusDays(loanDays));
        activeLoans.put(barcode, loan);
        return loan;
    }
}`,
    annotations: [{ lines: "7", explanation: "Separating BookCopy (physical barcode) from Book (ISBN) models multiple copies cleanly." }],
    edgeCases: ["Max active loan quota per member", "Reserved book returned triggers Observer notification to next member in FIFO queue"],
    extensions: ["Digital e-book license seats", "Inter-branch transfers"],
    quiz: {
      q: "Why should a Library system model `Book` and `BookCopy` as two separate entities?",
      opts: ["To use more tables", "Because one ISBN (Book) can have many physical copies with independent checkout statuses and barcodes", "ISBNs change daily", "Members borrow ISBNs directly"],
      correct: "B",
      exp: "Decoupling bibliographic metadata from physical inventory tracks individual copy availability and damage history cleanly.",
    },
  },
  {
    slug: "chess",
    title: "LLD: Chess Game Engine",
    difficulty: "Intermediate",
    minutes: 20,
    summary: "Model an 8×8 board, polymorphic Piece movement rules, move validation (check/checkmate), and Command-based undo history.",
    requirements: ["Validate legal moves per piece type", "Detect check, checkmate, and stalemate", "Support move history and undo"],
    entities: ["Board", "Square", "Piece (polymorphic)", "Move (Command)", "Game"],
    uml: `Game ──1 Board (Square[8][8]) ──* Piece (King/Queen/Rook/Bishop/Knight/Pawn)
Game ──* Move (Command stack for undo/replay)`,
    patterns: ["Command (Move History)", "Polymorphism / Strategy (Piece Rules)", "Factory"],
    filename: "ChessMove.java",
    code: `package com.systemforge.lld.chess;

public final class ChessMove {
    public enum Color { WHITE, BLACK }
    public record Pos(int row, int col) {
        public boolean inBounds() { return row >= 0 && row < 8 && col >= 0 && col < 8; }
    }
    public interface Piece {
        Color color();
        boolean canMove(Pos from, Pos to);
    }
    public record Knight(Color color) implements Piece {
        public boolean canMove(Pos from, Pos to) {
            int dr = Math.abs(from.row() - to.row());
            int dc = Math.abs(from.col() - to.col());
            return to.inBounds() && ((dr == 2 && dc == 1) || (dr == 1 && dc == 2));
        }
    }
}`,
    annotations: [{ lines: "8–17", explanation: "Polymorphic Piece interface lets Board validate movement without giant switch statements." }],
    edgeCases: ["Castling through check", "En passant capture", "Pawn promotion"],
    extensions: ["PGN export", "Chess clock timer threads"],
    quiz: {
      q: "Which pattern makes implementing move history, undo, and PGN replay cleanest in a Chess engine?",
      opts: ["Singleton", "Command", "Flyweight", "Adapter"],
      correct: "B",
      exp: "Encapsulating each move (origin, destination, captured piece) as a Command object enables trivial undo/redo and serialization.",
    },
  },
  {
    slug: "snake-and-ladder",
    title: "LLD: Snake and Ladder Game",
    difficulty: "Beginner",
    minutes: 14,
    summary: "Design an extensible board game with configurable board size, jump entities (snakes/ladders), pluggable dice, and turn queues.",
    requirements: ["Configurable N×N board", "Prevent overlapping snake/ladder start cells", "Support N players in FIFO turn order"],
    entities: ["Board", "Jump(start, end)", "DiceStrategy", "Player", "GameEngine"],
    uml: `GameEngine ──► Board (Map<Integer, Integer> jumps) + Queue<Player> + DiceStrategy`,
    patterns: ["Strategy (Dice)", "Builder (Board Setup)"],
    filename: "SnakeLadderBoard.java",
    code: `package com.systemforge.lld.snakeladder;

import java.util.*;

public final class SnakeLadderBoard {
    private final int size;
    private final Map<Integer, Integer> jumps = new HashMap<>();

    public SnakeLadderBoard(int size) { this.size = size; }

    public void addJump(int start, int end) {
        if (start == end || start <= 1 || start >= size) throw new IllegalArgumentException("Invalid jump");
        if (jumps.containsKey(start)) throw new IllegalStateException("Duplicate jump start");
        jumps.put(start, end);
    }

    public int nextPosition(int current, int roll) {
        int candidate = current + roll;
        if (candidate > size) return current;
        return jumps.getOrDefault(candidate, candidate);
    }
}`,
    annotations: [{ lines: "17–20", explanation: "Single unified jump map models both snakes (start > end) and ladders (start < end) without duplicated classes." }],
    edgeCases: ["Exact roll required to land on final square", "Cycle detection when chaining jumps"],
    extensions: ["Multi-dice or crooked-dice Strategy", "Three consecutive 6s rule"],
    quiz: {
      q: "Why can Snakes and Ladders share a single `Jump(start, end)` abstraction?",
      opts: ["Because they are identical mathematically—only the sign of (end - start) differs", "Java forbids two classes", "To disable validation", "Snakes move upward"],
      correct: "A",
      exp: "Both map a landing square to a target square; unifying them eliminates duplicated traversal logic.",
    },
  },
  {
    slug: "atm",
    title: "LLD: ATM Machine (State + Chain of Responsibility)",
    difficulty: "Intermediate",
    minutes: 18,
    summary: "Combine the State pattern for card/PIN session flow with Chain of Responsibility for greedy cash note dispensing.",
    requirements: ["Card insertion, PIN auth, balance check, cash withdrawal", "Dispense optimal denominations ($100, $50, $20)", "Atomic rollback if dispenser lacks exact denominations"],
    entities: ["ATMMachine", "ATMState", "CashDispenserChain", "BankServiceProxy"],
    uml: `ATMState (Idle → HasCard → Authenticated → Dispensing)
CashDispenser: HundredHandler ──► FiftyHandler ──► TwentyHandler`,
    patterns: ["State", "Chain of Responsibility (Cash Dispenser)", "Proxy (Bank Network)"],
    filename: "CashDispenserChain.java",
    code: `package com.systemforge.lld.atm;

import java.util.*;

public final class CashDispenserChain {
    private final int denomination;
    private int count;
    private final CashDispenserChain next;

    public CashDispenserChain(int denomination, int count, CashDispenserChain next) {
        this.denomination = denomination;
        this.count = count;
        this.next = next;
    }

    public boolean canDispense(int amount, Map<Integer, Integer> plan) {
        int use = Math.min(amount / denomination, count);
        int remainder = amount - use * denomination;
        if (use > 0) plan.put(denomination, use);
        if (remainder == 0) return true;
        return next != null && next.canDispense(remainder, plan);
    }
}`,
    annotations: [{ lines: "16–22", explanation: "Two-phase dry-run (`canDispense`) verifies exact change exists before debiting the user's bank account." }],
    edgeCases: ["Insufficient cash in specific denomination", "Card retained after 3 failed PIN attempts"],
    extensions: ["Deposit envelope slot", "Receipt printer decorator"],
    quiz: {
      q: "Why should the ATM run `canDispense()` before calling the remote bank debit API?",
      opts: ["To save bandwidth", "To fail fast locally if the machine cannot assemble exact notes, avoiding unnecessary bank debits and reversals", "Because Java requires it", "To skip PIN validation"],
      correct: "B",
      exp: "Validating local cash availability before debiting prevents avoidable financial reversals.",
    },
  },
  {
    slug: "food-ordering",
    title: "LLD: Food Ordering & Restaurant Menu System",
    difficulty: "Intermediate",
    minutes: 16,
    summary: "Model restaurants, dynamic menus, carts, order state machines, and pluggable restaurant selection strategies.",
    requirements: ["Browse menus & add items to cart", "Single-restaurant cart constraint", "Order lifecycle (PLACED → ACCEPTED → PREPARING → DELIVERED)"],
    entities: ["Restaurant", "MenuItem", "Cart", "Order", "DeliveryStrategy"],
    uml: `OrderService ──► Order (State Machine) + PaymentStrategy + CourierMatcher`,
    patterns: ["Strategy (Courier/Pricing)", "Observer (Order Status Updates)", "State"],
    filename: "OrderStateMachine.java",
    code: `package com.systemforge.lld.food;

public final class OrderStateMachine {
    public enum Status { PLACED, ACCEPTED, PREPARING, PICKED_UP, DELIVERED, CANCELLED }

    public static Status transition(Status current, Status target) {
        boolean valid = switch (current) {
            case PLACED -> target == Status.ACCEPTED || target == Status.CANCELLED;
            case ACCEPTED -> target == Status.PREPARING || target == Status.CANCELLED;
            case PREPARING -> target == Status.PICKED_UP;
            case PICKED_UP -> target == Status.DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
        if (!valid) throw new IllegalStateException("Invalid transition: " + current + " -> " + target);
        return target;
    }
}`,
    annotations: [{ lines: "6–13", explanation: "Explicit transition table prevents illegal jumps (e.g., cancelling an already DELIVERED order)." }],
    edgeCases: ["Menu price changes while item sits in cart (snapshot price at checkout)"],
    extensions: ["Promo coupon Decorator chain", "Scheduled delivery slots"],
    quiz: {
      q: "Why should an Order record snapshot item prices at checkout instead of referencing live MenuItem prices?",
      opts: ["To save RAM", "So future restaurant price edits do not retroactively alter historical order totals and receipts", "SQL forbids foreign keys to menus", "To speed up search"],
      correct: "B",
      exp: "Immutable price snapshots preserve accounting accuracy and receipt integrity.",
    },
  },
  {
    slug: "hotel-booking",
    title: "LLD: Hotel Booking & Date-Range Inventory",
    difficulty: "Intermediate",
    minutes: 18,
    summary: "Prevent overlapping room reservations across date ranges with room-type inventory pools and cancellation policies.",
    requirements: ["Search available room types for [checkIn, checkOut)", "Prevent overlapping bookings on the same room", "Support seasonal pricing and cancellation refunds"],
    entities: ["Hotel", "Room", "Reservation", "DateRange", "CancellationPolicy"],
    uml: `Hotel 1──* Room 1──* Reservation(checkIn, checkOut)
ReservationService ──► CancellationPolicy (Strategy)`,
    patterns: ["Strategy (Pricing / Cancellation)", "Builder (Reservation)"],
    filename: "DateRange.java",
    code: `package com.systemforge.lld.hotel;

import java.time.LocalDate;

public record DateRange(LocalDate checkIn, LocalDate checkOut) {
    public DateRange {
        if (!checkIn.isBefore(checkOut)) {
            throw new IllegalArgumentException("checkIn must precede checkOut");
        }
    }
    public boolean overlaps(DateRange other) {
        return this.checkIn.isBefore(other.checkOut) && other.checkIn.isBefore(this.checkOut);
    }
}`,
    annotations: [{ lines: "11–13", explanation: "Half-open interval [checkIn, checkOut) allows Guest B to check in on the exact day Guest A checks out without overlap." }],
    edgeCases: ["Back-to-back checkout/checkin on same calendar date must NOT conflict"],
    extensions: ["Overbooking buffer strategy", "Loyalty points redemption"],
    quiz: {
      q: "Why are hotel stays modeled as half-open intervals `[checkIn, checkOut)`?",
      opts: ["To charge an extra day", "So a new guest checking in on the previous guest's checkout date does not trigger a false overlap", "LocalDate is exclusive", "To prevent leap-year bugs"],
      correct: "B",
      exp: "Half-open interval overlap (`a.start < b.end && b.start < a.end`) handles same-day turnover cleanly.",
    },
  },
  {
    slug: "notification-system",
    title: "LLD: Extensible Multi-Channel Notification System",
    difficulty: "Beginner",
    minutes: 15,
    summary: "Use Observer + Strategy + Decorator to dispatch notifications across Email, SMS, and Push with retry and rate-limit wrappers.",
    requirements: ["Plug in new channels without modifying dispatcher", "Compose retry and logging decorators around any channel", "Support user channel preferences"],
    entities: ["NotificationChannel", "EmailChannel", "SmsChannel", "RetryChannelDecorator", "NotificationDispatcher"],
    uml: `NotificationChannel ◄── EmailChannel | SmsChannel | RetryDecorator(wraps NotificationChannel)`,
    patterns: ["Decorator (Retry / Metrics)", "Strategy (Channel)", "Observer"],
    filename: "RetryChannelDecorator.java",
    code: `package com.systemforge.lld.notify;

public final class RetryChannelDecorator {
    public interface Channel { void send(String recipient, String body); }

    private final Channel delegate;
    private final int maxAttempts;

    public RetryChannelDecorator(Channel delegate, int maxAttempts) {
        this.delegate = delegate;
        this.maxAttempts = maxAttempts;
    }

    public void send(String recipient, String body) {
        RuntimeException last = null;
        for (int i = 1; i <= maxAttempts; i++) {
            try { delegate.send(recipient, body); return; }
            catch (RuntimeException ex) { last = ex; }
        }
        throw last;
    }
}`,
    annotations: [{ lines: "14–21", explanation: "Decorator adds retry behavior transparently to any Channel implementation without subclass explosion." }],
    edgeCases: ["Exponential backoff with jitter between retries", "Non-retryable 4xx validation errors fail immediately"],
    extensions: ["Circuit breaker decorator", "Async Virtual Thread executor"],
    quiz: {
      q: "Which pattern adds retry and metrics behavior around EmailChannel and SmsChannel without modifying either class?",
      opts: ["Singleton", "Decorator", "Prototype", "Iterator"],
      correct: "B",
      exp: "Decorator wraps the shared Channel interface to compose cross-cutting concerns cleanly.",
    },
  },
  {
    slug: "logging-framework",
    title: "LLD: Asynchronous Logging Framework (SLF4J / Logback-style)",
    difficulty: "Intermediate",
    minutes: 18,
    summary: "Combine Chain of Responsibility (log levels), Strategy (formatters/appenders), and a bounded async queue to keep app threads fast.",
    requirements: ["Log levels (DEBUG, INFO, WARN, ERROR)", "Multiple appenders (Console, File, Remote)", "Non-blocking async sink with drop/backpressure policy"],
    entities: ["Logger", "LogLevel", "LogAppender", "LogFormatter", "AsyncLogDispatcher"],
    uml: `Logger ──► LogLevel filter ──► AsyncQueue ──► List<LogAppender> (Console / File / JSON)`,
    patterns: ["Chain of Responsibility", "Strategy (Formatter)", "Observer (Appenders)", "Singleton (LoggerFactory)"],
    filename: "SimpleLogger.java",
    code: `package com.systemforge.lld.logging;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

public final class SimpleLogger {
    public enum Level { DEBUG, INFO, WARN, ERROR }
    public record LogEvent(Instant ts, Level level, String message) {}
    public interface Appender { void append(LogEvent event); }

    private volatile Level minLevel = Level.INFO;
    private final List<Appender> appenders = new CopyOnWriteArrayList<>();

    public void setMinLevel(Level level) { this.minLevel = level; }
    public void addAppender(Appender a) { appenders.add(a); }

    public void log(Level level, String message) {
        if (level.ordinal() < minLevel.ordinal()) return;
        LogEvent event = new LogEvent(Instant.now(), level, message);
        for (Appender a : appenders) a.append(event);
    }
}`,
    annotations: [{ lines: "12–13", explanation: "volatile minLevel + CopyOnWriteArrayList allow hot-reloading log levels and appenders safely across threads." }],
    edgeCases: ["Bounded async queue prevents OOM if disk I/O stalls", "Graceful shutdown hook flushes buffered events"],
    extensions: ["MDC trace_id context propagation", "Rolling file rotation by size/date"],
    quiz: {
      q: "Why does a production logging framework use a bounded asynchronous queue between application threads and disk appenders?",
      opts: ["Disk writes are faster than RAM", "To decouple slow disk I/O from latency-sensitive request threads while capping memory usage under bursts", "Java forbids synchronous file writes", "To scramble log order"],
      correct: "B",
      exp: "A bounded async queue protects request latency and prevents unbounded heap growth if disk I/O stalls.",
    },
  },
];

export const LLD_LESSONS: Lesson[] = LLD_SPECS.map((s, idx) => ({
  id: `lld-${s.slug}`,
  slug: s.slug,
  category: "lld",
  module: "Module H · Low-Level Design (Java 21)",
  title: s.title,
  description: s.summary,
  difficulty: s.difficulty,
  estimatedMinutes: s.minutes,
  learningObjectives: [
    "Identify core domain entities, invariants, and SOLID class boundaries.",
    "Apply appropriate design patterns and concurrency primitives in Java 21.",
    "Handle critical edge cases and discuss production extensibility in interviews.",
  ],
  prerequisites: ["Java 21 fundamentals", "SOLID principles & UML"],
  realWorldAnalogy: `Treat ${s.title.replace("LLD: ", "")} like designing a library API: isolate volatile rules behind interfaces so requirements can evolve without rewriting core state transitions.`,
  sections: [
    {
      id: "requirements",
      heading: "1. Requirements & Core Entities",
      paragraphs: [s.summary],
      bullets: [
        ...s.requirements.map((r) => `Requirement: ${r}`),
        ...s.entities.map((e) => `Entity: ${e}`),
      ],
    },
    {
      id: "uml-and-patterns",
      heading: "2. UML Class Structure & Design Patterns",
      paragraphs: [`Key design patterns applied: ${s.patterns.join(", ")}.`],
      diagram: s.uml,
    },
    {
      id: "edge-cases-and-extensions",
      heading: "3. Edge Cases & Extension Scenarios",
      paragraphs: ["Interviewers probe how cleanly your design absorbs new requirements without breaking existing callers."],
      bullets: [
        ...s.edgeCases.map((e) => `Edge case: ${e}`),
        ...s.extensions.map((x) => `Extension: ${x}`),
      ],
    },
  ],
  codeExample: {
    filename: s.filename,
    runtime: "Java 21 LTS",
    code: s.code,
    annotations: s.annotations,
  },
  advantages: [
    "Clean separation of state, policy, and concurrency boundaries.",
    "High unit-testability with zero framework coupling.",
  ],
  disadvantages: [
    "In-memory state must be externalized to SQL/Redis when scaling beyond a single JVM.",
  ],
  commonMistakes: s.edgeCases,
  interviewQuestions: [
    {
      question: `How would you scale ${s.title.replace("LLD: ", "")} across multiple stateless JVM instances?`,
      keyPoints:
        "Externalize mutable state and locks to PostgreSQL (optimistic locking) or Redis (atomic Lua / TTL holds) while keeping the domain service interfaces unchanged.",
    },
  ],
  knowledgeCheck: {
    question: s.quiz.q,
    options: [
      { id: "A", text: s.quiz.opts[0] },
      { id: "B", text: s.quiz.opts[1] },
      { id: "C", text: s.quiz.opts[2] },
      { id: "D", text: s.quiz.opts[3] },
    ],
    correctId: s.quiz.correct,
    explanation: s.quiz.exp,
  },
  keyConcepts: [...s.patterns, "Java 21", "SOLID", "Thread Safety"],
  relatedSlugs: [
    { category: "lld", slug: LLD_SPECS[(idx + 1) % LLD_SPECS.length].slug, title: LLD_SPECS[(idx + 1) % LLD_SPECS.length].title },
    { category: "patterns", slug: "strategy", title: "Pattern: Strategy" },
  ],
}));
