import type { ReactNode } from "react";
import launch from "@/data/launch.json";
import { YourTime } from "../../components/LocalTime";
import { BUILD_NOW } from "@/lib/data";

/*
 * The launch checklist, from data/launch.json (Kuro's official maintenance
 * notice and Steam announcement, cross-checked), as guide rows at the top of
 * the live tab. Each item has its own build-time gate, so the section ages
 * across rebuilds: eligibility and pre-download drop once maintenance
 * starts, the claim item appears at go-live, and the whole section retires
 * when the version ends. Times are authored in ET, with the reader's own
 * time added by YourTime.
 */

const T = {
  predownload: Date.parse(launch.predownloadOpensAt),
  maintenance: Date.parse(launch.maintenanceStartsAt),
  goLive: Date.parse(launch.goLiveAt),
  hideAfter: Date.parse(launch.sectionHideAfter),
};

export function launchSectionActive(now: number): boolean {
  return now < T.hideAfter;
}

const YOURS = ", ";

export default function LaunchChecklist() {
  const now = BUILD_NOW;
  if (!launchSectionActive(now)) return null;

  const rows: { key: string; lead: ReactNode; text: ReactNode }[] = [];

  if (now < T.maintenance) {
    rows.push({
      key: "eligibility",
      lead: "Don't miss the compensation",
      text: (
        <>
          {launch.compensation} goes to every account that has a character created and the Mail feature unlocked{" "}
          <strong>before Wed Nov 11, 3:00 PM ET</strong>
          <YourTime iso={launch.maintenanceStartsAt} prefix={YOURS} />. New or returning player? Unlock Mail before that time or the
          compensation is gone.
        </>
      ),
    });
  }

  if (now >= T.goLive) {
    rows.push({
      key: "claim",
      lead: "Claim your compensation",
      text: (
        <>
          {launch.compensation}. {launch.compensationClaim}
        </>
      ),
    });
  }

  if (now < T.maintenance) {
    rows.push({
      key: "predownload",
      lead: (
        <>
          {now >= T.predownload ? "Pre-download is open" : "Pre-download opens Mon Nov 9, 9:00 PM ET"}
          {now < T.predownload && <YourTime iso={launch.predownloadOpensAt} prefix={YOURS} />}
        </>
      ),
      text: <>Download {launch.version} early so you can play the moment the servers open. {launch.predownloadSizes}.</>,
    });
  }

  if (now < T.goLive + 24 * 3600 * 1000) {
    rows.push({
      key: "maintenance",
      lead: "Maintenance: Wed Nov 11, 3:00 PM to 10:00 PM ET",
      text: (
        <>
          The game is offline for the update, and Version {launch.version} goes live the moment it ends
          <YourTime iso={launch.goLiveAt} prefix={YOURS} />. If maintenance runs long, Kuro posts a follow-up notice and adjusts the
          compensation.
        </>
      ),
    });
  }

  rows.push({
    key: "steam",
    lead: "On Steam? You need a reinstall",
    text: (
      <>
        Steam&apos;s download method is being replaced by Kuro&apos;s Official Launcher. Uninstall the old package completely, install the new
        Official Launcher through Steam, then pick a resource tier (UHD, HD or SD) inside it. Your account and progress are not touched. The
        full install needs about {launch.steamStorageGb} GB free on PC, and Steam gets no pre-download for {launch.version}; that starts with
        Version 4.0.
      </>
    ),
  });

  return (
    <section className="gd-sec" aria-labelledby="launch">
      <span id="vo-launch" className="gd-alias" aria-hidden="true" />
      <h2 id="launch" tabIndex={-1}>
        Launch checklist
      </h2>
      <p className="gd-intro">
        The dates around the update itself: pre-download, downtime, and the one deadline that costs you {launch.compensation.split(" + ")[0]}{" "}
        if you miss it. {launch.verifiedVia}
      </p>
      <div className="gd-rows">
        {rows.map((r) => (
          <div key={r.key} className="gd-row">
            <span className="gd-lead">
              <b>{r.lead}</b>
            </span>
            <p>{r.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
