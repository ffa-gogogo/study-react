import { useEffect, useMemo, useRef, useState } from "react";
import {
  BIRTH_YEAR_TEXT,
  BIRTHDAY_TEXT,
  CLUE_ITEMS,
  HINTS,
  INVENTORY_ITEMS,
  LEVEL_META,
  LEVEL_ORDER,
  LETTER_PARAGRAPHS,
  LETTER_TITLE,
  PASSWORD,
  type LevelId,
} from "./config";
import { isFinaleUnlocked, type GameState, type SceneId } from "./engine";
import { playClick, playSuccess, playWrong } from "./sound";

interface TopBarProps {
  state: GameState;
  onSwitchScene: (scene: SceneId) => void;
  onOpenClues: () => void;
  onReset: () => void;
}

export function TopBar({ state, onSwitchScene, onOpenClues, onReset }: TopBarProps) {
  const unlocked = isFinaleUnlocked(state);

  return (
    <header className="es-topbar">
      <div className="es-brand">
        <span className="es-brand-mark">2027</span>
        <div>
          <p className="es-brand-title">心动密室 · 第一季</p>
          <p className="es-brand-sub">五道门，一封信，慢慢走到你面前</p>
        </div>
      </div>

      <nav className="es-scene-tabs" aria-label="场景切换">
        <button
          type="button"
          className={`es-tab ${state.scene === "entrance" ? "active" : ""}`}
          onClick={() => onSwitchScene("entrance")}
        >
          关卡区
        </button>
        <button
          type="button"
          className={`es-tab ${state.scene === "finale" ? "active" : ""}`}
          onClick={() => onSwitchScene("finale")}
          disabled={!unlocked}
          title={unlocked ? "进入终章" : "通关五道门后解锁"}
        >
          终章 {unlocked ? "" : "· 未解锁"}
        </button>
      </nav>

      <div className="es-top-actions">
        <button type="button" className="es-ghost-btn" onClick={onOpenClues}>
          线索本 <span className="es-badge">{state.clues.length}</span>
        </button>
        <button type="button" className="es-ghost-btn" onClick={onReset}>
          重新开始
        </button>
      </div>
    </header>
  );
}

interface BirthdayCardProps {
  collected: boolean;
  onCollect: () => void;
}

export function BirthdayCard({ collected, onCollect }: BirthdayCardProps) {
  return (
    <button
      type="button"
      className={`es-birthday-card ${collected ? "collected" : ""}`}
      onClick={() => {
        if (!collected) {
          playClick();
          onCollect();
        }
      }}
    >
      <span className="es-card-tape" />
      <span className="es-card-label">一张被藏起来的生日卡</span>
      <span className="es-card-date">{BIRTHDAY_TEXT}</span>
      <span className="es-card-foot">
        {collected ? "已收进线索本 ✓" : "点击查看 · 收进线索本"}
      </span>
    </button>
  );
}

interface YearPhotoProps {
  collected: boolean;
  onCollect: () => void;
}

export function YearPhoto({ collected, onCollect }: YearPhotoProps) {
  return (
    <button
      type="button"
      className={`es-birthday-card es-year-photo ${collected ? "collected" : ""}`}
      onClick={() => {
        if (!collected) {
          playClick();
          onCollect();
        }
      }}
    >
      <span className="es-card-tape" />
      <span className="es-card-label">一张旧照片的背面</span>
      <span className="es-card-date">{BIRTH_YEAR_TEXT}</span>
      <span className="es-card-foot">
        {collected ? "已收进线索本 ✓" : "翻过来看看 · 收进线索本"}
      </span>
    </button>
  );
}

interface PasswordLockProps {
  cluesReady: boolean;
  expectedLength: number;
  hintLevel: number;
  wrongAttempts: number;
  onSuccess: () => void;
  onWrong: () => void;
  onHint: () => void;
}

export function PasswordLock({
  cluesReady,
  expectedLength,
  hintLevel,
  wrongAttempts,
  onSuccess,
  onWrong,
  onHint,
}: PasswordLockProps) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "wrong" | "success">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const append = (digit: string) => {
    if (status === "success") return;
    playClick();
    setStatus("idle");
    setCode((prev) => (prev.length < expectedLength ? prev + digit : prev));
  };

  const remove = () => {
    if (status === "success") return;
    playClick();
    setStatus("idle");
    setCode((prev) => prev.slice(0, -1));
  };

  const clear = () => {
    playClick();
    setStatus("idle");
    setCode("");
  };

  const submit = () => {
    if (code.length !== expectedLength || status === "success" || !cluesReady) return;
    if (code === PASSWORD) {
      playSuccess();
      setStatus("success");
      onSuccess();
      return;
    }
    playWrong();
    setStatus("wrong");
    onWrong();
    timerRef.current = window.setTimeout(() => setStatus("idle"), 700);
  };

  const hint = HINTS[Math.min(hintLevel, HINTS.length - 1)];

  return (
    <section className="es-lock-panel">
      <div className="es-lock-head">
        <div>
          <p className="es-eyebrow">第一道门</p>
          <h2>生日密码锁</h2>
        </div>
        <div className="es-lock-icon" aria-hidden="true">
          <span className="es-lock-shackle" />
          <span className="es-lock-body" />
        </div>
      </div>

      <p className="es-lock-desc">
        门上刻着一行小字：<em>“把年份和那天合起来，才能打开以后。”</em>
      </p>

      {!cluesReady && (
        <p className="es-lock-locked-note">
          密码盘还没通电。先把「生日卡」和「旧照片背面」都收进线索本。
        </p>
      )}

      <div className={`es-code-slots ${status === "wrong" ? "shake" : ""}`}>
        {Array.from({ length: expectedLength }, (_, i) => i).map((i) => (
          <span key={i} className={`es-slot ${code[i] ? "filled" : ""}`}>
            {code[i] ?? ""}
          </span>
        ))}
      </div>

      <div className="es-keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => append(digit)}
            disabled={!cluesReady}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          className="es-key-fn"
          onClick={clear}
          disabled={!cluesReady}
        >
          重输
        </button>
        <button
          type="button"
          onClick={() => append("0")}
          disabled={!cluesReady}
        >
          0
        </button>
        <button
          type="button"
          className="es-key-fn"
          onClick={remove}
          disabled={!cluesReady}
        >
          删除
        </button>
      </div>

      <button
        type="button"
        className={`es-primary-btn ${status === "success" ? "done" : ""}`}
        onClick={submit}
        disabled={!cluesReady || code.length !== expectedLength || status === "success"}
      >
        {status === "success"
          ? "门已经打开了"
          : status === "wrong"
            ? "不对，再想想"
            : "确认密码"}
      </button>

      <div className="es-hint-box">
        <div>
          <p className="es-hint-label">提示 {hintLevel}/{HINTS.length}</p>
          <p className="es-hint-text">
            {hintLevel === 0 ? "卡住了？点旁边按钮拿一条线索。" : hint}
          </p>
        </div>
        <button
          type="button"
          className="es-ghost-btn small"
          onClick={onHint}
          disabled={hintLevel >= HINTS.length}
        >
          {hintLevel >= HINTS.length ? "提示已用完" : "给点提示"}
        </button>
      </div>

      {wrongAttempts >= 2 && hintLevel === 0 && (
        <p className="es-whisper">小声提醒：年份后两位 + 月日四位，一共六位。</p>
      )}
    </section>
  );
}

interface ClueDrawerProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
}

export function ClueDrawer({ open, state, onClose }: ClueDrawerProps) {
  return (
    <div className={`es-drawer-mask ${open ? "open" : ""}`} onClick={onClose}>
      <aside className="es-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="es-drawer-head">
          <div>
            <p className="es-eyebrow">随身物品</p>
            <h2>线索本</h2>
          </div>
          <button type="button" className="es-close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <section className="es-drawer-section">
          <h3>已收集线索</h3>
          {CLUE_ITEMS.map((clue) => {
            const found = state.clues.includes(clue.id);
            return (
              <div key={clue.id} className={`es-clue-item ${found ? "" : "locked"}`}>
                <span className="es-clue-dot" />
                <div>
                  <p className="es-clue-title">{found ? clue.title : "尚未发现"}</p>
                  <p className="es-clue-content">
                    {found ? clue.content : "继续闯关，线索会自己出现。"}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        <section className="es-drawer-section">
          <h3>背包</h3>
          {INVENTORY_ITEMS.map((item) => {
            const found = state.inventory.includes(item.id);
            return (
              <div key={item.id} className={`es-clue-item ${found ? "" : "locked"}`}>
                <span className="es-clue-dot gold" />
                <div>
                  <p className="es-clue-title">{found ? item.title : "未获得"}</p>
                  <p className="es-clue-content">
                    {found ? item.content : "通关对应的门之后出现。"}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </aside>
    </div>
  );
}

interface LevelRoadmapProps {
  state: GameState;
  currentLevel: LevelId | null;
}

export function LevelRoadmap({ state, currentLevel }: LevelRoadmapProps) {
  return (
    <section className="es-future-section">
      <p className="es-eyebrow">闯关路线</p>
      <div className="es-future-grid">
        {LEVEL_ORDER.map((level) => {
          const meta = LEVEL_META[level];
          const done = state.completedLevels.includes(level);
          const active = level === currentLevel;
          return (
            <div
              key={level}
              className={`es-future-card ${done ? "done" : ""} ${active ? "active" : ""}`}
            >
              <span className="es-future-index">0{meta.index}</span>
              <div>
                <p className="es-future-title">{meta.title}</p>
                <p className="es-future-sub">{meta.subtitle}</p>
              </div>
              <span className="es-future-lock">{done ? "已过" : active ? "进行中" : "未开"}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface LevelToastProps {
  message: string | null;
}

export function LevelToast({ message }: LevelToastProps) {
  if (!message) return null;
  return <div className="es-level-toast">{message}</div>;
}

function useTypewriter(text: string, speed = 26) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    setDisplayed("");
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setDisplayed(text.slice(0, index));
      if (index >= text.length) window.clearInterval(timer);
    }, speed);
    return () => window.clearInterval(timer);
  }, [text, speed]);

  return displayed;
}

interface FinaleSceneProps {
  completed: boolean;
  onComplete: () => void;
  onBack: () => void;
}

export function FinaleScene({ completed, onComplete, onBack }: FinaleSceneProps) {
  const fullText = useMemo(
    () => `${LETTER_TITLE}\n\n${LETTER_PARAGRAPHS.join("\n\n")}`,
    [],
  );
  const typed = useTypewriter(fullText, 28);

  return (
    <section className="es-finale-scene">
      {completed && <HeartRain />}
      <div className="es-finale-card">
        <p className="es-finale-kicker">终章 · 只为你开放</p>
        <div className="es-letter-paper">
          <p className="es-letter-text">{typed}</p>
          {typed.length < fullText.length && <span className="es-typing-caret" />}
        </div>
        <div className="es-finale-actions">
          <button
            type="button"
            className="es-primary-btn"
            onClick={() => {
              playSuccess();
              onComplete();
            }}
            disabled={completed}
          >
            {completed ? "这封信，已经收下了" : "收下这份心意"}
          </button>
          <button type="button" className="es-ghost-btn" onClick={onBack}>
            返回关卡区
          </button>
        </div>
        {completed && (
          <p className="es-finale-done">从 2025 到 2027，每一关都有你。下一关，继续一起写。</p>
        )}
      </div>
    </section>
  );
}

function HeartRain() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: (i * 37) % 100,
        delay: (i % 7) * 0.35,
        duration: 2.8 + (i % 5) * 0.45,
        size: 12 + (i % 4) * 5,
      })),
    [],
  );

  return (
    <div className="es-heart-rain" aria-hidden="true">
      {hearts.map((heart) => (
        <span
          key={heart.id}
          style={{
            left: `${heart.left}%`,
            animationDelay: `${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
            fontSize: `${heart.size}px`,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  );
}
