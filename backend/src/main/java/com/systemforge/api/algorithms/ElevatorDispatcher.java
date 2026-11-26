package com.systemforge.api.algorithms;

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
                    updateDirectionAfterUp();
                    return OptionalInt.of(currentFloor);
                }
                direction = Direction.DOWN;
            }
            Integer nextDown = downStops.floor(currentFloor);
            if (nextDown != null) {
                downStops.remove(nextDown);
                currentFloor = nextDown;
                updateDirectionAfterDown();
                return OptionalInt.of(currentFloor);
            }
            if (!upStops.isEmpty()) {
                direction = Direction.UP;
                Integer nextUp = upStops.pollFirst();
                currentFloor = nextUp;
                updateDirectionAfterUp();
                return OptionalInt.of(currentFloor);
            }
            if (!downStops.isEmpty()) {
                direction = Direction.DOWN;
                Integer fallbackDown = downStops.pollLast();
                currentFloor = fallbackDown;
                updateDirectionAfterDown();
                return OptionalInt.of(currentFloor);
            }
            direction = Direction.IDLE;
            return OptionalInt.empty();
        } finally {
            lock.unlock();
        }
    }

    private void updateDirectionAfterUp() {
        if (upStops.ceiling(currentFloor) != null) direction = Direction.UP;
        else if (!downStops.isEmpty()) direction = Direction.DOWN;
        else if (!upStops.isEmpty()) direction = Direction.UP;
        else direction = Direction.IDLE;
    }

    private void updateDirectionAfterDown() {
        if (downStops.floor(currentFloor) != null) direction = Direction.DOWN;
        else if (!upStops.isEmpty()) direction = Direction.UP;
        else if (!downStops.isEmpty()) direction = Direction.DOWN;
        else direction = Direction.IDLE;
    }

    public int getCurrentFloor() { lock.lock(); try { return currentFloor; } finally { lock.unlock(); } }
    public Direction getDirection() { lock.lock(); try { return direction; } finally { lock.unlock(); } }
}
