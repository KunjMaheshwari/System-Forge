package com.systemforge.api;

import static org.junit.jupiter.api.Assertions.*;

import com.systemforge.api.dto.ApiDtos.CodeExecutionResponse;
import com.systemforge.api.execution.JavaCodeExecutionService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class JavaCodeExecutionServiceTest {

    private final JavaCodeExecutionService localService =
        new JavaCodeExecutionService("subprocess", 2, 128, "eclipse-temurin:21-jdk-alpine", new MockEnvironment());

    @Test
    void executesValidJava21ProgramInLocalSubprocess() {
        String code = "public class Main { public static void main(String[] a) { System.out.println(\"HELLO_SF\"); } }";
        CodeExecutionResponse res = localService.execute("Main", code);
        assertEquals("SUCCESS", res.status());
        assertTrue(res.stdout().contains("HELLO_SF"));
    }

    @Test
    void reportsCompilationErrorsHonestly() {
        String badCode = "public class Main { public static void main(String[] a) { int x = ; } }";
        CodeExecutionResponse res = localService.execute("Main", badCode);
        assertEquals("COMPILATION_ERROR", res.status());
        assertFalse(res.stderr().isBlank());
    }

    @Test
    void reportsRuntimeExceptions() {
        String code = "public class Main { public static void main(String[] a) { throw new IllegalStateException(\"BOOM\"); } }";
        CodeExecutionResponse res = localService.execute("Main", code);
        assertEquals("RUNTIME_ERROR", res.status());
        assertTrue(res.stderr().contains("BOOM"));
    }

    @Test
    void enforcesTimeoutOnInfiniteLoop() {
        String code = "public class Main { public static void main(String[] a) { while (true) {} } }";
        CodeExecutionResponse res = localService.execute("Main", code);
        assertEquals("TIMEOUT", res.status());
    }

    @Test
    void truncatesExcessiveStdout() {
        String code = "public class Main { public static void main(String[] a) { System.out.println(\"A\".repeat(30000)); } }";
        CodeExecutionResponse res = localService.execute("Main", code);
        assertEquals("SUCCESS", res.status());
        assertTrue(res.stdout().contains("[output truncated at 16KB]"));
    }

    @Test
    void rejectsRestrictedApis() {
        String pbCode = "public class Main { public static void main(String[] a) throws Exception { new ProcessBuilder(\"ls\").start(); } }";
        assertEquals("COMPILATION_ERROR", localService.execute("Main", pbCode).status());

        String netCode = "import java.net.Socket; public class Main { public static void main(String[] a) {} }";
        assertEquals("COMPILATION_ERROR", localService.execute("Main", netCode).status());
    }

    @Test
    void disabledModeNeverExecutesCode() {
        var disabled = new JavaCodeExecutionService("disabled", 2, 128, "eclipse-temurin:21-jdk-alpine", new MockEnvironment());
        CodeExecutionResponse res = disabled.execute("Main", "public class Main { public static void main(String[] a) {} }");
        assertEquals("DISABLED", res.status());
    }

    @Test
    void prodProfileStrictlyBlocksHostSubprocessExecution() {
        MockEnvironment prodEnv = new MockEnvironment().withProperty("spring.profiles.active", "prod");
        prodEnv.setActiveProfiles("prod");
        var unsafeInProd = new JavaCodeExecutionService("subprocess", 2, 128, "eclipse-temurin:21-jdk-alpine", prodEnv);
        CodeExecutionResponse res = unsafeInProd.execute("Main", "public class Main { public static void main(String[] a) {} }");
        assertEquals("DISABLED", res.status());
        assertTrue(res.stderr().contains("forbidden in the production profile"));
    }
}
