export default function PageHead({ title, sub, crumbs }: { title: string; sub?: string; crumbs: [string, string?][] }) {
  return (
    <div className="pagehead"><div className="wrap">
      <nav className="crumbs" aria-label="מיקום באתר">
        <a href="/">ראשי</a>{crumbs.map(([l, h], i) => <span key={i}> / {h ? <a href={h}>{l}</a> : l}</span>)}
      </nav>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div></div>
  );
}
