
import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Hexagon, LoaderCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose New Password | HiveTrust" },
      {
        name: "description",
        content: "Set a new password for your HiveTrust account.",
      },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (password.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        throw new Error(
          "Your recovery link is invalid or has expired. Please request a new one."
        );
      }

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        throw error;
      }

      setSuccessMessage("Your password has been updated successfully.");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleContinue() {
    await supabase.auth.signOut();
    await navigate({ to: "/login" });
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
            ACCOUNT RECOVERY
          </p>

          <h1 className="font-display text-3xl font-semibold">
            Set a new password
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/60">
            Choose a new password for your HiveTrust account. Use at least
            eight characters.
          </p>

          {successMessage ? (
            <div className="mt-8 space-y-5">
              <p
                role="status"
                className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm leading-6 text-emerald-300"
              >
                {successMessage}
              </p>

              <button
                type="button"
                onClick={handleContinue}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#f1c35d] to-[#ffdc85] px-5 py-3.5 text-sm font-bold text-[#193322] transition hover:-translate-y-0.5 hover:brightness-110"
              >
                Continue to sign in
                <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleReset} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-white/80"
                >
                  New password
                </label>

                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-white/15 bg-[#071b12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#eac15d]"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-white/80"
                >
                  Confirm new password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your new password again"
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
                    Updating password...
                  </>
                ) : (
                  <>
                    Update password
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {!successMessage && (
            <p className="mt-7 text-center text-sm text-white/60">
              Remember your password?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#f3c969] hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-white/35">
          Secure access to your beekeeping journey.
        </p>
      </div>
    </main>
  );
}
