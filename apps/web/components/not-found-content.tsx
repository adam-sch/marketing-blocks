import Link from 'next/link';

/** The body of the 404 page. */
export function NotFoundContent() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 text-center lg:px-8">
      <p className="font-heading font-semibold text-accent">404</p>
      <h1 className="mt-2 font-display font-semibold text-4xl text-heading">Page not found</h1>
      <p className="mt-4 text-lg text-muted">The page you asked for doesn’t exist or has moved.</p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-accent px-6 py-2.5 font-heading font-semibold text-white hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
      >
        Go to the home page
      </Link>
    </section>
  );
}
