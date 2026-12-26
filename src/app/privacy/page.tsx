import PageVideo from "@/components/PageVideo";

import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy", description: "How Living Culture Exchange handles your account and stories.", alternates: { canonical: "/privacy" } };
export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-36">
      <PageVideo name="about" />
      <h1 className="gold-text text-center font-display text-6xl">Privacy</h1>
      <div className="liquid-glass mt-10 space-y-4 bg-black/45 p-6 text-cream [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]">
        <p>Reading stories needs no account. Posting needs Gmail login, handled by Google — we never see your password.</p>
        <p>Only your name and photo are shown publicly. Your email is never shown.</p>
        <p>You can edit or delete your own posts at any time.</p>
      </div>
    </main>
  );
}
