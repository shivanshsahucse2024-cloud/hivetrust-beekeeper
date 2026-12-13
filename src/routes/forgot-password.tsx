
import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Hexagon, LoaderCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset Password | HiveTrust" },
      {
        name: "description",
        content: "Recover access to your HiveTrust account.",
      },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        throw error;
      }

      setSuccessMessage(
        "If an account exists for this email, you will receive a password recovery link. Please check your inbox."
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to send the recovery email. Please try again."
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
            ACCOUNT RECOVERY
          </p>

          <h1 className="font-display text-3xl font-semibold">
            Forgot your password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/60">
            No worries. Enter the email address associated with your
            HiveTrust account and we'll send you a recovery link.
          </p>

          <form onSubmit={handleReset} className="mt-8 space-y-5">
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

            {errorMessage && (
              <p
                role="alert"
                className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300"
              >
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <p
                role="status"
                className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm leading-6 text-emerald-300"
              >
                {successMessage}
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
                  Sending recovery link...
                </>
              ) : (
                <>
                  Send recovery link
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#f3c969] hover:underline"
            >
              <ArrowLeft size={16} />
              Back to sign in
            </Link>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-white/35">
          We'll help you get back to your apiary.
        </p>
      </div>
    </main>
  );
}
