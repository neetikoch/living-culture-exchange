export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="gold-text font-display text-7xl">404</h1>
      <p className="mt-4 text-cream/75">This path does not exist in the village.</p>
      <a href="/" className="btn-outline mt-8">Back Home</a>
    </main>
  );
}
