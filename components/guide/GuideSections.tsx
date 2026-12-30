import type { CSSProperties } from "react";
import EvidenceTag from "@/components/news/EvidenceTag";
import CardStrip from "@/components/shell/CardStrip";
import SpoilerCover from "@/components/SpoilerCover";
import { ELEMENT_COLORS } from "@/lib/elements";
import type { Face } from "@/lib/faces";
import {
  buildLayout,
  claimSep,
  groupSub,
  type ClaimMedia,
  type GuideClaim,
  type GuideRow,
  type BarRow,
  type GuideSection,
  type RewardGroup,
  type SetBuild,
  type SetCard,
  type SetMembers,
  type TeamGroup,
} from "@/lib/guide";
import FaceTile from "./FaceTile";
import GuideSwitch from "./GuideSwitch";
import RichText from "./RichText";
import RosterFaces from "./RosterFaces";

function Tag({ row }: { row: GuideRow }) {
  if (!row.tag) return null;
  const color = row.element ? ELEMENT_COLORS[row.element] : undefined;
  return color ? (
    <span className="gd-tag el" style={{ "--tc": color } as CSSProperties}>
      {row.tag}
    </span>
  ) : (
    <span className="gd-tag">{row.tag}</span>
  );
}

function RowBody({ row }: { row: GuideRow }) {
  return (
    <>
      <span className="gd-lead">
        {row.icon && (
          // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
          <img className="gd-lead-icon" src={row.icon} alt="" width={36} height={36} loading="lazy" decoding="async" />
        )}
        <b>{row.lead}</b>
        <Tag row={row} />
      </span>
      <p>
        <RichText text={row.text} />
      </p>
    </>
  );
}

function Rewards({ groups }: { groups: RewardGroup[] }) {
  return groups.map((g) => {
    const sub = groupSub(g);
    return (
      <div key={g.head} className="gd-rew">
        <h3>
          <span>{g.head}</span>
          {sub && <span className="gd-rew-sub">{sub}</span>}
        </h3>
        {g.rows.map((r, i) => (
          <div key={i} className="gd-rew-row">
            <span className="gd-rew-v">
              <b>{r.value}</b>
              <span>{r.unit}</span>
            </span>
            <span className="gd-rew-t">
              {r.astrite > 0 && <b>Astrite ×{r.astrite}</b>}
              {r.astrite > 0 && r.rest && ", "}
              <RichText text={r.rest} />
            </span>
          </div>
        ))}
      </div>
    );
  });
}

/** A visual breakdown: one flat bar per row, filled in the page's element
 *  colour to value of max, with the count at the right. */
function Bars({ rows }: { rows: BarRow[] }) {
  return (
    <div className="gd-bars">
      {rows.map((r) => (
        <div key={r.label} className="gd-bar">
          <div className="gd-bar-top">
            <b>{r.label}</b>
            <span className="gd-bar-v">
              {r.value} / {r.max}
              {r.unit ? ` ${r.unit}` : ""}
            </span>
          </div>
          <div className="gd-bar-track" role="img" aria-label={`${r.label}: ${r.value} of ${r.max}`}>
            <span style={{ width: `${Math.round((r.value / r.max) * 100)}%` }} />
          </div>
          {r.text && (
            <p className="gd-bar-t">
              <RichText text={r.text} />
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function Teams({ groups, faces }: { groups: TeamGroup[]; faces: Record<string, Face> }) {
  return groups.map((g, gi) => {
    /* Under a group head the names sit one level down; without one they
       follow the section's h2 directly, so no level is skipped. */
    const Name = g.head ? "h4" : "h3";
    return (
      <div key={g.head ?? gi} className="gd-team-group">
        {g.head && <h3 className="gd-team-head">{g.head}</h3>}
        <ul className="gd-teams" role="list">
          {g.rows.map((t, i) => (
            <li key={i} className="gd-team">
              {(t.name || t.tag) && (
                <div className="gd-team-top">
                  {t.name && <Name>{t.name}</Name>}
                  {t.tag && <span className="gd-tag">{t.tag}</span>}
                </div>
              )}
              {t.why && (
                <p className="gd-why">
                  <RichText text={t.why} />
                </p>
              )}
              <div className="gd-faces">
                {t.faces.map((slug, j) => (faces[slug] ? <FaceTile key={`${slug}-${j}`} face={faces[slug]} /> : null))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  });
}

/** Echo sets: icon and name, the role, the 2- and 5-piece bonuses, who
 *  wears it, then the text and any extra rows. Each card at #set-<id>. */
/** A loadout as the game lays it out: five slots, the main one first and
 *  holding the main echo's icon, then the main echo, substats and target. */
function Build({ build, head }: { build: SetBuild; head: string }) {
  const layout = buildLayout(build);
  return (
    <div className="gd-build">
      <p className="gd-build-head">
        <b>{head}</b>
        <span className="gd-tag">{layout}</span>
      </p>
      <ol className="gd-slots" aria-label={`Echo slots, ${layout}`}>
        {build.slots.map((x, i) => (
          <li key={i} className={i === 0 ? "gd-slot is-main" : "gd-slot"}>
            <span className="gd-slot-top">
              <span className="gd-slot-cost">
                {x.cost}
                <span className="sr-only">-cost{i === 0 ? ", main slot" : ""}:</span>
              </span>
              {i === 0 && build.mainIcon && (
                // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                <img src={build.mainIcon} alt="" width={26} height={26} loading="lazy" decoding="async" />
              )}
            </span>
            <span className="gd-slot-stat">{x.stat}</span>
            {x.alt && <span className="gd-slot-alt">or {x.alt}</span>}
          </li>
        ))}
      </ol>
      <dl className="gd-set-rows gd-build-rows">
        <div>
          <dt>Main echo</dt>
          <dd>{build.main}</dd>
        </div>
        <div>
          <dt>Substats</dt>
          <dd>{build.subs}</dd>
        </div>
        {build.aim && (
          <div>
            <dt>Aim for</dt>
            <dd>{build.aim}</dd>
          </div>
        )}
      </dl>
      {build.note && (
        <p className="gd-build-note">
          <RichText text={build.note} />
        </p>
      )}
    </div>
  );
}

/** The set's member echoes, one row per cost, each echo its icon and name. */
function Members({ groups }: { groups: SetMembers[] }) {
  return (
    <>
      <p className="gd-set-for">Member echoes</p>
      <dl className="gd-set-rows gd-members">
        {groups.map((g) => (
          <div key={g.cost}>
            <dt>{g.cost}</dt>
            <dd>
              <ul className="gd-echoes" role="list">
                {g.echoes.map((e) => (
                  <li key={e.name}>
                    {e.icon && (
                      // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                      <img src={e.icon} alt="" width={32} height={32} loading="lazy" decoding="async" />
                    )}
                    <span>{e.name}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Sets({ sets, faces }: { sets: SetCard[]; faces: Record<string, Face> }) {
  return (
    <ul className="gd-sets" role="list">
      {sets.map((c) => {
        const rows = [{ label: "2-piece", text: c.twoPc }, { label: "5-piece", text: c.fivePc }];
        return (
          <li key={c.id} id={`set-${c.id}`} className="gd-set">
            <div className="gd-set-top">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
              <img src={c.icon} alt="" width={56} height={56} loading="lazy" decoding="async" />
              <div>
                <h3>{c.name}</h3>
                <p className="gd-set-role">{c.role}</p>
              </div>
            </div>
            <dl className="gd-set-rows">
              {rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>
                    <RichText text={r.text} />
                  </dd>
                </div>
              ))}
            </dl>
            <RosterFaces slugs={c.faces} faces={faces} />
            <p className="gd-set-text">
              <RichText text={c.text} />
            </p>
            {c.builds && c.builds.length > 1 && <p className="gd-set-for">Main stats</p>}
            {c.builds?.map((b, i) => (
              <Build key={b.label ?? i} build={b} head={c.builds!.length > 1 ? (b.label ?? `Build ${i + 1}`) : "Main stats"} />
            ))}
            {c.members && c.members.length > 0 && <Members groups={c.members} />}
            {c.details && c.details.length > 0 && (
              <dl className="gd-set-rows">
                {c.details.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>
                      <RichText text={r.text} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** A claim's image: official art plain, anything else under its cover. */
function ClaimFigure({ media }: { media: ClaimMedia }) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
    <img src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy" decoding="async" />
  );
  return (
    <figure className="gd-claim-media">
      {media.spoiler ? <SpoilerCover label={media.alt}>{img}</SpoilerCover> : img}
      {media.credit && <figcaption>{media.credit}</figcaption>}
    </figure>
  );
}

/** Leak claims: News' evidence chip and bars (and the version, when the
 *  claim names one), then the bold lead running into the text. */
function Claims({ claims }: { claims: GuideClaim[] }) {
  return (
    <ul className="gd-claims" role="list">
      {claims.map((c, i) => (
        <li key={i} className="gd-claim">
          <span className="gd-claim-meta">
            <EvidenceTag tag={c.tag} />
            {c.when && <span className="gd-tag">{c.when}</span>}
          </span>
          <p>
            <b>{c.lead}</b>
            {claimSep(c.text)}
            <RichText text={c.text} />
          </p>
          {c.media && <ClaimFigure media={c.media} />}
        </li>
      ))}
    </ul>
  );
}

function Rows({ rows }: { rows: GuideRow[] }) {
  return (
    <div className="gd-rows">
      {rows.map((r) => (
        <div key={r.lead} id={r.id} className="gd-row">
          <RowBody row={r} />
        </div>
      ))}
    </div>
  );
}

function Body({ s, faces }: { s: GuideSection; faces: Record<string, Face> }) {
  switch (s.kind) {
    case "rows":
      return <Rows rows={s.rows} />;
    case "list":
      return (
        <ol className="gd-list" role="list">
          {s.rows.map((r, i) => (
            <li key={r.lead} id={r.id}>
              <span className="gd-n" aria-hidden="true">
                {i + 1}
              </span>
              <span className="gd-row">
                <RowBody row={r} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "rewards":
      return <Rewards groups={s.groups} />;
    case "bars":
      return <Bars rows={s.rows} />;
    case "teams":
      return <Teams groups={s.groups} faces={faces} />;
    case "sets":
      return <Sets sets={s.sets} faces={faces} />;
    case "claims":
      return <Claims claims={s.claims} />;
    case "cards":
      return <CardStrip cards={s.cards} label={s.title} />;
    case "switch":
      return (
        <GuideSwitch
          sectionId={s.id}
          label={s.title}
          options={s.options.map(({ id, label, sub }) => ({ id, label, sub }))}
          panels={s.options.map((o) => (
            <Rows key={o.id} rows={o.rows} />
          ))}
        />
      );
  }
}

/** A guide's sections in page order: heading, intro, rows by kind, note. */
export default function GuideSections({ sections, faces }: { sections: GuideSection[]; faces: Record<string, Face> }) {
  return sections.map((s) => (
    <section key={s.id} className="gd-sec" aria-labelledby={s.id}>
      {s.aliases?.map((a) => (
        <span key={a} id={a} className="gd-alias" aria-hidden="true" />
      ))}
      <h2 id={s.id} tabIndex={-1}>
        {s.title}
      </h2>
      {s.intro && (
        <p className="gd-intro">
          <RichText text={s.intro} />
        </p>
      )}
      <Body s={s} faces={faces} />
      {s.note && (
        <p className="gd-note">
          <RichText text={s.note} />
        </p>
      )}
    </section>
  ));
}
