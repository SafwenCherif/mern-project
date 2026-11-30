// Lists the workshops of one event. The parent page passes them in; the server already filtered them.
export default function WorkshopList({ workshops }) {
  if (workshops.length === 0) {
    return <p>No workshops yet.</p>;
  }

  return (
    <ul className="plain-list">
      {workshops.map((workshop) => (
        <li key={workshop._id} className="card workshop-item">
          <strong>{workshop.title}</strong> with {workshop.speaker}
          <div className="event-meta">{new Date(workshop.startTime).toLocaleString()}</div>
        </li>
      ))}
    </ul>
  );
}
