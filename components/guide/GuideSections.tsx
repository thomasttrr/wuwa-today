import type { CSSProperties } from "react";
import { ELEMENT_COLORS } from "@/lib/elements";
import type { Face } from "@/lib/faces";
import { groupSub, type GuideRow, type GuideSection, type RewardGroup, type SetCard, type TeamGroup } from "@/lib/guide";
import FaceTile from "./FaceTile";
import GuideSwitch from "./GuideSwitch";
import RichText from "./RichText";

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

function Teams({ groups, faces }: { groups: TeamGroup[]; faces: Record<string, Face> }) {
  return groups.map((g, gi) => (
    <div key={g.head ?? gi} className="gd-team-group">
      {g.head && <h3 className="gd-team-head">{g.head}</h3>}
      <ul className="gd-teams" role="list">
        {g.rows.map((t, i) => (
          <li key={i} className="gd-team">
            {(t.name || t.tag) && (
              <div className="gd-team-top">
                {t.name && <h4>{t.name}</h4>}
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
  ));
}

/** Echo sets: icon and name, the role, the 2- and 5-piece bonuses, who
 *  wears it, then the text and any extra rows. Each card at #set-<id>. */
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
            <p className="gd-set-for">For</p>
            <div className="gd-faces">
              {c.faces.map((slug) => (faces[slug] ? <FaceTile key={slug} face={faces[slug]} /> : null))}
            </div>
            <p className="gd-set-text">
              <RichText text={c.text} />
            </p>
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
    case "teams":
      return <Teams groups={s.groups} faces={faces} />;
    case "sets":
      return <Sets sets={s.sets} faces={faces} />;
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
