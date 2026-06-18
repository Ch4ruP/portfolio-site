const FIRST = 'CHARU';
const LAST = 'PATEL';

function LetterBlock({ letter }) {
  return (
    <span className="letter-block" aria-hidden="true">
      {letter === ' ' ? '\u00A0' : letter}
    </span>
  );
}

function NameWord({ word }) {
  return (
    <span className="name-word">
      {word.split('').map((letter, i) => (
        <LetterBlock key={`${word}-${i}`} letter={letter} />
      ))}
    </span>
  );
}

export default function Header() {
  return (
    <header className="site-header">
      <div className="header-rule header-rule--top" aria-hidden="true" />
      <h1 className="site-title">
        <NameWord word={FIRST} />
        <span className="name-spacer" aria-hidden="true" />
        <NameWord word={LAST} />
      </h1>
      <div className="header-rule header-rule--bottom" aria-hidden="true" />
    </header>
  );
}
