export const percentOf = (value: number, min: number, max: number): number =>
  max > min ? Math.round(Math.max(0, Math.min(1, (value - min) / (max - min))) * 100) : 0;

/** A bar filled in percent; `high` is a second fill over the first. */
export function Bar({ fill, high = 0, look = "" }: { fill: number; high?: number; look?: string }) {
  return (
    <div className={`bar ${look}`}>
      <div className={`fill w-${fill}`} />
      {high > 0 && <div className={`fill high w-${high}`} />}
    </div>
  );
}
