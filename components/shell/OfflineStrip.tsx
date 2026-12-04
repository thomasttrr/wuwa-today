"use client";

import { useEffect, useState } from "react";
import { offlineStripText } from "@/lib/offline";

/**
 * With no signal, a strip under the bar: the page shown is a saved copy, as
 * of its build, so a code or a date on it may have changed since. It sets
 * data-offline on <html>, which pushes --bar-h down by the strip's height
 * (app/select.css). Nothing in the static HTML: the phone decides.
 */
export default function OfflineStrip({ builtAt }: { builtAt: number }) {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const check = () => setOffline(!navigator.onLine);
    check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    if (offline) root.dataset.offline = "";
    else delete root.dataset.offline;
  }, [offline]);
  if (!offline) return null;
  return (
    <p className="sh-off" role="status">
      {offlineStripText(builtAt)}
    </p>
  );
}
