import PageVideo from "@/components/PageVideo";
export default function WritePage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
      <PageVideo name="write" />
      <h1 className="gold-text text-center font-display text-5xl">Write Your Story</h1>
      <form className="liquid-glass mt-10 grid gap-4 p-6">
        <input placeholder="Story title" className="liquid-glass px-4 py-3 outline-none placeholder:text-cream/50" />
        <div className="grid gap-4 md:grid-cols-2">
          <input placeholder="Village" className="liquid-glass px-4 py-3 outline-none placeholder:text-cream/50" />
          <input placeholder="District" className="liquid-glass px-4 py-3 outline-none placeholder:text-cream/50" />
        </div>
        <select className="liquid-glass bg-black/60 px-4 py-3 outline-none">
          <option>Festival</option><option>Food</option><option>Dress</option><option>Tradition</option>
        </select>
        <textarea rows={6} placeholder="Tell your village story..." className="liquid-glass px-4 py-3 outline-none placeholder:text-cream/50" />
        <label className="liquid-glass px-4 py-6 text-center text-sm text-cream/75">
          Add a photo
          <input type="file" accept="image/*" className="mt-3 block w-full text-xs" />
        </label>
        <button type="button" className="btn-outline">Publish Story</button>
      </form>
    </main>
  );
}
