export function Section({ icon, title, children }) {
  return (
    <section>
      <h2 className="font-serif text-2xl text-pashm font-light mb-4 flex items-center gap-2">
        {icon && <span className="text-xl">{icon}</span>}
        {title}
      </h2>
      <div className="space-y-3 text-pashm-muted">{children}</div>
    </section>
  );
}

export function BulletList({ items }) {
  return (
    <ul className="space-y-2 mt-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="mt-2 w-1 h-1 rounded-full bg-pashm-muted shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
