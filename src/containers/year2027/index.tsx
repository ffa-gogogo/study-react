import { useEffect, useRef, useState } from "react";
import entranceImg from "./images/entrance.jpg";
import finaleImg from "./images/finale.jpg";
import memory1 from "./images/memory-1.jpg";
import memory2 from "./images/memory-2.jpg";
import memory3 from "./images/memory-3.jpg";
import puzzleImg from "./images/puzzle.jpg";
import {
  BirthdayCard,
  ClueDrawer,
  FinaleScene,
  LevelRoadmap,
  LevelToast,
  PasswordLock,
  TopBar,
} from "./game/components";
import { LEVEL_META, type LevelId } from "./game/config";
import { getCurrentLevel, isFinaleUnlocked, useGameEngine } from "./game/engine";
import {
  PhotoWallLevel,
  PuzzleLevel,
  SpotDiffLevel,
  WordLockLevel,
} from "./game/levels";
import "./index.less";

const LEVEL_BACKGROUNDS: Record<LevelId, string> = {
  password: entranceImg,
  photo: memory1,
  spot: memory3,
  puzzle: puzzleImg,
  word: memory2,
};

const Year2027 = () => {
  const { state, actions } = useGameEngine();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const currentLevel = getCurrentLevel(state);
  const birthdayCollected = state.clues.includes("birthday-card");
  const allDone = isFinaleUnlocked(state);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const handleComplete = (level: LevelId) => {
    actions.completeLevel(level);
    setToast(`${LEVEL_META[level].title} · 通关`);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const background =
    state.scene === "finale"
      ? finaleImg
      : currentLevel
        ? LEVEL_BACKGROUNDS[currentLevel]
        : finaleImg;

  return (
    <div className="es-root">
      <div
        className="es-scene-bg"
        style={{ backgroundImage: `url(${background})` }}
      />

      <TopBar
        state={state}
        onSwitchScene={(scene) => {
          if (scene === "finale") actions.enterFinale();
          else actions.backToEntrance();
        }}
        onOpenClues={() => setDrawerOpen(true)}
        onReset={() => {
          if (window.confirm("确定要重新开始吗？当前进度会清空。")) actions.reset();
        }}
      />

      <LevelToast message={toast} />

      <main className="es-main">
        {state.scene === "finale" ? (
          <FinaleScene
            completed={state.finaleCompleted}
            onComplete={actions.completeFinale}
            onBack={actions.backToEntrance}
          />
        ) : currentLevel === "password" ? (
          <>
            <section className="es-hero">
              <div className="es-hero-copy">
                <p className="es-eyebrow">CHAPTER 01 · THE FIRST DOOR</p>
                <h1>
                  欢迎来到
                  <br />
                  <span>2027 心动密室</span>
                </h1>
                <p className="es-hero-desc">
                  这里没有倒计时，也没有失败惩罚。只有五道门、若干张被藏起来的卡片，
                  和一句等你亲手打开的话。
                </p>

                <BirthdayCard
                  collected={birthdayCollected}
                  onCollect={() => actions.collectClue("birthday-card")}
                />

                <div className="es-progress-line">
                  <span className={birthdayCollected ? "done" : ""} />
                  <span className={state.completedLevels.length > 0 ? "done" : ""} />
                  <span className={allDone ? "done" : ""} />
                  <p>
                    {allDone
                      ? "五道门全部解开 · 终章已开启"
                      : birthdayCollected
                        ? "已找到线索 · 去开第一道门吧"
                        : "第一步 · 找到生日卡"}
                  </p>
                </div>
              </div>

              <div className="es-hero-panel">
                <PasswordLock
                  hintLevel={state.hintLevel}
                  wrongAttempts={state.wrongAttempts}
                  onSuccess={() => handleComplete("password")}
                  onWrong={actions.registerWrong}
                  onHint={actions.useHint}
                />
              </div>
            </section>

            <LevelRoadmap state={state} currentLevel={currentLevel} />
          </>
        ) : currentLevel ? (
          <>
            <section className="es-level-stage">
              <div className="es-level-head">
                <p className="es-eyebrow">
                  {LEVEL_META[currentLevel].eyebrow} · 0{LEVEL_META[currentLevel].index} / 05
                </p>
                <h1>
                  <span>{LEVEL_META[currentLevel].title}</span>
                </h1>
                <p className="es-level-desc big">{LEVEL_META[currentLevel].description}</p>
              </div>

              {currentLevel === "photo" && (
                <PhotoWallLevel onComplete={() => handleComplete("photo")} />
              )}
              {currentLevel === "spot" && (
                <SpotDiffLevel onComplete={() => handleComplete("spot")} />
              )}
              {currentLevel === "puzzle" && (
                <PuzzleLevel onComplete={() => handleComplete("puzzle")} />
              )}
              {currentLevel === "word" && (
                <WordLockLevel onComplete={() => handleComplete("word")} />
              )}
            </section>

            <LevelRoadmap state={state} currentLevel={currentLevel} />
          </>
        ) : (
          <>
            <section className="es-all-done">
              <div className="es-all-done-icon">♥</div>
              <p className="es-eyebrow">ALL DOORS OPENED</p>
              <h1>五道门，都为你开了</h1>
              <p className="es-all-done-desc">
                照片翻过了，不同找过了，花束拼好了，那四个字也写下了。
                剩下的，是一封早就写好的信。
              </p>
              <button
                type="button"
                className="es-primary-btn"
                onClick={actions.enterFinale}
              >
                走向终章
              </button>
            </section>
            <LevelRoadmap state={state} currentLevel={null} />
          </>
        )}
      </main>

      <ClueDrawer
        open={drawerOpen}
        state={state}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
};

export default Year2027;
