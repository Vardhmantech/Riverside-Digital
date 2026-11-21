/**
 * Two-tone headings: the key words render in the amber serif italic.
 *
 * Which words: a `*marked phrase*` in the text (set it in the CMS) wins;
 * else `phrase` if it occurs; else a short closing sentence (≤3 words);
 * else the last two words (the last one for a two-word heading).
 */
export function Accent({ text, phrase }: { text?: string | null; phrase?: string }) {
  if (!text) return null;

  const marked = /\*([^*]+)\*/.exec(text);
  if (marked) return <Split text={text.replace(/\*/g, "")} at={marked.index} len={marked[1].length} />;

  if (phrase) {
    const at = text.toLowerCase().indexOf(phrase.toLowerCase());
    if (at >= 0) return <Split text={text} at={at} len={phrase.length} />;
  }

  const trimmed = text.trimEnd();
  const lastStop = trimmed.slice(0, -1).search(/[.!?]\s+(?=[^.!?]*$)/);
  if (lastStop > 0) {
    const tail = trimmed.slice(lastStop + 1).trimStart();
    if (tail.split(/\s+/).length <= 3) return <Split text={trimmed} at={trimmed.length - tail.length} len={tail.length} />;
  }
  const words = trimmed.split(/\s+/);
  if (words.length < 2) return <>{text}</>;
  const tail = words.slice(words.length === 2 ? -1 : -2).join(" ");
  return <Split text={trimmed} at={trimmed.length - tail.length} len={tail.length} />;
}

function Split({ text, at, len }: { text: string; at: number; len: number }) {
  return (
    <>
      {text.slice(0, at)}
      <em className="zf-accent">{text.slice(at, at + len)}</em>
      {text.slice(at + len)}
    </>
  );
}
