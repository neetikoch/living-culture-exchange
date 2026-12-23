import PageVideo from "@/components/PageVideo";
export default function RulesPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-36">
      <PageVideo name="about" />
      <h1 className="gold-text text-center font-display text-6xl">Rules</h1>
      <ul className="mt-10 list-disc space-y-3 pl-6 text-cream/85">
        <li>Share only your own stories and photos.</li>
        <li>Be kind. No hate, no abuse, no spam.</li>
        <li>Do not post anyone's private information.</li>
        <li>Posts that break these rules may be hidden, and accounts may be blocked.</li>
      </ul>
    </main>
  );
}
