/** A line between two parts of the page: a light one between two dark ones. */
export function Rule({ look }: { look: string }) {
  return (
    <div className={`player-rule ${look}`}>
      <div className="rule-dark first" />
      <div className="rule-light" />
      <div className="rule-dark last" />
    </div>
  );
}
