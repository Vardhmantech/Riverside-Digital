import type { Metadata } from "next";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Terms" };

export default function Terms() {
  return (
    <PageShell phase="blue-hour" mascotX={74} mascotScale={0.78} className="zf-page--reading">
      <div className="wrap">
        <section className="block reading" aria-labelledby="t-h">
          <p className="kicker">Legal</p>
          <h1 className="section-title" id="t-h">Terms</h1>
          <p>Plain terms for a calm engagement.</p>
          <ul>
            <li>Content on this site is owned by Riverside Digital FZE LLC unless noted.</li>
            <li>The free AI audit is an automated first look, not professional advice.</li>
            <li>Project work is monthly with no long lock-in unless a proposal says otherwise.</li>
            <li>Contact hello@riverside.digital with questions about these terms.</li>
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
