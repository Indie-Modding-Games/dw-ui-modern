import "../styles/value-rows.css";

export function SectionTitle({ text }: { text: string }) {
  return (
    <div className="value-section">
      <span>{text}</span>
      <div className="value-section-line" />
    </div>
  );
}
