package com.systemforge.api.algorithms;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;

public final class ConsistentHashRouter {
    public record PhysicalNode(String nodeId, String rackId, int weight) {}

    private final int virtualNodesPerWeight;
    private final ConcurrentSkipListMap<Long, PhysicalNode> ring = new ConcurrentSkipListMap<>();

    public ConsistentHashRouter(int virtualNodesPerWeight) {
        if (virtualNodesPerWeight <= 0) throw new IllegalArgumentException("virtualNodesPerWeight must be > 0");
        this.virtualNodesPerWeight = virtualNodesPerWeight;
    }

    public void addNode(PhysicalNode node) {
        int count = Math.max(1, node.weight()) * virtualNodesPerWeight;
        for (int i = 0; i < count; i++) {
            ring.put(murmur3_32(node.nodeId() + "#vn-" + i), node);
        }
    }

    public void removeNode(PhysicalNode node) {
        int count = Math.max(1, node.weight()) * virtualNodesPerWeight;
        for (int i = 0; i < count; i++) {
            ring.remove(murmur3_32(node.nodeId() + "#vn-" + i));
        }
    }

    public int ringSize() {
        return ring.size();
    }

    public Optional<PhysicalNode> route(String key) {
        List<PhysicalNode> replicas = routeReplicas(key, 1, false);
        return replicas.isEmpty() ? Optional.empty() : Optional.of(replicas.getFirst());
    }

    public List<PhysicalNode> routeReplicas(String key, int replicationFactor, boolean rackAware) {
        if (ring.isEmpty() || replicationFactor <= 0) return List.of();
        long hash = murmur3_32(key);
        List<PhysicalNode> selected = new ArrayList<>(replicationFactor);
        Set<String> seenHosts = new HashSet<>();
        Set<String> seenRacks = new HashSet<>();

        List<PhysicalNode> clockwise = new ArrayList<>(ring.tailMap(hash, true).values());
        clockwise.addAll(ring.headMap(hash, false).values());

        for (PhysicalNode candidate : clockwise) {
            if (seenHosts.contains(candidate.nodeId())) continue;
            if (rackAware && candidate.rackId() != null && seenRacks.contains(candidate.rackId())) continue;
            seenHosts.add(candidate.nodeId());
            if (candidate.rackId() != null) seenRacks.add(candidate.rackId());
            selected.add(candidate);
            if (selected.size() == replicationFactor) break;
        }
        return selected;
    }

    public static long murmur3_32(String input) {
        byte[] data = input.getBytes(StandardCharsets.UTF_8);
        int h1 = 0x9747b28c;
        for (byte b : data) {
            int k1 = b & 0xFF;
            k1 *= 0xcc9e2d51;
            k1 = Integer.rotateLeft(k1, 15);
            k1 *= 0x1b873593;
            h1 ^= k1;
            h1 = Integer.rotateLeft(h1, 13);
            h1 = h1 * 5 + 0xe6546b64;
        }
        h1 ^= data.length;
        h1 ^= (h1 >>> 16);
        h1 *= 0x85ebca6b;
        h1 ^= (h1 >>> 13);
        h1 *= 0xc2b2ae35;
        h1 ^= (h1 >>> 16);
        return Integer.toUnsignedLong(h1);
    }
}
