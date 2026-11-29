export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="border-b border-ink-line bg-ink-soft py-16">
      <div className="container-velmax">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-8 text-muted">{description}</p>
      </div>
    </section>
  );
}
