import { useState } from 'react';

const dayLabel = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

/** Round the axis max up to a friendly number. */
const niceMax = (value) => {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / magnitude) * magnitude;
};

/**
 * Messages received per day — a single-series bar chart.
 * Single hue (accent), thin bars with 4px rounded data-ends on a zero baseline,
 * 2px gaps, recessive grid, hover tooltip, and an equivalent table for screen readers.
 */
export default function MessagesChart({ data }) {
  const [hovered, setHovered] = useState(null);
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const max = niceMax(Math.max(...data.map((d) => d.count)));
  const ticks = [max, max / 2, 0];

  return (
    <figure>
      <figcaption className="sr-only">
        Contact messages received per day over the last {data.length} days (UTC). Total: {total}.
      </figcaption>

      <div className="flex gap-3" aria-hidden="true">
        {/* Y axis */}
        <div className="flex h-40 flex-col justify-between py-0 text-right text-[11px] text-subtle tabular-nums">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {t}
            </span>
          ))}
        </div>

        <div className="relative flex-1">
          {/* Recessive gridlines */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40">
            {ticks.map((t, i) => (
              <div
                key={t}
                className="absolute inset-x-0 border-t border-line"
                style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}
              />
            ))}
          </div>

          {/* Bars */}
          <div
            className="relative flex h-40 items-end gap-0.5"
            onPointerLeave={() => setHovered(null)}
          >
            {data.map((d, i) => (
              <div
                key={d.date}
                className="group relative flex h-full flex-1 items-end"
                onPointerEnter={() => setHovered(i)}
              >
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${
                    hovered === i ? 'bg-accent-bright' : 'bg-accent'
                  }`}
                  style={{ height: d.count ? `${(d.count / max) * 100}%` : '0%' }}
                />
                {hovered === i && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-lg border border-line-strong bg-surface-overlay px-2.5 py-1.5 text-xs whitespace-nowrap text-body shadow-card">
                    <span className="text-muted">{dayLabel(d.date)}</span>
                    <span className="ml-2 font-semibold text-heading tabular-nums">{d.count}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* X axis: first / middle / last */}
          <div className="mt-2 flex justify-between text-[11px] text-subtle">
            <span>{dayLabel(data[0].date)}</span>
            <span>{dayLabel(data[Math.floor(data.length / 2)].date)}</span>
            <span>{dayLabel(data.at(-1).date)}</span>
          </div>

          {total === 0 && (
            <p className="absolute inset-x-0 top-14 text-center text-sm text-muted">
              No messages in this period
            </p>
          )}
        </div>
      </div>

      {/* Table view for assistive technology */}
      <table className="sr-only">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Messages</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{dayLabel(d.date)}</td>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
