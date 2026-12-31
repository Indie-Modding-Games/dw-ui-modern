import "./setting-row.css";

export function SectionTitle({ text }: { text: string }) {
  return (
    <div className="astra-section">
      <span>{text}</span>
      <div className="astra-section-line" />
    </div>
  );
}
