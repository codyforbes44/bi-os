import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { BUILD_ID, isNewBuild } from "@/lib/app/build";

const INTERVAL = 30 * 60 * 1000;

export function UpdatePill() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let stopped = false;
    const check = async () => {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const r = await fetch("/api/public/version", { cache: "no-store" });
        if (!r.ok) return;
        const { build } = await r.json();
        if (isNewBuild(BUILD_ID, build)) setReady(true);
      } catch {
        /* offline: try again later */
      }
    };
    check();
    const id = setInterval(check, INTERVAL);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      stopped = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);
  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      title="A new version is published. Reload when convenient."
      className="flex items-center gap-1 rounded-full border border-primary px-3 py-1 text-xs text-primary hover:bg-primary/10"
    >
      <RefreshCw size={12} /> Update ready · Reload
    </button>
  );
}
