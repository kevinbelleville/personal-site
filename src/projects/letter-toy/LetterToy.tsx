import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../lib/usePageMeta';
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
  { label: 'LANTERNS', value: 'LANTERNS' },
  { label: 'ORCHARDS', value: 'ORCHARDS' },
  { label: 'STARLIGHT', value: 'STARLIGHT' },
  { label: 'LISTEN', value: 'LISTEN' },
  { label: 'TRIANGLE', value: 'TRIANGLE' },
  { label: 'PANGRAM', value: 'SPHINX OF BLACK QUARTZ JUDGE MY VOW' },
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

function tileName(char: string): string {
  return char === ' ' ? 'space' : char.toUpperCase();
}

export function LetterToy() {
  usePageMeta(
    'Letter Scrambler',
    'Rearrange the letters of any word or phrase to find anagrams, palindromes, and pangrams.',
  );

  const [sourceText, setSourceText] = useState('LANTERNS');
  const [tiles, setTiles] = useState<Tile[]>(() => textToTiles('LANTERNS'));
  const [uppercase, setUppercase] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [showAnagrams, setShowAnagrams] = useState(false);
  const [pinned, setPinned] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState('');

  const trayRef = useRef<HTMLDivElement>(null);
  const refocusTileId = useRef<string | null>(null);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;

  const currentText = useMemo(() => tiles.map((t) => t.char).join(''), [tiles]);

  const displayText = uppercase
    ? currentText.toUpperCase()
    : currentText.toLowerCase();

  const pangram = useMemo(() => analyzePangram(currentText), [currentText]);
  const anagrams = useMemo(() => findAnagrams(currentText), [currentText]);
  const otherAnagrams = useMemo(
    () => anagrams.filter((word) => word !== lettersOnly(currentText)),
    [anagrams, currentText],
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

  function handleSortAlpha() {
    setSelectedIndex(null);
    setTiles((prev) =>
      [...prev].sort((a, b) =>
        a.char.toLowerCase().localeCompare(b.char.toLowerCase()),
      ),
    );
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
          (tile) => tile.char.toLowerCase() === ch.toLowerCase(),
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

  /** First tile picked is held; picking a second one swaps the two. */
  function activateTile(tileId: string) {
    const index = tiles.findIndex((t) => t.id === tileId);
    if (index === -1) return;

    if (selectedIndex === null) {
      setSelectedIndex(index);
      setAnnouncement(
        `${tileName(tiles[index].char)} picked. Choose another tile to swap.`,
      );
      return;
    }

    setSelectedIndex(null);
    if (selectedIndex === index) {
      setAnnouncement(`${tileName(tiles[index].char)} released.`);
      return;
    }

    const next = [...tiles];
    [next[selectedIndex], next[index]] = [next[index], next[selectedIndex]];
    refocusTileId.current = tileId;
    setTiles(next);
    setAnnouncement(
      `Swapped ${tileName(tiles[selectedIndex].char)} and ${tileName(tiles[index].char)}.`,
    );
  }

  function handleTileKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const target = event.key === 'ArrowLeft' ? index - 1 : index + 1;
    if (target < 0 || target >= tiles.length) return;

    refocusTileId.current = tiles[index].id;
    setSelectedIndex(null);
    setTiles(reorder(tiles, index, target));
    setAnnouncement(
      `${tileName(tiles[index].char)} moved to position ${target + 1} of ${tiles.length}.`,
    );
  }

  // Reordering can move the focused tile in the DOM, which drops focus.
  useLayoutEffect(() => {
    if (!refocusTileId.current) return;
    trayRef.current
      ?.querySelector<HTMLElement>(`[data-tile-id="${refocusTileId.current}"]`)
      ?.focus();
    refocusTileId.current = null;
  }, [tiles]);

  function handleTilePointerDown(
    event: React.PointerEvent<HTMLButtonElement>,
    tile: Tile,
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
          event.clientY,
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
            (t) => t.id === drag.tileId,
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
          : null,
      );
    }

    function handlePointerUp(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointerId) return;

      // Short tap without drag triggers tap-to-swap for easy mobile/keyboardless play.
      if (!drag.active) {
        if (event.type === 'pointerup') activateTile(drag.tileId);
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
      <header className="page-header toy-header">
        <Link to="/projects" className="back-link">
          ← All Projects
        </Link>
        <h1 className="display-heading">Letter Scrambler</h1>
        <p id="tile-help" className="hero-copy">
          Drag the tiles, or tap two to swap them, to find anagrams,
          palindromes, and pangrams. On a keyboard, use the arrow keys to move a
          tile and Enter to pick one.
        </p>
      </header>

      <article className="letter-stage">
        <div className="seed-pills" role="group" aria-label="Preset word seeds">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={
                sourceText.toUpperCase() === preset.value.toUpperCase()
                  ? 'seed-pill is-active'
                  : 'seed-pill'
              }
              onClick={() => loadText(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="tile-well">
          <div
            ref={trayRef}
            className="tile-tray"
            role="group"
            aria-label="Letter tiles"
            aria-describedby="tile-help"
          >
            {tiles.length === 0 ? (
              <span className="section-meta">
                type a word below to spawn letter tiles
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
                    data-tile-index={index}
                    data-tile-id={tile.id}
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
                    onClick={(e) => {
                      // Pointer taps are handled on pointerup; detail is 0 for
                      // keyboard and screen reader activation.
                      if (e.detail === 0) activateTile(tile.id);
                    }}
                    onKeyDown={(e) => handleTileKeyDown(e, index)}
                    aria-pressed={isSelected}
                    aria-label={`${tileName(tile.char)}, position ${index + 1} of ${tiles.length}`}
                  >
                    <span>{label}</span>
                    {!isSpace && (
                      <span className="tile-index">{index + 1}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <p className="visually-hidden" role="status">
            {announcement}
          </p>

          <div className="tile-stats-bar">
            <div className="current-word-pill">
              current: <strong>{displayText || '—'}</strong>
            </div>
            <span className="section-meta">
              {tiles.length} tiles · {pangram.uniqueCount} unique letters
            </span>
            {currentIsWord && (
              <span className="pill pill-sage">✓ known word</span>
            )}
            {palindrome && (
              <span className="pill pill-accent">⇄ palindrome</span>
            )}
            {pangram.isPerfectPangram ? (
              <span className="pill pill-buttercream">
                ★ perfect 26-letter pangram
              </span>
            ) : pangram.isPangram ? (
              <span className="pill pill-buttercream">
                ★ full pangram (26/26)
              </span>
            ) : null}
          </div>
        </div>

        <footer className="scrambler-footer">
          <label className="seed-field">
            <span className="field-label">Your letters</span>
            <input
              className="input"
              type="text"
              maxLength={64}
              value={sourceText}
              onChange={(e) => loadText(e.target.value)}
              placeholder="Type a word (e.g. MEADOWS)"
              autoComplete="off"
              spellCheck={false}
            />
          </label>

          <div className="letter-controls">
            <button
              type="button"
              className="btn btn-peach"
              onClick={handleShuffle}
              disabled={tiles.length < 2}
            >
              Shuffle Tiles
            </button>
            <button
              type="button"
              className="btn btn-lavender"
              onClick={handleSortAlpha}
              disabled={tiles.length < 2}
            >
              Sort A–Z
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
              {uppercase ? 'Lowercase' : 'Uppercase'}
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
        </footer>

        <div className="inspector-grid">
          <div className="inspector-panel">
            <h3>
              <span>Pangram Tracker</span>
              <span className="pill pill-highlight">
                {pangram.uniqueCount} / 26
              </span>
            </h3>
            <p className="inspector-note">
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
                {otherAnagrams.length}{' '}
                {otherAnagrams.length === 1 ? 'match' : 'matches'}
              </span>
            </h3>

            {otherAnagrams.length === 0 ? (
              <p className="inspector-note">
                No single-word anagrams in the built-in word list for these
                exact letters—try words like <strong>LISTEN</strong>,{' '}
                <strong>HEART</strong>, or <strong>TRIANGLE</strong>!
              </p>
            ) : (
              <div>
                <div className="hint-toggle">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setShowAnagrams((s) => !s)}
                  >
                    {showAnagrams
                      ? 'Hide hints'
                      : `Reveal ${otherAnagrams.length} hint${otherAnagrams.length === 1 ? '' : 's'}`}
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
          <div className="inspector-panel">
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
      </article>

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
