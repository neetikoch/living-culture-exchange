import PageVideo from "@/components/PageVideo";
export default function WritePage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
      <PageVideo name="write" />
      <h1 className="gold-text text-center font-display text-5xl">Write Your Story</h1>
      <form className="mt-10 grid gap-4 border border-lantern/25 bg-black/50 p-6 backdrop-blur">
        <input placeholder="Story title" className="border border-lantern/30 bg-black/40 px-4 py-3 outline-none focus:border-glow" />
        <div className="grid gap-4 md:grid-cols-2">
          <input placeholder="Village" className="border border-lantern/30 bg-black/40 px-4 py-3 outline-none focus:border-glow" />
          <input placeholder="District" className="border border-lantern/30 bg-black/40 px-4 py-3 outline-none focus:border-glow" />
        </div>
        <select className="border border-lantern/30 bg-black/70 px-4 py-3 outline-none focus:border-glow">
          <option>Festival</option><option>Food</option><option>Dress</option><option>Tradition</option>
        </select>
        <textarea rows={6} placeholder="Tell your village story..." className="border border-lantern/30 bg-black/40 px-4 py-3 outline-none focus:border-glow" />
        <label className="border border-dashed border-lantern/40 px-4 py-6 text-center text-sm text-cream/75">
          Add a photo
          <input type="file" accept="image/*" className="mt-3 block w-full text-xs" />
        </label>
        <button type="button" className="btn-outline">Publish Story</button>
      </form>
    </main>
  );
}
