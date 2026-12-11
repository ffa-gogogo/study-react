import { useRef, useState } from "react";
import memory1 from "../images/memory-1.jpg";
import memory2 from "../images/memory-2.jpg";
import memory3 from "../images/memory-3.jpg";
import memory4 from "../images/memory-4.jpg";
import puzzleImg from "../images/puzzle.jpg";
import spotImg from "../images/memory-3.jpg";
import {
  SPOT_TARGETS,
  WORD_CLUES,
  WORD_HINTS,
  WORD_LOCK_ANSWER,
} from "./config";
import { playClick, playSuccess, playWrong } from "./sound";

interface LevelProps {
  onComplete: () => void;
}

function LevelCard({
  eyebrow,
  title,
  extra,
  children,
}: {
  eyebrow: string;
  title: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="es-level-card">
      <div className="es-level-card-head">
        <div>
          <p className="es-eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        {extra}
      </div>
      {children}
    </section>
  );
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

interface MemoryCard {
  id: string;
  pair: number;
  image: string;
}

const MEMORY_IMAGES = [memory1, memory2, memory3, memory4];

function buildDeck(): MemoryCard[] {
  const deck = MEMORY_IMAGES.flatMap((image, pair) => [
    { id: `${pair}-a`, pair, image },
    { id: `${pair}-b`, pair, image },
  ]);
  return shuffle(deck);
}

export function PhotoWallLevel({ onComplete }: LevelProps) {
  const [deck, setDeck] = useState<MemoryCard[]>(buildDeck);
  const [flipped, setFlipped] = useState<MemoryCard[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const doneRef = useRef(false);

  const handleFlip = (card: MemoryCard) => {
    if (
      peeking ||
      doneRef.current ||
      matched.includes(card.pair) ||
      flipped.some((item) => item.id === card.id) ||
      flipped.length === 2
    ) {
      return;
    }

    playClick();
    const next = [...flipped, card];
    setFlipped(next);

    if (next.length !== 2) return;
    setMoves((value) => value + 1);

    if (next[0].pair === next[1].pair) {
      window.setTimeout(() => {
        const nextMatched = [...matched, card.pair];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === MEMORY_IMAGES.length && !doneRef.current) {
          doneRef.current = true;
          playSuccess();
          onComplete();
        }
      }, 450);
    } else {
      window.setTimeout(() => setFlipped([]), 850);
    }
  };

  const restart = () => {
    playClick();
    setDeck(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    doneRef.current = false;
  };

  const peek = () => {
    playClick();
    setPeeking(true);
    window.setTimeout(() => setPeeking(false), 1800);
  };

  return (
    <LevelCard
      eyebrow="第二道门"
      title="照片墙"
      extra={
        <div className="es-level-mini-actions">
          <span className="es-level-counter">步数 {moves}</span>
          <button type="button" className="es-ghost-btn small" onClick={peek}>
            偷看 2 秒
          </button>
          <button type="button" className="es-ghost-btn small" onClick={restart}>
            重排
          </button>
        </div>
      }
    >
      <p className="es-level-desc">翻开两张相同的照片，就能把它们从墙上取下来。</p>
      <div className="es-memory-board">
        {deck.map((card) => {
          const revealed =
            peeking ||
            flipped.some((item) => item.id === card.id) ||
            matched.includes(card.pair);
          return (
            <button
              key={card.id}
              type="button"
              className={`es-memory-card ${revealed ? "revealed" : ""} ${
                matched.includes(card.pair) ? "matched" : ""
              }`}
              onClick={() => handleFlip(card)}
            >
              <span className="es-memory-inner">
                <span className="es-memory-front">♥</span>
                <span
                  className="es-memory-back"
                  style={{ backgroundImage: `url(${card.image})` }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <p className="es-level-footnote">已取下 {matched.length} / {MEMORY_IMAGES.length} 对</p>
    </LevelCard>
  );
}

export function SpotDiffLevel({ onComplete }: LevelProps) {
  const [found, setFound] = useState<number[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!panelRef.current || doneRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    const index = SPOT_TARGETS.findIndex(
      (target, i) =>
        !found.includes(i) && Math.hypot(target.x - x, target.y - y) < 7,
    );

    if (index === -1) {
      playWrong();
      return;
    }

    playClick();
    const next = [...found, index];
    setFound(next);
    if (next.length === SPOT_TARGETS.length && !doneRef.current) {
      doneRef.current = true;
      playSuccess();
      onComplete();
    }
  };

  return (
    <LevelCard
      eyebrow="第三道门"
      title="找不同"
      extra={<span className="es-level-counter">已找到 {found.length} / 5</span>}
    >
      <p className="es-level-desc">左边是原图，右边多了 5 处小东西。点击右边对应的位置。</p>
      <div className="es-spot-wrap">
        <div className="es-spot-panel">
          <div className="es-spot-image" style={{ backgroundImage: `url(${spotImg})` }} />
          <span className="es-spot-tag">原图</span>
        </div>
        <div
          ref={panelRef}
          className="es-spot-panel clickable"
          onClick={handleClick}
          role="button"
          tabIndex={0}
          aria-label="在右侧图片中找出五处不同"
        >
          <div className="es-spot-image" style={{ backgroundImage: `url(${spotImg})` }} />
          {SPOT_TARGETS.map((target, index) => (
            <span
              key={target.label}
              className={`es-spot-marker ${found.includes(index) ? "found" : ""}`}
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
            >
              {found.includes(index) ? "✓" : target.symbol}
            </span>
          ))}
          <span className="es-spot-tag right">找出 5 处不同</span>
        </div>
      </div>
      <div className="es-spot-found-list">
        {SPOT_TARGETS.map((target, index) => (
          <span key={target.label} className={found.includes(index) ? "found" : ""}>
            {found.includes(index) ? target.label : "??? "}
          </span>
        ))}
      </div>
    </LevelCard>
  );
}

const SOLVED_TILES = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function createShuffledTiles(): number[] {
  const tiles = [...SOLVED_TILES];
  let blank = 8;
  for (let step = 0; step < 180; step += 1) {
    const row = Math.floor(blank / 3);
    const col = blank % 3;
    const neighbors: number[] = [];
    if (row > 0) neighbors.push(blank - 3);
    if (row < 2) neighbors.push(blank + 3);
    if (col > 0) neighbors.push(blank - 1);
    if (col < 2) neighbors.push(blank + 1);
    const next = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[blank], tiles[next]] = [tiles[next], tiles[blank]];
    blank = next;
  }
  return tiles;
}

export function PuzzleLevel({ onComplete }: LevelProps) {
  const [tiles, setTiles] = useState<number[]>(createShuffledTiles);
  const [peeking, setPeeking] = useState(false);
  const doneRef = useRef(false);

  const moveTile = (index: number) => {
    if (doneRef.current) return;
    const blank = tiles.indexOf(0);
    const row = Math.floor(index / 3);
    const col = index % 3;
    const blankRow = Math.floor(blank / 3);
    const blankCol = blank % 3;
    if (Math.abs(row - blankRow) + Math.abs(col - blankCol) !== 1) return;

    playClick();
    const next = [...tiles];
    [next[index], next[blank]] = [next[blank], next[index]];
    setTiles(next);

    if (next.every((value, i) => value === SOLVED_TILES[i])) {
      doneRef.current = true;
      playSuccess();
      onComplete();
    }
  };

  const reshuffle = () => {
    playClick();
    setTiles(createShuffledTiles());
    doneRef.current = false;
  };

  const peek = () => {
    playClick();
    setPeeking(true);
    window.setTimeout(() => setPeeking(false), 2000);
  };

  return (
    <LevelCard
      eyebrow="第四道门"
      title="拼图碎片"
      extra={
        <div className="es-level-mini-actions">
          <button type="button" className="es-ghost-btn small" onClick={peek}>
            看原图 2 秒
          </button>
          <button type="button" className="es-ghost-btn small" onClick={reshuffle}>
            重排
          </button>
        </div>
      }
    >
      <p className="es-level-desc">点击空白格旁边的碎片，把它挪回去。拼成完整花束即可过关。</p>
      <div className="es-puzzle-wrap">
        <div className="es-puzzle-board">
          {tiles.map((value, index) =>
            value === 0 ? (
              <span key={`blank-${index}`} className="es-puzzle-blank" />
            ) : (
              <button
                key={value}
                type="button"
                className="es-puzzle-tile"
                onClick={() => moveTile(index)}
                style={{
                  backgroundImage: `url(${puzzleImg})`,
                  backgroundPosition: `${((value - 1) % 3) * 50}% ${Math.floor((value - 1) / 3) * 50}%`,
                }}
              />
            ),
          )}
        </div>
        {peeking && (
          <div className="es-puzzle-preview">
            <img src={puzzleImg} alt="拼图原图" />
          </div>
        )}
      </div>
    </LevelCard>
  );
}

export function WordLockLevel({ onComplete }: LevelProps) {
  const [input, setInput] = useState("");
  const [hint, setHint] = useState(0);
  const [wrong, setWrong] = useState(false);
  const doneRef = useRef(false);

  const submit = () => {
    if (doneRef.current) return;
    const answer = input.replace(/\s/g, "");
    if (answer === WORD_LOCK_ANSWER) {
      doneRef.current = true;
      playSuccess();
      onComplete();
      return;
    }
    playWrong();
    setWrong(true);
    window.setTimeout(() => setWrong(false), 600);
  };

  return (
    <LevelCard
      eyebrow="最后一关"
      title="文字锁"
      extra={<span className="es-level-counter">4 个字</span>}
    >
      <p className="es-level-desc">四个线索，对应四个字。把它们连起来，写进锁里。</p>
      <div className="es-word-clues">
        {WORD_CLUES.map((clue, index) => (
          <div key={clue} className="es-word-clue">
            <span>0{index + 1}</span>
            <p>{clue}</p>
          </div>
        ))}
      </div>

      <div className={`es-word-input-row ${wrong ? "shake" : ""}`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="es-word-slot">
            {input[i] ?? ""}
          </span>
        ))}
      </div>

      <input
        className="es-word-input"
        value={input}
        onChange={(event) =>
          setInput(event.target.value.replace(/\s/g, "").slice(0, 4))
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
        }}
        placeholder="在这里输入四个字"
        aria-label="文字锁答案"
        maxLength={4}
      />

      <button
        type="button"
        className="es-primary-btn"
        onClick={submit}
        disabled={input.length !== 4 || doneRef.current}
      >
        确认答案
      </button>

      <div className="es-hint-box">
        <div>
          <p className="es-hint-label">提示 {hint}/{WORD_HINTS.length}</p>
          <p className="es-hint-text">
            {hint === 0 ? "想不出来？点旁边按钮拿一条线索。" : WORD_HINTS[hint - 1]}
          </p>
        </div>
        <button
          type="button"
          className="es-ghost-btn small"
          onClick={() => {
            playClick();
            setHint((value) => Math.min(value + 1, WORD_HINTS.length));
          }}
          disabled={hint >= WORD_HINTS.length}
        >
          {hint >= WORD_HINTS.length ? "提示已用完" : "给点提示"}
        </button>
      </div>
    </LevelCard>
  );
}
