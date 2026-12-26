export default function PageVideo({ name }: { name: string }) {
  return (
    <>
      <video className="fixed inset-0 -z-10 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" poster={`/posters/${name}.jpg`}>
        <source src={`/videos/${name}-mobile.mp4`} media="(max-width: 768px)" />
        <source src={`/videos/${name}.mp4`} />
      </video>
      <div className="fixed inset-0 -z-10 bg-black/55" />
    </>
  );
}
