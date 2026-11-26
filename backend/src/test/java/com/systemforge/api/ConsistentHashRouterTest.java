package com.systemforge.api;

import static org.junit.jupiter.api.Assertions.*;

import com.systemforge.api.algorithms.ConsistentHashRouter;
import com.systemforge.api.algorithms.ConsistentHashRouter.PhysicalNode;
import java.util.*;
import org.junit.jupiter.api.Test;

class ConsistentHashRouterTest {

    @Test
    void deterministicRoutingAndMinimalChurnOnNodeRemoval() {
        ConsistentHashRouter router = new ConsistentHashRouter(150);
        PhysicalNode a = new PhysicalNode("node-a", "rack-1", 1);
        PhysicalNode b = new PhysicalNode("node-b", "rack-2", 1);
        PhysicalNode c = new PhysicalNode("node-c", "rack-3", 1);
        PhysicalNode d = new PhysicalNode("node-d", "rack-4", 1);
        router.addNode(a);
        router.addNode(b);
        router.addNode(c);
        router.addNode(d);

        Map<String, String> before = new HashMap<>();
        for (int i = 0; i < 1000; i++) {
            String k = "session:" + i;
            before.put(k, router.route(k).orElseThrow().nodeId());
        }

        // Determinism check
        for (int i = 0; i < 100; i++) {
            assertEquals(before.get("session:" + i), router.route("session:" + i).orElseThrow().nodeId());
        }

        // Remove 1 of 4 nodes -> ~25% churn (allow generous statistical band 15%..38%)
        router.removeNode(b);
        int moved = 0;
        for (int i = 0; i < 1000; i++) {
            String k = "session:" + i;
            String after = router.route(k).orElseThrow().nodeId();
            assertNotEquals("node-b", after);
            if (!after.equals(before.get(k))) moved++;
        }
        assertTrue(moved >= 150 && moved <= 380, "Expected ~250 moved keys, got " + moved);
    }

    @Test
    void rackAwareReplicasNeverDuplicateHostOrRack() {
        ConsistentHashRouter router = new ConsistentHashRouter(100);
        router.addNode(new PhysicalNode("h1", "rack-a", 1));
        router.addNode(new PhysicalNode("h2", "rack-a", 1));
        router.addNode(new PhysicalNode("h3", "rack-b", 1));
        router.addNode(new PhysicalNode("h4", "rack-c", 1));

        List<PhysicalNode> replicas = router.routeReplicas("order:9912", 3, true);
        assertEquals(3, replicas.size());
        assertEquals(3, replicas.stream().map(PhysicalNode::nodeId).distinct().count());
        assertEquals(3, replicas.stream().map(PhysicalNode::rackId).distinct().count());
    }
}
