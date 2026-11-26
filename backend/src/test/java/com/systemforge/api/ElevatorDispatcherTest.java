package com.systemforge.api;

import static org.junit.jupiter.api.Assertions.*;

import com.systemforge.api.algorithms.ElevatorDispatcher;
import com.systemforge.api.algorithms.ElevatorDispatcher.Direction;
import java.util.*;
import org.junit.jupiter.api.Test;

class ElevatorDispatcherTest {

    @Test
    void servesUpwardThenReversesDownwardWithoutStarvation() {
        ElevatorDispatcher d = new ElevatorDispatcher(0, 20, 0);
        d.requestFloor(5);
        d.requestFloor(2);
        d.requestFloor(8);

        List<Integer> visited = new ArrayList<>();
        OptionalInt next;
        while ((next = d.step()).isPresent()) {
            visited.add(next.getAsInt());
            if (next.getAsInt() == 5) {
                // Request below current floor while heading UP
                d.requestFloor(1);
            }
        }
        assertEquals(List.of(2, 5, 8, 1), visited);
        assertEquals(Direction.IDLE, d.getDirection());
    }

    @Test
    void handlesCurrentFloorAndEmptyQueue() {
        ElevatorDispatcher d = new ElevatorDispatcher(0, 10, 4);
        d.requestFloor(4);
        assertTrue(d.step().isEmpty());
        assertEquals(Direction.IDLE, d.getDirection());
    }

    @Test
    void rejectsOutOfBoundsFloors() {
        ElevatorDispatcher d = new ElevatorDispatcher(0, 10, 0);
        assertThrows(IllegalArgumentException.class, () -> d.requestFloor(-1));
        assertThrows(IllegalArgumentException.class, () -> d.requestFloor(11));
    }
}
