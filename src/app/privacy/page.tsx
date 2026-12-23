import PageVideo from "@/components/PageVideo";
export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-36">
      <PageVideo name="about" />
      <h1 className="gold-text text-center font-display text-6xl">Privacy</h1>
      <div className="mt-10 space-y-4 text-cream/85">
        <p>Reading stories needs no account. Posting needs Gmail login, handled by Google — we never see your password.</p>
        <p>Only your name and photo are shown publicly. Your email is never shown.</p>
        <p>You can edit or delete your own posts at any time.</p>
      </div>
    </main>
  );
}
