import "../styles/row-taps.css";

interface RowTapsProps {
  /** Where the first row starts. */
  top: number;
  row: number;
  shown: number;
  onRow: (row: number) => void;
}

/** What takes the clicks and taps on the rows of a list, as wide as its box. */
export const RowTaps = ({ top, row, shown, onRow }: RowTapsProps) =>
  Array.from({ length: shown }, (_, at) => (
    <div
      key={at}
      className="row-tap"
      style={{ top: top + row * at, height: row }}
      onClick={() => onRow(at)}
    />
  ));
