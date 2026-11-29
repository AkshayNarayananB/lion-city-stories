import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="display title-stroke text-7xl md:text-9xl text-pink">Wasted</p>
      <p className="mt-4 text-xl text-muted">404: this street doesn&apos;t exist. you took a wrong turn somewhere.</p>
      <Link href="/" className="btn inline-block mt-8 bg-gold text-night px-6 py-2.5 text-xl">
        Respawn at the map
      </Link>
    </div>
  );
}
