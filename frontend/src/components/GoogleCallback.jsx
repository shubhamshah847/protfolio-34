import React, { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

export default function GoogleCallback() {
  const connected = new URLSearchParams(window.location.search).get("status") === "connected";

  useEffect(() => {
    if (!connected) return undefined;
    try {
      window.sessionStorage.setItem("google_connection_notice", "connected");
    } catch (_) {}
    const timer = window.setTimeout(
      () => window.location.replace("http://localhost:5173/"),
      2500
    );
    return () => window.clearTimeout(timer);
  }, [connected]);

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <section
        className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm"
        style={{ borderColor: "var(--border)" }}
        aria-live="polite"
      >
        {connected ? (
          <>
            <CheckCircle2 className="mx-auto mb-4 text-green-600" size={44} />
            <h1 className="text-2xl font-bold tracking-tight">Google connected successfully!</h1>
            <p className="mt-2 text-sm text-zinc-500">
              Your account is connected. Returning to your portfolio…
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight">Connection not confirmed</h1>
            <p className="mt-2 text-sm text-zinc-500">
              We couldn&apos;t confirm that your Google account was connected.
            </p>
            <a className="btn-primary mt-6 inline-flex" href="/">
              Return to portfolio
            </a>
          </>
        )}
      </section>
    </main>
  );
}
