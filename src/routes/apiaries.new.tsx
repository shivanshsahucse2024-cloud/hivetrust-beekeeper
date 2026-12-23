import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Hexagon, LoaderCircle, MapPin } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { createApiary } from "@/services/apiaries";

export const Route = createFileRoute("/apiaries/new")({
  head: () => ({
    meta: [
      { title: "Create Your Apiary | HiveTrust" },
      { name: "description", content: "Add your first apiary to HiveTrust." },
    ],
  }),
  component: CreateApiaryPage,
});

function CreateApiaryPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const createMutation = useMutation({
    mutationFn: createApiary,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["apiaries"] }),
        queryClient.invalidateQueries({ queryKey: ["hives"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
      toast.success("Your apiary has been created.");
      await navigate({ to: "/dashboard", replace: true });
    },
    onError: (error: Error) => {
      setErrorMessage(error.message || "Could not create your apiary. Please try again.");
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const trimmedName = name.trim();
    const trimmedLocation = location.trim();
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setErrorMessage("Apiary name must be between 2 and 120 characters.");
      return;
    }
    if (trimmedLocation.length < 2 || trimmedLocation.length > 200) {
      setErrorMessage("Location must be between 2 and 200 characters.");
      return;
    }

    createMutation.mutate({ name: trimmedName, location: trimmedLocation });
  }

  return (
    <>
      <PageHeader
        title="Create your apiary"
        subtitle="Start with the place your colonies call home."
        actions={
          <Button asChild variant="outline">
            <Link to="/dashboard">
              <ArrowLeft className="mr-2 size-4" />
              Back to dashboard
            </Link>
          </Button>
        }
      />

      <section className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[#E8E1D2] bg-[#FFFEFA] shadow-[0_12px_35px_rgba(54,65,43,0.08)]">
        <div className="bg-[#244B35] px-6 py-7 text-white sm:px-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-[#F2C66D]/15 text-[#F2C66D]">
            <Hexagon className="size-6" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold">
            Your first apiary
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-white/75">
            Add a name and location. Your apiary will be saved to your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
          <div>
            <label htmlFor="apiary-name" className="mb-2 block text-sm font-medium">
              Apiary name
            </label>
            <input
              id="apiary-name"
              name="name"
              required
              minLength={2}
              maxLength={120}
              autoComplete="organization"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Sunrise Apiary"
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <div>
            <label htmlFor="apiary-location" className="mb-2 block text-sm font-medium">
              Location
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="apiary-location"
                name="location"
                required
                minLength={2}
                maxLength={200}
                autoComplete="street-address"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Village, district or region"
                className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </div>
          </div>

          {errorMessage && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {errorMessage}
            </p>
          )}

          <Button type="submit" disabled={createMutation.isPending} className="w-full">
            {createMutation.isPending ? (
              <>
                <LoaderCircle className="mr-2 size-4 animate-spin" />
                Creating apiary...
              </>
            ) : (
              <>
                Create apiary
                <ArrowRight className="ml-2 size-4" />
              </>
            )}
          </Button>
        </form>
      </section>
    </>
  );
}
