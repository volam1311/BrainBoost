import { useEffect, useState } from 'react';

export const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Shows the time since `startedAt`. Freezes when `stoppedAt` is set. */
export default function Timer({ startedAt, stoppedAt }: { startedAt: number; stoppedAt: number | null }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (stoppedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stoppedAt]);
  const secs = Math.max(0, Math.floor(((stoppedAt ?? now) - startedAt) / 1000));
  return <span className="timer" aria-label="Time spent">⏱ {formatDuration(secs)}</span>;
}
