import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}));

vi.mock("@/lib/supabase", () => ({ supabase: { auth } }));

import { AuthProvider, useAuth } from "@/lib/auth/AuthProvider";

function AuthActions() {
  const { user, signUp, signIn } = useAuth();
  const [result, setResult] = React.useState("");

  return (
    <>
      <p>Current user: {user?.id ?? "signed out"}</p>
      <button onClick={() => void signUp("bee@example.com", "password123", "Bee Keeper").then(
        () => setResult("signup complete"),
        (error: Error) => setResult(error.message),
      )}>Create account</button>
      <button onClick={() => void signIn("bee@example.com", "password123").then(
        () => setResult("login complete"),
        (error: Error) => setResult(error.message),
      )}>Sign in</button>
      <p role="status">{result}</p>
    </>
  );
}

function renderAuthActions(queryClient = new QueryClient()) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthActions />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
  auth.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  });
});

describe("authenticated signup", () => {
  it("clears demo query data when restoring an authenticated session", async () => {
    const user = { id: "restored-user" };
    const queryClient = new QueryClient();
    queryClient.setQueryData(["dashboard"], { demo: true });
    auth.getSession.mockResolvedValue({
      data: { session: { user, access_token: "test-token" } },
      error: null,
    });

    renderAuthActions(queryClient);

    expect(await screen.findByText("Current user: restored-user")).toBeInTheDocument();
    expect(queryClient.getQueryData(["dashboard"])).toBeUndefined();
  });

  it("saves the full name and updates the provider from the returned session", async () => {
    const user = { id: "user-1", user_metadata: { full_name: "Bee Keeper" } };
    auth.signUp.mockResolvedValue({
      data: { user, session: { user, access_token: "test-token" } },
      error: null,
    });
    renderAuthActions();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await screen.findByText("signup complete");
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "bee@example.com",
      password: "password123",
      options: { data: { full_name: "Bee Keeper" } },
    });
    expect(screen.getByText("Current user: user-1")).toBeInTheDocument();
  });

  it("reports when Supabase does not return a session", async () => {
    auth.signUp.mockResolvedValue({
      data: { user: { id: "user-1" }, session: null },
      error: null,
    });
    renderAuthActions();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(
      "Check that email confirmation is disabled",
    ));
    expect(screen.getByText("Current user: signed out")).toBeInTheDocument();
  });

  it("shows duplicate-email signup errors from Supabase", async () => {
    auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "User already registered" },
    });
    renderAuthActions();

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("User already registered"));
  });

  it("preserves email/password login errors", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials" },
    });
    renderAuthActions();

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Invalid login credentials",
    );
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: "bee@example.com",
      password: "password123",
    });
  });
});
