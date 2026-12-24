import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { MenuProvider } from '@/components/MenuContext';
import OpeningScreen from '@/components/OpeningScreen';
import { emailLinkError } from '@/lib/auth-rules';

import appCss from "../styles.css?url";
import { CartProvider } from "../CartContext.jsx";
import Navbar from "../components/Navbar.jsx";
import { reportLovableError } from "../lib/lovable-error-reporting";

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
          Something went wrong on our end. You can try refreshing or head back home.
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

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      { title: "Pizza Mont Royal" },
      {
        name: "description",
        content: "Local pizza ordering and delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },

      // PWA configuration
      { name: "theme-color", content: "#ff5733" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      {
        name: "apple-mobile-web-app-status-bar-style",
        content: "default",
      },
      { name: "apple-mobile-web-app-title", content: "Pizza" },
    ],

    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=Nunito:wght@400;700;800&display=swap",
      },
      {
        rel: "icon",
        href: "/favicon.ico",
        type: "image/x-icon",
      },

      // PWA manifest
      {
        rel: "manifest",
        href: "/manifest.json",
      },

      // iPhone home screen icon
      {
        rel: "apple-touch-icon",
        href: "/icon-192.png",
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
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  // Register service worker in production
  useEffect(() => {
    if (
      import.meta.env.PROD &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log(
            "Pizza PWA service worker registered:",
            registration.scope
          );
        })
        .catch((error) => {
          console.error(
            "Service worker registration failed:",
            error
          );
        });
    }
  }, []);

  // Existing authentication
  useEffect(() => {
    const linkError = emailLinkError(
      window.location.hash,
      window.location.search
    );

    if (window.location.pathname === '/' && linkError) {
      sessionStorage.setItem(
        'pizza-email-link-error',
        linkError
      );
      router.navigate({ to: '/auth' });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSignedIn(Boolean(session));

      if (event === 'PASSWORD_RECOVERY') {
        sessionStorage.setItem('pizza-recovery', 'yes');
        router.navigate({ to: '/reset-password' });
      }

      if (
        !['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)
      ) {
        return;
      }

      router.invalidate();

      if (event !== 'SIGNED_OUT') {
        queryClient.invalidateQueries();
      }
    });

    return () => subscription.unsubscribe();
  }, [queryClient, router]);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();

    router.navigate({
      to: '/auth',
      replace: true,
    });
  }

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <MenuProvider>
          <div className="app">
            <OpeningScreen />

            <Outlet />

            <div className="staff-link">
              {signedIn ? (
                <>
                  <Link to="/staff">
                    Employee Dashboard
                  </Link>

                  <Button variant="link" onClick={signOut}>
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link to="/auth">
                  Employee Sign In
                </Link>
              )}
            </div>

            <Navbar />
          </div>
        </MenuProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}