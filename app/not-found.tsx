import Link from "next/link";
import { PageShell } from "@/components/zf/PageShell";

export default function NotFound() {
  return (
    <PageShell phase="night" mascotX={72} mascotScale={0.78}>
      <div className="wrap">
        <section className="block center" aria-labelledby="nf-h">
          <p className="kicker">404</p>
          <h1 className="section-title" id="nf-h" style={{ textAlign: "center" }}>This current leads nowhere.</h1>
          <p className="lead" style={{ textAlign: "center", margin: "0 auto 24px" }}>
            The page moved or never existed. Head back to calmer water.
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <Link href="/" className="btn primary">Go home</Link>
            <Link href="/contact" className="btn ghost">Talk to us</Link>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
