// Arte generado para cada túnel. No usamos logos ni arte oficial de los juegos.
export default function TunnelArt({ title, large = false }: { title: string; large?: boolean }) {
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
