const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:8080/api/v1" : "");

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface ProgressDto {
  lessonSlug: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  completionPercentage: number;
  lastAccessedAt: string;
  completedAt: string | null;
}

export interface ArchitectureProjectDto {
  id: string;
  name: string;
  description: string;
  diagramJson: string;
  updatedAt: string;
}

export interface CodeExecutionRequest {
  className: string;
  code: string;
  testHarness?: string;
}

export interface CodeExecutionResponse {
  status: "SUCCESS" | "COMPILATION_ERROR" | "RUNTIME_ERROR" | "TIMEOUT" | "UNAVAILABLE";
  stdout: string;
  stderr: string;
  executionMs: number;
  isolationMode: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE) {
    throw new ApiError(503, "Backend API URL is not configured (set NEXT_PUBLIC_API_URL).");
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      msg = body.message || body.error || msg;
    } catch {
      // ignore non-JSON body
    }
    throw new ApiError(res.status, msg);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  auth: {
    me: () => request<AuthUser>("/auth/me"),
    register: (name: string, email: string, password: string) =>
      request<AuthUser>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      }),
    login: (email: string, password: string) =>
      request<AuthUser>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    logout: () => request<void>("/auth/logout", { method: "POST" }),
  },
  progress: {
    list: () => request<ProgressDto[]>("/progress"),
    upsert: (lessonSlug: string, status: "IN_PROGRESS" | "COMPLETED", completionPercentage: number) =>
      request<ProgressDto>(`/progress/${encodeURIComponent(lessonSlug)}`, {
        method: "PUT",
        body: JSON.stringify({ status, completionPercentage }),
      }),
  },
  bookmarks: {
    list: () => request<{ lessonSlug: string; createdAt: string }[]>("/bookmarks"),
    add: (lessonSlug: string) =>
      request<void>(`/bookmarks/${encodeURIComponent(lessonSlug)}`, { method: "POST" }),
    remove: (lessonSlug: string) =>
      request<void>(`/bookmarks/${encodeURIComponent(lessonSlug)}`, { method: "DELETE" }),
  },
  architectures: {
    list: () => request<ArchitectureProjectDto[]>("/architectures"),
    create: (name: string, description: string, diagramJson: string) =>
      request<ArchitectureProjectDto>("/architectures", {
        method: "POST",
        body: JSON.stringify({ name, description, diagramJson }),
      }),
    update: (id: string, name: string, description: string, diagramJson: string) =>
      request<ArchitectureProjectDto>(`/architectures/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name, description, diagramJson }),
      }),
    remove: (id: string) =>
      request<void>(`/architectures/${id}`, { method: "DELETE" }),
  },
  code: {
    execute: (payload: CodeExecutionRequest) =>
      request<CodeExecutionResponse>("/code/execute", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },
};
