/** Renders text so hyphenated words ("back-end") never break at the hyphen. */
export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i}>
          {i > 0 && ' '}
          {word.includes('-') ? <span className="nowrap">{word}</span> : word}
        </span>
      ))}
    </>
  )
}
