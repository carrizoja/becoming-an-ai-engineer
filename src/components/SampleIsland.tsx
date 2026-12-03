import { useState } from 'react';

export interface SampleIslandProps {
  initialCount?: number;
}

export function formatVerificationStatus(count: number): string {
  return count === 0
    ? 'Ready to verify interactive island hydration.'
    : `Interactive checks completed: ${count}`;
}

export default function SampleIsland({ initialCount = 0 }: SampleIslandProps) {
  const [count, setCount] = useState(initialCount);

  return (
    <div className="mt-6 rounded-lg border border-line bg-surface p-6">
      <h2 className="font-display text-xl font-semibold text-ink">
        Interactive Island Verification
      </h2>
      <p className="mt-2 text-muted" data-testid="island-status">
        {formatVerificationStatus(count)}
      </p>
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setCount((prev) => prev + 1)}
          className="inline-flex items-center justify-center rounded-md bg-accent px-4 py-2 font-medium text-accent-contrast transition-opacity hover:opacity-90"
        >
          Run interactive check
        </button>
      </div>
    </div>
  );
}
