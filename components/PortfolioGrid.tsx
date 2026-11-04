"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

export type Pf = {
  id: string;
  client: string;
  slug: string;
  sector: string;
  serviceTags: string[];
  headlineMetric: string;
  metricLabel: string;
};

export function PortfolioGrid({ items, sectors }: { items: Pf[]; sectors: string[] }) {
  const [sector, setSector] = useState("All");
  const [service, setService] = useState("All");
  const services = useMemo(() => {
    const s = new Set<string>();
    items.forEach((p) => (p.serviceTags || []).forEach((t) => s.add(t)));
    return ["All", ...Array.from(s)];
  }, [items]);

  const filtered = items.filter((p) => {
    if (sector !== "All" && p.sector !== sector) return false;
    if (service !== "All" && !(p.serviceTags || []).includes(service)) return false;
    return true;
  });

  return (
    <div>
      <div className="filters" role="group" aria-label="Filter by sector">
        {["All", ...sectors].map((s) => (
          <button key={s} className="chip" aria-pressed={sector === s} onClick={() => setSector(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="filters" role="group" aria-label="Filter by service">
        {services.map((s) => (
          <button key={s} className="chip" aria-pressed={service === s} onClick={() => setService(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="grid g3">
        {filtered.map((p) => (
          <Link key={p.id} href={`/portfolio/${p.slug}`} className="card">
            <p style={{ fontSize: 14, fontWeight: 600, margin: "0 0 6px" }}>{p.client}</p>
            <p className="metric">{p.headlineMetric}</p>
            <p className="stat-label">{p.metricLabel}</p>
            <p style={{ marginTop: 10 }}>
              <span className="tag">{p.sector}</span>
              {(p.serviceTags || []).map((t) => (
                <span className="tag" key={t}>{t}</span>
              ))}
            </p>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && <p className="mt">No case studies match those filters yet. Try a wider current.</p>}
    </div>
  );
}
