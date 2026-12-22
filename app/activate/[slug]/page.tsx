import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTunnel } from "@/data/tunnels";
import ActivateLicense from "@/components/ActivateLicense";

// The SeventySeven app opens this page while installing a tunnel with a license (Terraria → XPhistory):
//   /activate/<slug>?steam=<SteamID64>
// The browser already has the buyer's wallet session. When it is done, it hands the license back
// to the app through seventyseven://license?slug=<slug>&key=<key>.

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Activate — SeventySeven", robots: { index: false } };

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ steam?: string }>;
};

export default async function ActivatePage({ params, searchParams }: Props) {
  const t = getTunnel((await params).slug);
  if (!t?.license) notFound();
  const { steam } = await searchParams;

  return (
    <div className="wrap tunnel">
      <h1>{t.title}</h1>
      <ActivateLicense slug={t.slug} title={t.title} steam={steam ?? ""} />
    </div>
  );
}
