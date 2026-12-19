// Arte generado para cada túnel. No usamos logos ni arte oficial de los juegos.
export default function TunnelArt({ title, hue, large = false }: { title: string; hue: number; large?: boolean }) {
  const initials = title
    .split(/[\s:]+/)
    .filter((w) => /^[A-Za-zÁÉÍÓÚÑ0-9]/.test(w) && w.length > 2)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div
      className={large ? "art art-lg" : "art"}
      style={{ "--h": hue } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="art-rings" />
      <span className="art-initials">{initials}</span>
    </div>
  );
}
