import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ALPHABET,
  analyzePangram,
  findAnagrams,
  isKnownWord,
  isPalindrome,
  lettersOnly,
} from './wordList';

interface Tile {
  id: string;
  char: string;
}

interface DragState {
  tileId: string;
  char: string;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
  overIndex: number | null;
}

const PRESETS = [
  { label: 'LISTEN', value: 'LISTEN' },
  { label: 'TRIANGLE', value: 'TRIANGLE' },
  { label: 'HEART', value: 'HEART' },
  { label: 'DRAWER', value: 'DRAWER' },
  { label: 'PANGRAM', value: 'SPHINX OF BLACK QUARTZ JUDGE MY VOW' },
  { label: 'PERFECT 26', value: 'MR JOCK TV QUIZ PHD BAGS FEW LYNX' },
];

let tileCounter = 0;

function textToTiles(text: string): Tile[] {
  return Array.from(text).map((char) => {
    tileCounter += 1;
    return { id: `tile-${tileCounter}`, char };
  });
}

function reorder<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return items;
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function LetterToy() {
  const [sourceText, setSourceText] = useState('LISTEN');
  const [tiles, setTiles] = useState<Tile[]>(() => textToTiles('LISTEN'));
  const [uppercase, setUppercase] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [showAnagrams, setShowAnagrams] = useState(false);
  const [pinned, setPinned] = useState<string[]>([]);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;

  const currentText = useMemo(
    () => tiles.map((t) => t.char).join(''),
    [tiles]
  );

  const displayText = uppercase
    ? currentText.toUpperCase()
    : currentText.toLowerCase();

  const pangram = useMemo(() => analyzePangram(currentText), [currentText]);
  const anagrams = useMemo(() => findAnagrams(currentText), [currentText]);
  const otherAnagrams = useMemo(
    () =>
      anagrams.filter(
        (word) => word !== lettersOnly(currentText)
      ),
    [anagrams, currentText]
  );
  const currentIsWord = useMemo(() => isKnownWord(currentText), [currentText]);
  const palindrome = useMemo(() => isPalindrome(currentText), [currentText]);

  function loadText(nextText: string) {
    const trimmed = nextText.slice(0, 64);
    setSourceText(trimmed);
    setTiles(textToTiles(trimmed));
    setSelectedIndex(null);
    setDrag(null);
  }

  function handleShuffle() {
    setSelectedIndex(null);
    setTiles((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  }

  function handleReverse() {
    setSelectedIndex(null);
    setTiles((prev) => [...prev].reverse());
  }

  function handleReset() {
    setSelectedIndex(null);
    setTiles(textToTiles(sourceText));
  }

  function applyArrangement(targetWord: string) {
    const normalized = uppercase
      ? targetWord.toUpperCase()
      : targetWord.toLowerCase();
    setTiles((prev) => {
      const pool = [...prev];
      const arranged: Tile[] = [];
      for (const ch of normalized) {
        const idx = pool.findIndex(
          (tile) => tile.char.toLowerCase() === ch.toLowerCase()
        );
        if (idx !== -1) {
          arranged.push(pool.splice(idx, 1)[0]);
        }
      }
      return [...arranged, ...pool];
    });
    setSelectedIndex(null);
  }

  function handlePin() {
    const label = displayText.trim();
    if (!label) return;
    setPinned((prev) => (prev.includes(label) ? prev : [label, ...prev]));
  }

  function handleTilePointerDown(
    event: React.PointerEvent<HTMLButtonElement>,
    tile: Tile
  ) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    setDrag({
      tileId: tile.id,
      char: tile.char,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      active: false,
      overIndex: null,
    });
  }

  useEffect(() => {
    if (!drag) return;

    function handlePointerMove(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const isActive = drag.active || Math.hypot(dx, dy) > 6;

      let overIndex: number | null = null;
      if (isActive) {
        const elements = document.elementsFromPoint(
          event.clientX,
          event.clientY
        );
        for (const el of elements) {
          const tileEl = (el as HTMLElement).closest?.('[data-tile-index]');
          if (tileEl) {
            const raw = tileEl.getAttribute('data-tile-index');
            if (raw !== null) {
              overIndex = Number(raw);
              break;
            }
          }
        }

        if (overIndex !== null) {
          const currentIndex = tilesRef.current.findIndex(
            (t) => t.id === drag.tileId
          );
          if (currentIndex !== -1 && currentIndex !== overIndex) {
            setTiles((prev) => reorder(prev, currentIndex, overIndex!));
          }
        }
      }

      setDrag((prev) =>
        prev
          ? {
              ...prev,
              x: event.clientX,
              y: event.clientY,
              active: isActive,
              overIndex,
            }
          : null
      );
    }

    function handlePointerUp(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointerId) return;

      // Short tap without drag triggers tap-to-swap for easy mobile/keyboardless play.
      if (!drag.active) {
        const clickedIdx = tilesRef.current.findIndex(
          (t) => t.id === drag.tileId
        );
        if (clickedIdx !== -1) {
          setSelectedIndex((prevSelected) => {
            if (prevSelected === null) return clickedIdx;
            if (prevSelected === clickedIdx) return null;
            setTiles((prevTiles) => {
              const copy = [...prevTiles];
              [copy[prevSelected], copy[clickedIdx]] = [
                copy[clickedIdx],
                copy[prevSelected],
              ];
              return copy;
            });
            return null;
          });
        }
      } else {
        setSelectedIndex(null);
      }

      setDrag(null);
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [drag]);

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/projects" className="btn btn-sm">
          ← All Projects
        </Link>
      </div>

      <p className="eyebrow">demo web toy · client-side</p>
      <h1 style={{ fontSize: 'clamp(1.9rem, 4.5vw, 2.7rem)', marginBottom: '0.5rem' }}>
        Letter Scrambler
      </h1>
      <p style={{ color: 'var(--muted)', marginTop: 0, marginBottom: '1.5rem', maxWidth: '62ch' }}>
        Type any word or phrase, then drag the serif tiles around (or tap two
        tiles to swap) to uncover anagrams, palindromes, and pangrams.
      </p>

      <section className="letter-stage">
        <label htmlFor="word-input" className="field-label">
          word or phrase (up to 64 characters)
        </label>
        <input
          id="word-input"
          className="input"
          type="text"
          value={sourceText}
          onChange={(e) => loadText(e.target.value)}
          placeholder="Type a word like LISTEN or a pangram..."
          autoComplete="off"
          spellCheck={false}
        />

        <div className="preset-row">
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              color: 'var(--muted)',
            }}
          >
            try:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="btn btn-sm"
              onClick={() => loadText(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div
          className="tile-tray"
          aria-label="Draggable letter tiles"
          role="list"
        >
          {tiles.length === 0 ? (
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.88rem',
                color: 'var(--muted)',
              }}
            >
              type something above to spawn letter tiles
            </span>
          ) : (
            tiles.map((tile, index) => {
              const isSpace = tile.char === ' ';
              const isDragging = drag?.active && drag.tileId === tile.id;
              const isSelected = selectedIndex === index;
              const isDropTarget =
                drag?.active &&
                drag.overIndex === index &&
                drag.tileId !== tile.id;

              const label = isSpace
                ? '␣'
                : uppercase
                  ? tile.char.toUpperCase()
                  : tile.char.toLowerCase();

              return (
                <button
                  key={tile.id}
                  type="button"
                  role="listitem"
                  data-tile-index={index}
                  className={[
                    'letter-tile',
                    isSpace ? 'is-space' : '',
                    isSelected ? 'is-selected' : '',
                    isDragging ? 'is-dragging' : '',
                    isDropTarget ? 'is-drop-target' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onPointerDown={(e) => handleTilePointerDown(e, tile)}
                  aria-label={isSpace ? 'space tile' : `letter ${label}`}
                >
                  <span>{label}</span>
                  {!isSpace && <span className="tile-index">{index + 1}</span>}
                </button>
              );
            })
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {currentIsWord && (
              <span className="pill pill-success">✓ known word</span>
            )}
            {palindrome && (
              <span className="pill pill-accent">⇄ palindrome</span>
            )}
            {pangram.isPerfectPangram ? (
              <span className="pill pill-highlight">★ perfect 26-letter pangram!</span>
            ) : pangram.isPangram ? (
              <span className="pill pill-highlight">★ full pangram (26/26)!</span>
            ) : null}
            {!currentIsWord && !palindrome && !pangram.isPangram && (
              <span className="pill">
                tip: drag tiles or tap two to swap
              </span>
            )}
          </div>

          <div className="letter-controls" style={{ marginTop: 0 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleShuffle}
              disabled={tiles.length < 2}
            >
              Shuffle
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleReverse}
              disabled={tiles.length < 2}
            >
              Reverse
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleReset}
              disabled={tiles.length === 0}
            >
              Reset
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setUppercase((u) => !u)}
            >
              {uppercase ? 'aa' : 'AA'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-highlight"
              onClick={handlePin}
              disabled={!displayText.trim()}
            >
              + Pin
            </button>
          </div>
        </div>

        <div className="inspector-grid">
          <div className="inspector-panel">
            <h3>
              <span>Pangram Tracker</span>
              <span className="pill pill-highlight">
                {pangram.uniqueCount} / 26
              </span>
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.84rem',
                color: 'var(--muted)',
              }}
            >
              {pangram.isPerfectPangram
                ? 'Every letter A–Z used exactly once!'
                : pangram.isPangram
                  ? `All 26 letters covered in ${pangram.totalLetters} letters.`
                  : `Missing ${pangram.missingLetters.length} letter${
                      pangram.missingLetters.length === 1 ? '' : 's'
                    } for a pangram.`}
            </p>
            <div className="alphabet-strip" aria-label="Alphabet coverage">
              {ALPHABET.map((letter) => (
                <span
                  key={letter}
                  className={
                    pangram.usedLetters.has(letter)
                      ? 'alpha-cell is-used'
                      : 'alpha-cell'
                  }
                >
                  {letter}
                </span>
              ))}
            </div>
          </div>

          <div className="inspector-panel">
            <h3>
              <span>Anagrams</span>
              <span className="pill">
                {otherAnagrams.length} {otherAnagrams.length === 1 ? 'match' : 'matches'}
              </span>
            </h3>

            {otherAnagrams.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)' }}>
                No single-word anagrams in the built-in word list for these
                exact letters—try words like <strong>LISTEN</strong>,{' '}
                <strong>HEART</strong>, or <strong>TRIANGLE</strong>!
              </p>
            ) : (
              <div>
                <div style={{ marginBottom: '0.65rem' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setShowAnagrams((s) => !s)}
                  >
                    {showAnagrams ? 'Hide hints' : `Reveal ${otherAnagrams.length} hint${otherAnagrams.length === 1 ? '' : 's'}`}
                  </button>
                </div>

                {showAnagrams && (
                  <div className="chip-list">
                    {otherAnagrams.map((word) => (
                      <button
                        key={word}
                        type="button"
                        className="word-chip"
                        onClick={() => applyArrangement(word)}
                        title="Click to arrange tiles into this word"
                      >
                        {uppercase ? word.toUpperCase() : word}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {pinned.length > 0 && (
          <div className="inspector-panel" style={{ marginTop: '1rem' }}>
            <h3>
              <span>Pinned Arrangements</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPinned([])}
              >
                Clear
              </button>
            </h3>
            <div className="chip-list">
              {pinned.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="word-chip"
                  onClick={() => loadText(item)}
                  title="Load this pinned arrangement"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {drag?.active && (
        <div
          className="letter-tile letter-tile-ghost"
          style={{ left: drag.x, top: drag.y }}
          aria-hidden="true"
        >
          {drag.char === ' '
            ? '␣'
            : uppercase
              ? drag.char.toUpperCase()
              : drag.char.toLowerCase()}
        </div>
      )}
    </div>
  );
}
