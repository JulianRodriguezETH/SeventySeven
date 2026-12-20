import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Get the app — SeventySeven",
  description: "Download the free SeventySeven app for Apple Silicon Macs. It installs and launches your tunnels.",
};

export default function GetTheApp() {
  return (
    <div className="wrap tunnel">
      <Link href="/" className="back">
        ← Home
      </Link>
      <div className="app-head">
        <div>
          <p className="eyebrow">Free · macOS 14 or later · Apple Silicon (M1 to M4)</p>
          <h1>The SeventySeven app</h1>
          <p className="lead">
            It opens the tunnels you buy, sets up everything a game needs and launches it with one click. You only need it
            once — every tunnel uses the same app.
          </p>
          <div className="hero-cta">
            <a href="/download/SeventySeven.dmg" className="btn btn-primary btn-lg" download>
              Download for Mac
            </a>
          </div>
          <p className="fine" style={{ marginTop: 12 }}>
            Version 1.0.0 · 0.4 MB
          </p>
        </div>
      </div>

      <div className="tunnel-cols">
        <section>
          <h2>Install</h2>
          <ol className="steps">
            <li>Open SeventySeven.dmg and drag SeventySeven into Applications.</li>
            <li>Open SeventySeven from Applications.</li>
            <li>
              The first time, macOS says it can&rsquo;t verify the app. Click <b>Done</b>, then open{" "}
              <b>System Settings → Privacy &amp; Security</b>, scroll down and click <b>Open Anyway</b> next to
              &ldquo;SeventySeven was blocked&rdquo;. Confirm with your password.
            </li>
            <li>After that it opens normally, every time.</li>
          </ol>
          <div className="notes inked">
            <p>
              Why the warning? SeventySeven is an independent project and the app is not yet signed with an Apple
              developer certificate. Nothing in it needs special permissions.
            </p>
          </div>
        </section>
        <section>
          <h2>Then</h2>
          <ol className="steps">
            <li>
              Buy a tunnel in the <Link href="/#catalog" style={{ textDecoration: "underline" }}>catalog</Link> and
              download its <b>.s77</b> file.
            </li>
            <li>Double-click the .s77 file. It appears in the app under My tunnels.</li>
            <li>
              Press <b>Install</b>. The app gets everything ready (it may ask to install Rosetta, Apple&rsquo;s
              translator, once) and you sign in to Steam one time.
            </li>
            <li>
              Press <b>Play</b>.
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
