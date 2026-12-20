import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap section center">
      <h1>This tunnel does not exist</h1>
      <p className="muted">We may still be building it.</p>
      <Link href="/" className="btn btn-primary">
        Back to catalog
      </Link>
    </div>
  );
}
