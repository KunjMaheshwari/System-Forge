import type { Lesson } from "@/types/lesson";

interface PatternSpec {
  slug: string;
  name: string;
  group: "Creational" | "Structural" | "Behavioral";
  intent: string;
  backendUseCase: string;
  java21Idiom: string;
  code: string;
  pros: string[];
  cons: string[];
}

const PATTERN_SPECS: PatternSpec[] = [
  {
    slug: "singleton",
    name: "Singleton",
    group: "Creational",
    intent: "Guarantee a class has a single shared instance with a global access point.",
    backendUseCase: "Metrics registry, configuration snapshot holder, or clock provider.",
    java21Idiom: "Enum singleton (serialization-safe and reflection-proof)",
    code: `public enum MetricsRegistry {
    INSTANCE;
    private final java.util.concurrent.atomic.LongAdder requests = new java.util.concurrent.atomic.LongAdder();
    public void recordRequest() { requests.increment(); }
    public long totalRequests() { return requests.sum(); }
}`,
    pros: ["Thread-safe initialization guaranteed by JVM enum loading", "Immune to reflection and serialization attacks"],
    cons: ["Hidden global state makes unit testing harder—prefer Dependency Injection where possible"],
  },
  {
    slug: "factory-method",
    name: "Factory Method",
    group: "Creational",
    intent: "Define an interface for creating an object while letting subclasses or registries choose the concrete type.",
    backendUseCase: "Instantiating protocol handlers (HTTP/gRPC/WebSocket) or payment PSP adapters.",
    java21Idiom: "Sealed interfaces + exhaustive switch factory",
    code: `public sealed interface Parser permits JsonParser, ProtoParser {
    static Parser forContentType(String mime) {
        return switch (mime) {
            case "application/json" -> new JsonParser();
            case "application/x-protobuf" -> new ProtoParser();
            default -> throw new IllegalArgumentException("Unsupported: " + mime);
        };
    }
}
final class JsonParser implements Parser {}
final class ProtoParser implements Parser {}`,
    pros: ["Decouples callers from concrete constructors", "Open for new implementations"],
    cons: ["Can introduce extra boilerplate for simple one-off types"],
  },
  {
    slug: "abstract-factory",
    name: "Abstract Factory",
    group: "Creational",
    intent: "Create families of related objects without specifying their concrete classes.",
    backendUseCase: "Multi-cloud SDKs provisioning matched BlobStore + QueueClient pairs for AWS vs GCP.",
    java21Idiom: "Interface factory returning typed component records",
    code: `public interface CloudFactory {
    Object createBlobStore();
    Object createQueueClient();
}
public final class AwsCloudFactory implements CloudFactory {
    public Object createBlobStore() { return "S3Client"; }
    public Object createQueueClient() { return "SqsClient"; }
}`,
    pros: ["Guarantees compatible product families (never mixes S3 auth with GCP Pub/Sub)"],
    cons: ["Adding a new product type requires updating every concrete factory"],
  },
  {
    slug: "builder",
    name: "Builder",
    group: "Creational",
    intent: "Construct complex immutable objects step by step with readable named parameters.",
    backendUseCase: "HTTP client requests, retry policies, and gRPC channel configurations.",
    java21Idiom: "Java Record + fluent static Builder",
    code: `public record HttpRequestConfig(String url, int timeoutMs, int maxRetries) {
    public static Builder builder(String url) { return new Builder(url); }
    public static final class Builder {
        private final String url;
        private int timeoutMs = 2000;
        private int maxRetries = 3;
        private Builder(String url) { this.url = url; }
        public Builder timeoutMs(int ms) { this.timeoutMs = ms; return this; }
        public Builder maxRetries(int n) { this.maxRetries = n; return this; }
        public HttpRequestConfig build() { return new HttpRequestConfig(url, timeoutMs, maxRetries); }
    }
}`,
    pros: ["Eliminates telescoping constructors and enforces immutability"],
    cons: ["More verbose than direct record constructors for < 4 fields"],
  },
  {
    slug: "prototype",
    name: "Prototype",
    group: "Creational",
    intent: "Create new objects by cloning a configured prototype instance.",
    backendUseCase: "Cloning architecture canvas nodes or pre-warmed configuration templates.",
    java21Idiom: "Immutable record copy-wither methods (avoid Object.clone())",
    code: `public record CanvasNode(String id, String type, int replicas) {
    public CanvasNode withId(String newId) { return new CanvasNode(newId, type, replicas); }
}`,
    pros: ["Avoids expensive re-initialization and preserves immutability"],
    cons: ["Deep-copying nested mutable graphs requires care"],
  },
  {
    slug: "adapter",
    name: "Adapter",
    group: "Structural",
    intent: "Convert the interface of an existing class into another interface clients expect.",
    backendUseCase: "Wrapping third-party Stripe/Adyen SDKs behind an internal `PaymentGateway` port.",
    java21Idiom: "Composition wrapper implementing domain interface",
    code: `public interface PaymentGateway { boolean charge(String idempotencyKey, long cents); }
public final class LegacyBankAdapter implements PaymentGateway {
    public boolean charge(String key, long cents) {
        // Translate domain call to legacy bank API signature
        return cents > 0 && key != null;
    }
}`,
    pros: ["Isolates core business logic from third-party SDK breaking changes"],
    cons: ["Adds an extra indirection layer"],
  },
  {
    slug: "bridge",
    name: "Bridge",
    group: "Structural",
    intent: "Decouple an abstraction from its implementation so both can vary independently.",
    backendUseCase: "Decoupling Notification types (Alert/Digest) from Delivery channels (Email/SMS/Push).",
    java21Idiom: "Constructor-injected implementation interface",
    code: `public interface Transport { void deliver(String payload); }
public abstract class Notification {
    protected final Transport transport;
    protected Notification(Transport t) { this.transport = t; }
    public abstract void send(String msg);
}`,
    pros: ["Prevents M × N subclass explosion"],
    cons: ["Overkill if only one dimension ever varies"],
  },
  {
    slug: "composite",
    name: "Composite",
    group: "Structural",
    intent: "Compose objects into tree structures so clients treat individual leaves and composites uniformly.",
    backendUseCase: "Hierarchical rate-limit policies, IAM permission trees, or folder/file trees.",
    java21Idiom: "Sealed tree records",
    code: `public sealed interface PolicyNode permits SingleRule, AllOfRules {
    boolean allow(String tenant);
}
public record SingleRule(boolean permitted) implements PolicyNode {
    public boolean allow(String tenant) { return permitted; }
}
public record AllOfRules(java.util.List<PolicyNode> children) implements PolicyNode {
    public boolean allow(String tenant) { return children.stream().allMatch(c -> c.allow(tenant)); }
}`,
    pros: ["Uniform recursive evaluation over arbitrarily deep trees"],
    cons: ["Harder to restrict specific child types at compile time"],
  },
  {
    slug: "decorator",
    name: "Decorator",
    group: "Structural",
    intent: "Attach additional responsibilities to an object dynamically without subclassing.",
    backendUseCase: "Composing retry, timeout, circuit breaker, and metrics around HTTP/RPC clients.",
    java21Idiom: "Interface delegation or composable functional wrappers",
    code: `public interface RpcClient { String call(String payload); }
public final class TimingDecorator implements RpcClient {
    private final RpcClient delegate;
    public TimingDecorator(RpcClient delegate) { this.delegate = delegate; }
    public String call(String payload) {
        long start = System.nanoTime();
        try { return delegate.call(payload); }
        finally { long elapsed = System.nanoTime() - start; }
    }
}`,
    pros: ["Stack behaviors cleanly at runtime without subclass explosion"],
    cons: ["Deeply nested decorator stacks can be harder to trace in stack traces"],
  },
  {
    slug: "facade",
    name: "Facade",
    group: "Structural",
    intent: "Provide a simplified unified interface to a complex set of subsystem classes.",
    backendUseCase: "A `CheckoutFacade` coordinating Cart, Inventory, Payment, and Notification services.",
    java21Idiom: "Cohesive application service hiding package-private collaborators",
    code: `public final class CheckoutFacade {
    public String placeOrder(String cartId, String idempotencyKey) {
        // Coordinates inventory reservation, payment capture, and outbox event
        return "ORDER-" + cartId;
    }
}`,
    pros: ["Reduces coupling between callers and internal subsystem complexity"],
    cons: ["Can degrade into a god-object if responsibilities are not bounded"],
  },
  {
    slug: "flyweight",
    name: "Flyweight",
    group: "Structural",
    intent: "Share immutable intrinsic state across many fine-grained objects to reduce memory.",
    backendUseCase: "Sharing immutable metadata schemas, font glyphs, or cached protocol descriptors.",
    java21Idiom: "ConcurrentHashMap interning of immutable records",
    code: `public final class RegionMetaPool {
    public record RegionMeta(String code, String continent) {}
    private final java.util.concurrent.ConcurrentHashMap<String, RegionMeta> pool = new java.util.concurrent.ConcurrentHashMap<>();
    public RegionMeta get(String code, String continent) {
        return pool.computeIfAbsent(code, c -> new RegionMeta(c, continent));
    }
}`,
    pros: ["Dramatically reduces heap footprint for millions of repeated value objects"],
    cons: ["Adds lookup complexity; only justified when profiling shows RAM pressure"],
  },
  {
    slug: "proxy",
    name: "Proxy",
    group: "Structural",
    intent: "Provide a surrogate or placeholder to control access, caching, or remote communication.",
    backendUseCase: "gRPC client stubs, caching proxies, and Spring transactional proxies.",
    java21Idiom: "Interface proxy wrapping a real subject",
    code: `public interface UserRepo { String findName(String id); }
public final class CachingUserProxy implements UserRepo {
    private final UserRepo real;
    private final java.util.concurrent.ConcurrentHashMap<String, String> cache = new java.util.concurrent.ConcurrentHashMap<>();
    public CachingUserProxy(UserRepo real) { this.real = real; }
    public String findName(String id) { return cache.computeIfAbsent(id, real::findName); }
}`,
    pros: ["Transparently adds caching, access control, or lazy loading"],
    cons: ["Hides network or caching behavior if not named clearly"],
  },
  {
    slug: "strategy",
    name: "Strategy",
    group: "Behavioral",
    intent: "Define a family of interchangeable algorithms and make them swappable at runtime.",
    backendUseCase: "Load-balancing policies (Round Robin, Least Connections, Consistent Hash) and cache eviction.",
    java21Idiom: "FunctionalInterface + lambda implementations",
    code: `@FunctionalInterface
public interface LoadBalancerStrategy {
    String selectHost(java.util.List<String> hosts, String requestKey);
}`,
    pros: ["Eliminates conditional branching and makes algorithms independently testable"],
    cons: ["Callers must understand which strategy fits their workload"],
  },
  {
    slug: "observer",
    name: "Observer",
    group: "Behavioral",
    intent: "Define a one-to-many dependency so dependents are notified automatically on state changes.",
    backendUseCase: "Cluster membership change listeners, cache invalidation hooks, and domain events.",
    java21Idiom: "CopyOnWriteArrayList of Consumer<Event> listeners",
    code: `public final class EventBus<T> {
    private final java.util.List<java.util.function.Consumer<T>> listeners = new java.util.concurrent.CopyOnWriteArrayList<>();
    public void subscribe(java.util.function.Consumer<T> l) { listeners.add(l); }
    public void publish(T event) { listeners.forEach(l -> l.accept(event)); }
}`,
    pros: ["Decouples publishers from subscribers cleanly"],
    cons: ["Slow or throwing listeners can block publishers unless dispatched asynchronously"],
  },
  {
    slug: "command",
    name: "Command",
    group: "Behavioral",
    intent: "Encapsulate a request as an object to support queuing, logging, and undo/redo.",
    backendUseCase: "Canvas undo/redo history, write-ahead log (WAL) commands, and async job queues.",
    java21Idiom: "Sealed command records with execute/undo",
    code: `public interface Command { void execute(); void undo(); }`,
    pros: ["Decouples invoker from receiver; trivial audit logs and retries"],
    cons: ["Increases number of small command classes"],
  },
  {
    slug: "state",
    name: "State",
    group: "Behavioral",
    intent: "Allow an object to alter its behavior when its internal state changes.",
    backendUseCase: "Circuit breakers (Closed/Open/Half-Open), order lifecycles, and vending machines.",
    java21Idiom: "Sealed state hierarchy + exhaustive switch",
    code: `public sealed interface BreakerState permits Closed, Open, HalfOpen {}
record Closed(int failures) implements BreakerState {}
record Open(long openUntilMs) implements BreakerState {}
record HalfOpen() implements BreakerState {}`,
    pros: ["Makes invalid states unrepresentable and transitions explicit"],
    cons: ["Overkill for simple two-boolean flags"],
  },
  {
    slug: "template-method",
    name: "Template Method",
    group: "Behavioral",
    intent: "Define the skeleton of an algorithm in a base class while letting subclasses override specific steps.",
    backendUseCase: "Standardized RPC request lifecycle (validate → authorize → execute → audit).",
    java21Idiom: "Abstract class with final template method and protected hooks",
    code: `public abstract class RequestHandler {
    public final String handle(String req) {
        validate(req);
        return execute(req);
    }
    protected void validate(String req) { if (req == null) throw new IllegalArgumentException(); }
    protected abstract String execute(String req);
}`,
    pros: ["Enforces invariant execution order across all implementations"],
    cons: ["Relies on inheritance; composition (Strategy) is often more flexible"],
  },
  {
    slug: "chain-of-responsibility",
    name: "Chain of Responsibility",
    group: "Behavioral",
    intent: "Pass a request along a chain of handlers where each handler processes or forwards it.",
    backendUseCase: "Envoy HTTP filters (Auth → Rate Limit → Compression → Router) and ATM note dispensers.",
    java21Idiom: "Ordered list of filter lambdas or linked handler nodes",
    code: `public interface HttpFilter {
    boolean handle(String req, java.util.function.Supplier<Boolean> next);
}`,
    pros: ["Easily reorder, add, or remove middleware steps"],
    cons: ["Requests can fall off the end unhandled if no terminal handler exists"],
  },
  {
    slug: "iterator",
    name: "Iterator",
    group: "Behavioral",
    intent: "Access elements of an aggregate sequentially without exposing its underlying representation.",
    backendUseCase: "Paginated database cursors and k-way SSTable merge-sort iterators.",
    java21Idiom: "java.util.Iterator<T> / Spliterator<T>",
    code: `public final class PageIterator<T> implements java.util.Iterator<T> {
    private final java.util.Iterator<T> inner;
    public PageIterator(java.util.List<T> items) { this.inner = items.iterator(); }
    public boolean hasNext() { return inner.hasNext(); }
    public T next() { return inner.next(); }
}`,
    pros: ["Streams massive datasets lazily in O(1) memory"],
    cons: ["Requires careful cursor stability when underlying data mutates"],
  },
  {
    slug: "mediator",
    name: "Mediator",
    group: "Behavioral",
    intent: "Centralize complex many-to-many communications between peer objects.",
    backendUseCase: "Elevator bank coordinator, chat room broker, or saga orchestrator.",
    java21Idiom: "Coordinator service owning peer references",
    code: `public interface ChatMediator { void broadcast(String from, String message); }`,
    pros: ["Replaces tangled O(N^2) peer references with clean O(N) hub links"],
    cons: ["Mediator can become overly complex if it absorbs business rules"],
  },
  {
    slug: "memento",
    name: "Memento",
    group: "Behavioral",
    intent: "Capture and restore an object's internal state without violating encapsulation.",
    backendUseCase: "Raft state-machine snapshots and architecture diagram version checkpoints.",
    java21Idiom: "Immutable snapshot record",
    code: `public record CanvasSnapshot(long version, String serializedJson) {}`,
    pros: ["Clean rollback without exposing mutable internals"],
    cons: ["Frequent full snapshots consume memory unless delta-encoded"],
  },
  {
    slug: "visitor",
    name: "Visitor",
    group: "Behavioral",
    intent: "Separate an algorithm from the object structure on which it operates.",
    backendUseCase: "SQL query AST cost estimation, linting, and code generation.",
    java21Idiom: "Pattern matching switch over sealed AST nodes (replaces double-dispatch boilerplate)",
    code: `public sealed interface Expr permits Num, Add {}
record Num(int v) implements Expr {}
record Add(Expr left, Expr right) implements Expr {}
// Evaluate cleanly via pattern matching switch without Visitor boilerplate`,
    pros: ["Adding new operations over a fixed AST is trivial"],
    cons: ["Adding new node types requires updating all switch/visitor handlers"],
  },
];

export const PATTERN_LESSONS: Lesson[] = PATTERN_SPECS.map((p, idx) => ({
  id: `pat-${p.slug}`,
  slug: p.slug,
  category: "patterns",
  module: `Module I · ${p.group} Design Pattern`,
  title: `${p.name} Pattern`,
  description: `${p.intent} Used in backend engineering for ${p.backendUseCase.toLowerCase()}`,
  difficulty: p.group === "Creational" ? "Beginner" : "Intermediate",
  estimatedMinutes: 10,
  learningObjectives: [
    `Understand when to apply the ${p.name} pattern (${p.group}).`,
    `Implement ${p.name} cleanly using modern Java 21 idioms (${p.java21Idiom}).`,
    "Recognize trade-offs and avoid over-engineering.",
  ],
  prerequisites: ["Java 21 interfaces and records", "SOLID principles"],
  realWorldAnalogy: p.backendUseCase,
  sections: [
    {
      id: "intent-and-usage",
      heading: "1. Intent & Production Backend Use Case",
      paragraphs: [p.intent, `Real-world backend usage: ${p.backendUseCase}`, `Recommended Java 21 idiom: ${p.java21Idiom}.`],
    },
  ],
  codeExample: {
    filename: `${p.name.replace(/\s+/g, "")}Example.java`,
    runtime: "Java 21 LTS",
    code: p.code,
    annotations: [{ lines: "1", explanation: `Demonstrates ${p.java21Idiom}.` }],
  },
  advantages: p.pros,
  disadvantages: p.cons,
  commonMistakes: ["Applying design patterns preemptively before a real variation axis exists."],
  interviewQuestions: [
    {
      question: `Where have you used ${p.name} in a production Java service?`,
      keyPoints: p.backendUseCase,
    },
  ],
  knowledgeCheck: {
    question: `Which Gang of Four category does the ${p.name} pattern belong to?`,
    options: [
      { id: "A", text: "Creational" },
      { id: "B", text: "Structural" },
      { id: "C", text: "Behavioral" },
      { id: "D", text: "Distributed Consensus" },
    ],
    correctId: p.group === "Creational" ? "A" : p.group === "Structural" ? "B" : "C",
    explanation: `${p.name} is a ${p.group} pattern: ${p.intent}`,
  },
  keyConcepts: [p.name, p.group, p.java21Idiom],
  relatedSlugs: [
    { category: "patterns", slug: PATTERN_SPECS[(idx + 1) % PATTERN_SPECS.length].slug, title: `${PATTERN_SPECS[(idx + 1) % PATTERN_SPECS.length].name} Pattern` },
    { category: "lld", slug: "elevator-system", title: "LLD: Elevator System" },
  ],
}));
