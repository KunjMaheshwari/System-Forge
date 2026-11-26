package com.systemforge.api.execution;

import com.systemforge.api.dto.ApiDtos.CodeExecutionResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;

/**
 * Isolated Java 21 Code Execution Service.
 *
 * Modes:
 * - "disabled": Refuses execution (default in production unless a verified container sandbox is enabled).
 * - "docker": Compiles and runs inside a hardened ephemeral container (non-root, read-only rootfs,
 *   no network, dropped Linux capabilities, PID/CPU/RAM limits). Never falls back to host subprocess.
 * - "subprocess": Local development/test only. Explicitly refused if the "prod" Spring profile is active.
 */
@Service
public class JavaCodeExecutionService {
    private static final int MAX_OUTPUT_BYTES = 16_384;
    private static final List<Pattern> FORBIDDEN_PATTERNS = List.of(
        Pattern.compile("\\bRuntime\\.getRuntime\\b"),
        Pattern.compile("\\bProcessBuilder\\b"),
        Pattern.compile("\\bjava\\.io\\.File\\b"),
        Pattern.compile("\\bjava\\.nio\\.file\\b"),
        Pattern.compile("\\bjava\\.net\\b"),
        Pattern.compile("\\bSystem\\.exit\\b"),
        Pattern.compile("\\bClassLoader\\b"),
        Pattern.compile("\\bjava\\.lang\\.reflect\\b")
    );

    private final String mode;
    private final int timeoutSeconds;
    private final int maxMemoryMb;
    private final String dockerImage;
    private final boolean prodProfileActive;

    public JavaCodeExecutionService(
        @Value("${systemforge.execution.mode:disabled}") String mode,
        @Value("${systemforge.execution.timeout-seconds:5}") int timeoutSeconds,
        @Value("${systemforge.execution.max-memory-mb:128}") int maxMemoryMb,
        @Value("${systemforge.execution.docker-image:eclipse-temurin:21-jdk-alpine}") String dockerImage,
        Environment environment
    ) {
        this.mode = mode != null ? mode.trim().toLowerCase() : "disabled";
        this.timeoutSeconds = timeoutSeconds;
        this.maxMemoryMb = maxMemoryMb;
        this.dockerImage = dockerImage;
        this.prodProfileActive = environment != null &&
            Arrays.asList(environment.getActiveProfiles()).contains("prod");
    }

    public CodeExecutionResponse execute(String className, String sourceCode) {
        long start = System.currentTimeMillis();

        if ("disabled".equals(mode)) {
            return new CodeExecutionResponse(
                "DISABLED",
                "",
                "Java Code Lab execution is disabled in this environment until an isolated container sandbox is enabled.",
                0,
                "disabled"
            );
        }

        if ("subprocess".equals(mode) && prodProfileActive) {
            return new CodeExecutionResponse(
                "DISABLED",
                "",
                "Unsafe host subprocess execution is strictly forbidden in the production profile.",
                0,
                "blocked-in-prod"
            );
        }

        for (Pattern forbidden : FORBIDDEN_PATTERNS) {
            if (forbidden.matcher(sourceCode).find()) {
                return new CodeExecutionResponse(
                    "COMPILATION_ERROR",
                    "",
                    "Security policy rejected restricted API usage: " + forbidden.pattern(),
                    System.currentTimeMillis() - start,
                    mode
                );
            }
        }

        if ("docker".equals(mode)) {
            return executeInHardenedDocker(className, sourceCode, start);
        }
        if ("subprocess".equals(mode)) {
            return executeInLocalSubprocess(className, sourceCode, start);
        }

        return new CodeExecutionResponse("UNAVAILABLE", "", "Unknown execution mode: " + mode, 0, mode);
    }

    private CodeExecutionResponse executeInHardenedDocker(String className, String sourceCode, long start) {
        if (!isDockerAvailable()) {
            return new CodeExecutionResponse(
                "UNAVAILABLE",
                "",
                "Isolated Docker execution sandbox is currently unavailable. Refusing to fall back to host execution.",
                System.currentTimeMillis() - start,
                "docker-unavailable"
            );
        }

        Path workDir = null;
        try {
            workDir = Files.createTempDirectory("systemforge-sandbox-");
            Path javaFile = workDir.resolve(className + ".java");
            Files.writeString(javaFile, sourceCode, StandardCharsets.UTF_8);

            // Compile and run entirely inside a hardened non-root ephemeral container (no host secrets, no network)
            ProcessBuilder pb = new ProcessBuilder(
                "docker", "run", "--rm",
                "--user", "65534:65534",
                "--read-only",
                "--network", "none",
                "--memory", maxMemoryMb + "m",
                "--memory-swap", maxMemoryMb + "m",
                "--cpus", "0.5",
                "--pids-limit", "64",
                "--cap-drop", "ALL",
                "--security-opt", "no-new-privileges:true",
                "--tmpfs", "/tmp:rw,noexec,nosuid,size=16m",
                "-v", workDir.toAbsolutePath() + ":/src:ro",
                dockerImage,
                "sh", "-c",
                "javac --release 21 -d /tmp /src/" + className + ".java && java -Xmx" + maxMemoryMb + "m -cp /tmp " + className
            );

            Process proc = pb.start();
            boolean finished = proc.waitFor(timeoutSeconds, TimeUnit.SECONDS);
            if (!finished) {
                proc.destroyForcibly();
                return new CodeExecutionResponse(
                    "TIMEOUT", "", "Container execution exceeded " + timeoutSeconds + "s limit.",
                    System.currentTimeMillis() - start, "docker-hardened"
                );
            }

            String stdout = truncate(new String(proc.getInputStream().readAllBytes(), StandardCharsets.UTF_8));
            String stderr = truncate(new String(proc.getErrorStream().readAllBytes(), StandardCharsets.UTF_8));
            String status = proc.exitValue() == 0 ? "SUCCESS" : "RUNTIME_ERROR";
            return new CodeExecutionResponse(status, stdout, stderr, System.currentTimeMillis() - start, "docker-hardened");
        } catch (Exception ex) {
            return new CodeExecutionResponse("UNAVAILABLE", "", "Sandbox error: " + ex.getMessage(), System.currentTimeMillis() - start, "docker-error");
        } finally {
            cleanup(workDir);
        }
    }

    private CodeExecutionResponse executeInLocalSubprocess(String className, String sourceCode, long start) {
        Path workDir = null;
        try {
            workDir = Files.createTempDirectory("systemforge-local-");
            Path javaFile = workDir.resolve(className + ".java");
            Files.writeString(javaFile, sourceCode, StandardCharsets.UTF_8);

            ProcessBuilder compilePb = new ProcessBuilder("javac", "--release", "21", javaFile.getFileName().toString());
            compilePb.directory(workDir.toFile());
            Process compileProc = compilePb.start();
            if (!compileProc.waitFor(timeoutSeconds, TimeUnit.SECONDS)) {
                compileProc.destroyForcibly();
                return new CodeExecutionResponse("TIMEOUT", "", "Compilation timed out after " + timeoutSeconds + "s", System.currentTimeMillis() - start, "local-subprocess");
            }
            String compileErr = truncate(new String(compileProc.getErrorStream().readAllBytes(), StandardCharsets.UTF_8));
            if (compileProc.exitValue() != 0) {
                return new CodeExecutionResponse("COMPILATION_ERROR", "", compileErr, System.currentTimeMillis() - start, "local-subprocess");
            }

            ProcessBuilder runPb = new ProcessBuilder("java", "-Xmx" + maxMemoryMb + "m", "-cp", workDir.toAbsolutePath().toString(), className);
            runPb.directory(workDir.toFile());
            Process runProc = runPb.start();
            if (!runProc.waitFor(timeoutSeconds, TimeUnit.SECONDS)) {
                runProc.destroyForcibly();
                return new CodeExecutionResponse("TIMEOUT", "", "Execution exceeded timeout limit of " + timeoutSeconds + " seconds.", System.currentTimeMillis() - start, "local-subprocess");
            }

            String stdout = truncate(new String(runProc.getInputStream().readAllBytes(), StandardCharsets.UTF_8));
            String stderr = truncate(new String(runProc.getErrorStream().readAllBytes(), StandardCharsets.UTF_8));
            String status = runProc.exitValue() == 0 ? "SUCCESS" : "RUNTIME_ERROR";
            return new CodeExecutionResponse(status, stdout, stderr, System.currentTimeMillis() - start, "local-subprocess");
        } catch (Exception ex) {
            return new CodeExecutionResponse("UNAVAILABLE", "", "Execution error: " + ex.getMessage(), System.currentTimeMillis() - start, "local-subprocess");
        } finally {
            cleanup(workDir);
        }
    }

    private boolean isDockerAvailable() {
        try {
            Process p = new ProcessBuilder("docker", "info").start();
            return p.waitFor(2, TimeUnit.SECONDS) && p.exitValue() == 0;
        } catch (Exception ex) {
            return false;
        }
    }

    private String truncate(String s) {
        return s.length() > MAX_OUTPUT_BYTES ? s.substring(0, MAX_OUTPUT_BYTES) + "\n...[output truncated at 16KB]" : s;
    }

    private void cleanup(Path dir) {
        if (dir == null || !Files.exists(dir)) return;
        try (var stream = Files.walk(dir)) {
            stream.sorted(Comparator.reverseOrder()).forEach(p -> {
                try { Files.deleteIfExists(p); } catch (IOException ignored) {}
            });
        } catch (IOException ignored) {}
    }
}
