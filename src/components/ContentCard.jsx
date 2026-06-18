function CardIcon({ variant }) {
  if (variant === 'sunburst') {
    return (
      <span className="card-icon card-icon--sunburst" aria-hidden="true">
        <span className="card-icon__burst" />
        <span className="card-icon__core" />
      </span>
    );
  }

  return <span className="card-icon card-icon--circle" aria-hidden="true" />;
}

export default function ContentCard({ icon, title, body }) {
  return (
    <article className="content-card">
      <CardIcon variant={icon} />
      <div className="content-card__text">
        <h2 className="content-card__title">{title}</h2>
        <p className="content-card__body">{body}</p>
      </div>
    </article>
  );
}
