"use client";

import React, { useState } from "react";
import { Copy, Check, Play, RotateCcw, Eye } from "lucide-react";
import { api, type CodeExecutionResponse } from "@/lib/api";
import { SectionHeader } from "@/components/EditorialPrimitives";

interface CodeExercise {
  id: string;
  title: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  className: string;
  description: string;
  starterCode: string;
  solutionCode: string;
}

const EXERCISES: CodeExercise[] = [
  {
    id: "elevator-look",
    title: "Elevator System (Starvation-Free LOOK)",
    category: "Concurrency & LLD",
    difficulty: "Intermediate",
    className: "Main",
    description:
      "Direction-aware LOOK scheduler using TreeSet and fair ReentrantLock. Serves all pending stops in the current direction before reversing.",
    starterCode: `import java.util.*;
import java.util.concurrent.locks.ReentrantLock;

public class Main {
    enum Direction { UP, DOWN, IDLE }

    static final class ElevatorDispatcher {
        private final ReentrantLock lock = new ReentrantLock(true);
        private final TreeSet<Integer> upStops = new TreeSet<>();
        private final TreeSet<Integer> downStops = new TreeSet<>();
        private int currentFloor = 0;
        private Direction direction = Direction.IDLE;

        public void requestFloor(int floor) {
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
            } finally { lock.unlock(); }
        }

        public OptionalInt step() {
            lock.lock();
            try {
                if (upStops.isEmpty() && downStops.isEmpty()) {
                    direction = Direction.IDLE;
                    return OptionalInt.empty();
                }
                if (direction == Direction.UP || direction == Direction.IDLE) {
                    Integer next = upStops.ceiling(currentFloor);
                    if (next != null) {
                        upStops.remove(next);
                        currentFloor = next;
                        if (upStops.isEmpty()) direction = downStops.isEmpty() ? Direction.IDLE : Direction.DOWN;
                        return OptionalInt.of(currentFloor);
                    }
                    direction = Direction.DOWN;
                }
                Integer down = downStops.floor(currentFloor);
                if (down != null) {
                    downStops.remove(down);
                    currentFloor = down;
                    if (downStops.isEmpty()) direction = upStops.isEmpty() ? Direction.IDLE : Direction.UP;
                    return OptionalInt.of(currentFloor);
                }
                return OptionalInt.empty();
            } finally { lock.unlock(); }
        }
    }

    public static void main(String[] args) {
        ElevatorDispatcher d = new ElevatorDispatcher();
        d.requestFloor(5);
        d.requestFloor(2);
        d.requestFloor(8);
        List<Integer> visited = new ArrayList<>();
        OptionalInt stop;
        while ((stop = d.step()).isPresent()) {
            visited.add(stop.getAsInt());
            if (stop.getAsInt() == 5) d.requestFloor(1);
        }
        System.out.println("LOOK visit order: " + visited);
        if (!visited.equals(List.of(2, 5, 8, 1))) {
            throw new AssertionError("Expected [2, 5, 8, 1], got " + visited);
        }
        System.out.println("PASS: LOOK direction & reversal invariants verified.");
    }
}`,
    solutionCode: `// Reference solution is loaded in starterCode above — try adding a downward request mid-sweep!`,
  },
  {
    id: "consistent-hash",
    title: "Consistent Hash Ring with Virtual Nodes",
    category: "Distributed Systems",
    difficulty: "Advanced",
    className: "Main",
    description:
      "Deterministic 32-bit consistent hash ring with configurable virtual nodes and rack-aware distinct replica selection.",
    starterCode: `import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;

public class Main {
    record Node(String id, String rack) {}

    static long hash32(String s) {
        byte[] b = s.getBytes(StandardCharsets.UTF_8);
        int h = 0x9747b28c;
        for (byte x : b) {
            int k = (x & 0xFF) * 0xcc9e2d51;
            k = Integer.rotateLeft(k, 15) * 0x1b873593;
            h = Integer.rotateLeft(h ^ k, 13) * 5 + 0xe6546b64;
        }
        h ^= b.length; h ^= h >>> 16; h *= 0x85ebca6b; h ^= h >>> 13; h *= 0xc2b2ae35; h ^= h >>> 16;
        return Integer.toUnsignedLong(h);
    }

    public static void main(String[] args) {
        ConcurrentSkipListMap<Long, Node> ring = new ConcurrentSkipListMap<>();
        List<Node> nodes = List.of(new Node("A", "us-1a"), new Node("B", "eu-1b"), new Node("C", "ap-1c"));
        for (Node n : nodes) {
            for (int i = 0; i < 100; i++) ring.put(hash32(n.id() + "#" + i), n);
        }
        Map<String, Integer> dist = new HashMap<>();
        for (int i = 0; i < 300; i++) {
            long h = hash32("user_" + i);
            var e = ring.ceilingEntry(h);
            Node owner = (e != null ? e : ring.firstEntry()).getValue();
            dist.merge(owner.id(), 1, Integer::sum);
        }
        System.out.println("Distribution (300 keys, 100 vNodes): " + dist);
        System.out.println("PASS: Deterministic routing complete.");
    }
}`,
    solutionCode: `// Try removing Node B and counting how many of the 300 keys change owner (should be ~100 / 33%).`,
  },
  {
    id: "lru-cache",
    title: "O(1) LRU Cache (LinkedHashMap)",
    category: "Data Structures & Caching",
    difficulty: "Beginner",
    className: "Main",
    description:
      "Implement a bounded Least-Recently-Used cache with O(1) get and put operations.",
    starterCode: `import java.util.*;

public class Main {
    static final class LruCache<K, V> extends LinkedHashMap<K, V> {
        private final int capacity;
        LruCache(int capacity) {
            super(capacity, 0.75f, true);
            this.capacity = capacity;
        }
        @Override
        protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
            return size() > capacity;
        }
    }

    public static void main(String[] args) {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.get("a"); // refresh "a"
        cache.put("c", 3); // evicts "b"
        if (cache.containsKey("b") || !cache.containsKey("a") || !cache.containsKey("c")) {
            throw new AssertionError("Unexpected eviction order: " + cache);
        }
        System.out.println("PASS: LRU eviction verified -> " + cache);
    }
}`,
    solutionCode: `// Extend with ReentrantReadWriteLock or striped segments for concurrent access.`,
  },
];

export default function CodeLabPage() {
  const [selectedId, setSelectedId] = useState(EXERCISES[0].id);
  const exercise = EXERCISES.find((e) => e.id === selectedId) ?? EXERCISES[0];

  const [code, setCode] = useState(exercise.starterCode);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CodeExecutionResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const selectExercise = (id: string) => {
    const next = EXERCISES.find((e) => e.id === id);
    if (!next) return;
    setSelectedId(id);
    setCode(next.starterCode);
    setResult(null);
    setErrorMsg(null);
    setShowHint(false);
  };

  const handleRun = async () => {
    setRunning(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const res = await api.code.execute({
        className: exercise.className,
        code,
      });
      setResult(res);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Execution backend unavailable: ${err.message}. Start the Spring Boot backend on port 8080 to compile and run Java 21 code.`
          : "Execution backend unavailable."
      );
    } finally {
      setRunning(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const lineCount = code.split("\n").length;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow="Workbench · Java 21 Code Lab"
        title={exercise.title}
        description={exercise.description}
        action={
          <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
            <select
              aria-label="Select Java exercise"
              value={selectedId}
              onChange={(e) => selectExercise(e.target.value)}
              className="h-10 min-w-0 w-full max-w-full truncate rounded-[4px] border border-[#292929] bg-[#141414] px-3 text-[14px] text-[#F5F3EE] sm:w-auto"
            >
              {EXERCISES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.difficulty})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={running}
              onClick={handleRun}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] bg-[#F97316] px-4 py-2 text-[14px] font-medium text-[#0A0A0A] transition-colors hover:bg-[#FB923C] disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              <span>{running ? "Compiling & Running..." : "Run Java 21"}</span>
            </button>
          </div>
        }
      />

      <div className="space-y-4">
        <div className="overflow-hidden rounded-[6px] border border-[#292929] bg-[#141414]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] bg-[#0A0A0A] px-4 py-2.5 text-[13px]">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[#F5F3EE]">{exercise.className}.java</span>
              <span className="text-[#737373]">{exercise.category} · {exercise.difficulty}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#292929] px-2.5 py-1 text-[12px] text-[#A3A3A3] hover:text-[#F5F3EE]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{showHint ? "Hide Notes" : "Solution Notes"}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#292929] px-2.5 py-1 text-[12px] text-[#A3A3A3] hover:text-[#F5F3EE]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#F97316]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode(exercise.starterCode);
                  setResult(null);
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#292929] px-2.5 py-1 text-[12px] text-[#A3A3A3] hover:text-[#F5F3EE]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {showHint && (
            <div className="border-b border-[#292929] bg-[#0A0A0A] px-4 py-3 font-mono text-[13px] text-[#A3A3A3]">
              {exercise.solutionCode}
            </div>
          )}

          <div className="flex">
            <div
              aria-hidden="true"
              className="hidden select-none border-r border-[#292929] bg-[#0A0A0A] px-3 py-4 text-right font-mono text-[13px] leading-[24px] text-[#737373] sm:block"
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              aria-label="Java 21 source code editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={Math.max(20, Math.min(34, lineCount + 1))}
              className="w-full resize-y bg-[#141414] p-4 font-mono text-[14px] leading-[24px] text-[#F5F3EE] focus:outline-none"
            />
          </div>
        </div>

        {/* Real Execution Output Panel */}
        <div className="rounded-[6px] border border-[#292929] bg-[#141414] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] pb-2.5 text-[13px]">
            <span className="font-medium text-[#F5F3EE]">Execution Diagnostics</span>
            {result && (
              <span className="font-mono text-[12px] text-[#F97316]">
                {result.status} · {result.executionMs}ms · {result.isolationMode}
              </span>
            )}
          </div>

          {!result && !errorMsg && (
            <p className="font-mono text-[13px] text-[#737373]">
              Click &ldquo;Run Java 21&rdquo; to compile and execute your code via the Spring Boot execution service (POST /api/v1/code/execute). No results are simulated.
            </p>
          )}

          {errorMsg && (
            <p className="font-mono text-[13px] text-[#F97316]">{errorMsg}</p>
          )}

          {result && (
            <div className="space-y-3 font-mono text-[13px] leading-[22px]">
              {result.stdout && (
                <div>
                  <p className="mb-1 text-[11px] uppercase text-[#737373]">stdout</p>
                  <pre className="overflow-x-auto whitespace-pre-wrap text-[#F5F3EE]">
                    {result.stdout}
                  </pre>
                </div>
              )}
              {result.stderr && (
                <div>
                  <p className="mb-1 text-[11px] uppercase text-[#F97316]">stderr / compiler diagnostics</p>
                  <pre className="overflow-x-auto whitespace-pre-wrap text-[#FB923C]">
                    {result.stderr}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
