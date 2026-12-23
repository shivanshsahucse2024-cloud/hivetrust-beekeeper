
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useRouterState,
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app/app-sidebar";
import { Toaster } from "@/components/ui/sonner";
import { SettingsProvider } from "@/lib/settings";
import { AuthProvider } from "@/lib/auth/AuthProvider";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  useEffect(() => {
    reportLovableError(error, {
      boundary: "tanstack_root_error_component",
    });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route =
  createRootRouteWithContext<{ queryClient: QueryClient }>()({
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "HiveTrust — Voice-first beekeeping" },
        {
          name: "description",
          content:
            "Manage your beehives by voice in Hindi, English and Hinglish.",
        },
        { property: "og:title", content: "HiveTrust" },
        {
          property: "og:description",
          content:
            "Manage your beehives by voice in Hindi, English and Hinglish.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap",
        },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  });

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SettingsProvider>
          <RootContent />
          <Toaster />
        </SettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RootContent() {
  const { user, loading } = useAuth();
  const navigate = useRouter();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const isWelcomePage = pathname === "/";

  const isAuthPage = [
    "/signup",
    "/login",
    "/forgot-password",
    "/reset-password",
  ].includes(pathname);

  const isPublicAuthPage = ["/signup", "/login", "/forgot-password"].includes(pathname);
  const isProtectedPage = !isWelcomePage && !isAuthPage;

  useEffect(() => {
    if (loading) return;
    if (isProtectedPage && !user) {
      void navigate.navigate({ to: "/login", replace: true });
      return;
    }
    if (user && (isPublicAuthPage || isWelcomePage)) {
      void navigate.navigate({ to: "/dashboard", replace: true });
    }
  }, [isProtectedPage, isPublicAuthPage, isWelcomePage, loading, navigate, user]);

  if ((isProtectedPage || isPublicAuthPage || isWelcomePage) && loading) {
    return <div className="min-h-screen bg-background" aria-busy="true" />;
  }
  if (isProtectedPage && !user) return null;
  if (user && (isPublicAuthPage || isWelcomePage)) return null;

  return (
    <>
      {isWelcomePage ? (
            <Outlet />
          ) : isAuthPage ? (
            <div
              id="hivetrust-auth-shell"
              className="relative min-h-screen overflow-hidden bg-[#071b12] text-white"
            >
              
<style>{`
  #hivetrust-auth-shell .auth-background-image {
    position: absolute;
    inset: -14px;
    background-image: url('/honeycomb-auth-bg.png');
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
    filter: blur(3px);
    transform: scale(1.035);
    opacity: 1;
  }

  #hivetrust-auth-shell .auth-background-overlay {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        90deg,
        rgba(5, 25, 15, 0.30),
        rgba(5, 25, 15, 0.48)
      ),
      linear-gradient(
        180deg,
        rgba(5, 25, 15, 0.28),
        rgba(3, 18, 11, 0.52)
      );
  }

  #hivetrust-auth-shell .auth-page-content {
    position: relative;
    z-index: 10;
  }

  #hivetrust-auth-shell .auth-page-content > main {
    background: transparent !important;
  }

  @media (max-width: 640px) {
    #hivetrust-auth-shell .auth-background-image {
      background-position: 65% center;
      filter: blur(4px);
    }

    #hivetrust-auth-shell .auth-background-overlay {
      background: rgba(3, 18, 11, 0.55);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    #hivetrust-auth-shell * {
      scroll-behavior: auto !important;
    }
  }
`}</style>


              <div
                aria-hidden="true"
                className="auth-background-image pointer-events-none"
              />

              <div
                aria-hidden="true"
                className="auth-background-overlay pointer-events-none"
              />

              <div className="auth-page-content relative z-10 min-h-screen">
                <Outlet />
              </div>
            </div>
          ) : (
            <SidebarProvider>
              <div className="flex min-h-screen w-full">
                <AppSidebar />

                <div className="flex min-w-0 flex-1 flex-col">
                  <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
                    <SidebarTrigger />

                    <span className="text-sm text-muted-foreground">
                      Namaste 🐝
                    </span>

                  </header>

                  <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          )}
    </>
  );
}
