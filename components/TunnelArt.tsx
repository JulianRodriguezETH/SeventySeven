// Arte de cada túnel: el banner del juego (CDN público de Steam) con su logo encima.
// Si el túnel todavía no tiene arte, se muestran sus iniciales sobre líneas.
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
