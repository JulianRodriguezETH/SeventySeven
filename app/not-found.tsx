import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap section center">
      <h1>Este túnel no existe</h1>
      <p className="muted">Puede que todavía lo estemos construyendo.</p>
      <Link href="/" className="btn btn-primary">
        Volver al catálogo
      </Link>
    </div>
  );
}
