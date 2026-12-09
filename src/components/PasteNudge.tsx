export default function PasteNudge({ show, onClose }: { show: boolean; onClose: () => void }) {
  if (!show) return null;
  return (
    <div className="nudge" role="status">
      <span aria-hidden>✋</span>
      <p>
        <b>That was a big paste.</b> Did you write it yourself? You learn far more by typing and thinking it through.
        Nobody is checking, so be honest with yourself.
      </p>
      <button className="btn small" onClick={onClose}>Got it</button>
    </div>
  );
}

/** True if pasted text looks like an outsourced answer rather than a small snippet. */
export const isBigPaste = (text: string) => text.length > 120 || text.split('\n').length > 4;
