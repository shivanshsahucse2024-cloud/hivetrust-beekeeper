
import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Hexagon, LoaderCircle } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign In | HiveTrust" },
      {
        name: "description",
        content: "Sign in to your HiveTrust beekeeper account.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      await signIn(email.trim(), password);

      await navigate({
        to: "/dashboard",
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#071b12] px-5 py-10 text-white">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 inline-flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full border border-[#eac15d]/50 bg-[#eac15d]/10 text-[#f3c969]">
            <Hexagon size={25} />
          </span>

          <span>
            <span className="block text-lg font-bold tracking-[0.2em]">
              HIVETRUST
            </span>
            <span className="block text-[9px] tracking-[0.28em] text-white/50">
              BEEKEEPING · INTELLIGENCE
            </span>
          </span>
        </Link>

        <section className="rounded-3xl border border-white/10 bg-[#102b1d]/90 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#f3c969]">
            WELCOME BACK
          </p>

          <h1 className="font-display text-3xl font-semibold">
            Sign in to HiveTrust
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/60">
            Your apiary, colony health and honey journey are waiting for you.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-white/80"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-[#071b12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#eac15d]"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-white/80"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#f3c969] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/15 bg-[#071b12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#eac15d]"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#f1c35d] to-[#ffdc85] px-5 py-3.5 text-sm font-bold text-[#193322] transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-white/60">
            New to HiveTrust?{" "}
            <Link
              to="/signup"
              className="font-semibold text-[#f3c969] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </section>

        <p className="mt-6 text-center text-xs text-white/35">
          Welcome back to your beekeeping journey.
        </p>
      </div>
    </main>
  );
}
