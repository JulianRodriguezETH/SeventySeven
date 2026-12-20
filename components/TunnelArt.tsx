// Art for each tunnel: the game banner (Steam's public CDN) with its logo on top.
// If the tunnel has no art yet, its initials are shown over lines.
type Props = { title: string; large?: boolean; image?: string; logo?: string };

export default function TunnelArt({ title, large = false, image, logo }: Props) {
  if (image) {
    return (
      <div className={large ? "art art-photo art-lg" : "art art-photo"}>
        <img className="art-bg" src={image} alt="" />
        {logo && <img className="art-logo" src={logo} alt={title} />}
      </div>
    );
  }
  const initials = title
    .split(/[\s:]+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w) && w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div className={large ? "art art-lg" : "art"} aria-hidden="true">
      <span className="art-initials">{initials}</span>
    </div>
  );
}
