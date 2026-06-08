import React, { useState, useEffect, useRef } from "react";
import type { PuzzlePiece, Difficulty } from "./index.ts";
import {
  generatePuzzlePieces,
  shufflePieces,
  swapPieces,
  checkWin,
  cropImageToPiece
} from "./utils";
import VictoryModal from "./VictoryModal";
import "./game.less";
import img1Url from "./heart.png";
import img2Url from "./img3.jpg";

// 礼物图片（自行替换）
const GIFT_IMAGE =
  "https://via.placeholder.com/300/ffe6f7/ff5e94?text=你的礼物";

const LOCAL_IMAGES = {
  3: img1Url,
  4: img2Url
};

interface Props {
  difficulty: Difficulty;
  onChangeDifficulty: () => void;
}

const PuzzleGame: React.FC<Props> = ({ difficulty, onChangeDifficulty }) => {
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [steps, setSteps] = useState(0);
  const [time, setTime] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [isWin, setIsWin] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showCheatModal, setShowCheatModal] = useState(false);
  const [cheatReward, setCheatReward] = useState<string | null>(null);
  const [cheatClickCount, setCheatClickCount] = useState(0);
  const [showCheatButton, setShowCheatButton] = useState(false);
  const [showGift, setShowGift] = useState(false);

  const timerRef = useRef<any>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // 加载原始图片（同时用于拼图 + 右侧参考图）
  useEffect(() => {
    const loadImage = async () => {
      const imageUrl = LOCAL_IMAGES[difficulty];
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = async () => {
        imgRef.current = img;
        const urls = await Promise.all(
          Array(difficulty * difficulty)
            .fill(0)
            .map((_, i) => cropImageToPiece(img, i, difficulty))
        );
        setImageUrls(urls);
        setImageLoaded(true);
      };

      img.onerror = (err) => console.error("图片加载失败", err);
      img.src = imageUrl;
    };

    loadImage();
  }, [difficulty]);

  // 初始化游戏
  useEffect(() => {
    if (imageLoaded) initGame();
  }, [imageLoaded]);

  const initGame = () => {
    const newPieces = generatePuzzlePieces(difficulty);
    const shuffled = shufflePieces(newPieces, difficulty);
    setPieces(shuffled);
    setSteps(0);
    setTime(0);
    setIsWin(false);
    setGameStarted(true);
    setCheatReward(null);
    setCheatClickCount(0);
    setShowCheatButton(false);
    setShowGift(false);

    if (timerRef.current) clearInterval(timerRef.current);
  };

  // 计时器
  useEffect(() => {
    if (gameStarted && !isWin) {
      timerRef.current = setInterval(() => setTime((p) => p + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [gameStarted, isWin]);

  // 胜利判断 + 弹出礼物
  useEffect(() => {
    if (gameStarted && pieces.length > 0 && checkWin(pieces)) {
      setIsWin(true);
      clearInterval(timerRef.current);
      setTimeout(() => setShowGift(true), 1500);
    }
  }, [pieces, gameStarted]);

  // 移动拼图块
  const handlePieceClick = (clickedPos: number) => {
    if (isWin || !gameStarted) return;
    const blankPiece = pieces.find((p) => p.isBlank);
    if (!blankPiece) return;

    const blankPos = blankPiece.currentPos;
    const adjacent = checkAdjacent(blankPos, clickedPos, difficulty);

    if (adjacent) {
      setPieces(swapPieces(pieces, blankPos, clickedPos));
      setSteps((p) => p + 1);
    }
  };

  // 判断是否相邻
  const checkAdjacent = (pos1: number, pos2: number, gridSize: number) => {
    const row1 = Math.floor(pos1 / gridSize);
    const col1 = pos1 % gridSize;
    const row2 = Math.floor(pos2 / gridSize);
    const col2 = pos2 % gridSize;
    return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
  };

  const handleRestart = () => initGame();

  // 点击作弊图标
  const handleCheatIconClick = () => {
    const cnt = cheatClickCount + 1;
    setCheatClickCount(cnt);
    setCheatReward(`再亲 ${5 - cnt} 次解锁作弊`);
    setTimeout(() => setCheatReward(null), 1100);

    if (cnt >= 5) {
      setShowCheatButton(true);
      setCheatReward("🎉 作弊按钮已解锁！");
      setTimeout(() => setCheatReward(null), 2000);
    }
  };

  const handleCheat = () => {
    if (isWin) {
      setCheatReward("已经赢啦！");
      setTimeout(() => setCheatReward(null), 2000);
      return;
    }
    setShowCheatModal(true);
  };

  // 一键通关
  const completePuzzle = () => {
    const total = difficulty * difficulty;
    const correct: PuzzlePiece[] = [];
    for (let i = 0; i < total; i++) {
      correct.push({
        id: i,
        currentPos: i,
        correctPos: i,
        isBlank: i === total - 1
      });
    }
    setPieces(correct);
    setCheatReward("😘 作弊成功！通关啦！");
    setTimeout(() => setCheatReward(null), 3000);
  };

  const confirmCheat = () => {
    setShowCheatModal(false);
    completePuzzle();
  };

  const cancelCheat = () => setShowCheatModal(false);

  // 拼图块样式
  const getPieceStyle = (piece: PuzzlePiece) => {
    if (piece.isBlank) return { background: "#2d3748" };
    const url = imageUrls[piece.correctPos];
    if (!url) return { background: "#667eea" };
    return {
      backgroundImage: `url(${url})`,
      backgroundSize: "cover",
      backgroundPosition: "center"
    };
  };

  // 时间格式化
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (!imageLoaded) {
    return (
      <div className="puzzle-game loading">
        <div className="loader"></div>
        <p>加载爱心拼图中...</p>
      </div>
    );
  }

  // 当前原始参考图地址
  const originImgUrl = LOCAL_IMAGES[difficulty];

  return (
    <div className="puzzle-game">
      {/* 外层左右容器：拼图区 + 原图参考区 */}
      <div className="game-wrap">
        {/* 左侧：拼图主游戏区 */}
        <div className="game-container">
          <div className="game-header">
            <div className="stats">
              <div className="stat">
                <span className="stat-label">步数</span>
                <span className="stat-value">{steps}</span>
              </div>
              <div className="stat">
                <span className="stat-label">时间</span>
                <span className="stat-value">{formatTime(time)}</span>
              </div>
            </div>
            <div className="controls">
              {!showCheatButton ? (
                <button
                  className="btn-cheat-icon"
                  onClick={handleCheatIconClick}
                >
                  🙋‍♂️
                  {cheatClickCount > 0 && (
                    <span className="cheat-count">{cheatClickCount}/5</span>
                  )}
                </button>
              ) : (
                <button className="btn-cheat" onClick={handleCheat}>
                  🙋‍♂️ 我要作弊
                </button>
              )}
              <button className="btn-restart" onClick={handleRestart}>
                🔄 重新开始
              </button>
              <button className="btn-change" onClick={onChangeDifficulty}>
                🏠 切换难度
              </button>
            </div>
          </div>

          {cheatReward && <div className="cheat-reward">{cheatReward}</div>}

          <div
            className="puzzle-grid"
            style={{
              gridTemplateColumns: `repeat(${difficulty}, 1fr)`,
              width: "min(80vw, 80vh, 600px)",
              height: "min(80vw, 80vh, 600px)"
            }}
          >
            {pieces.map((piece) => (
              <div
                key={piece.id}
                className={`puzzle-piece ${piece.isBlank ? "blank" : ""}`}
                style={getPieceStyle(piece)}
                onClick={() => handlePieceClick(piece.currentPos)}
              >
                {piece.isBlank && <span className="blank-icon">❤️</span>}
              </div>
            ))}
          </div>

          <div className="game-info">
            <p className="tip">💡 提示：点击相邻拼图块进行移动</p>
          </div>
        </div>

        {/* 右侧：原图参考对照区 —— 新增部分 */}
        <div className="origin-preview">
          <h3 className="preview-title">📷 原图参考</h3>
          <img src={originImgUrl} alt="原图参考" className="origin-img" />
          <p className="preview-desc">对照原图完成拼图吧~</p>
        </div>
      </div>

      {/* 作弊弹窗 */}
      {showCheatModal && (
        <div className="cheat-modal-overlay" onClick={cancelCheat}>
          <div className="cheat-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cheat-modal-icon">😘</div>
            <h3>想要作弊？</h3>
            <p>抽5张惩罚牌做完才能通关哦！</p>
            <div className="cheat-modal-buttons">
              <button className="cheat-modal-confirm" onClick={confirmCheat}>
                💋 我要作弊
              </button>
              <button className="cheat-modal-cancel" onClick={cancelCheat}>
                姐是高智商
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 礼物弹窗 */}
      {showGift && (
        <div className="gift-modal">
          <div className="gift-box">
            <h2>🎉 恭喜宝贝通关！</h2>
            <img src={GIFT_IMAGE} className="gift-img" alt="礼物" />
            <p className="gift-text">
              你太棒啦！这是我为你准备的专属礼物
              <br />
              ❤️ 永远爱你
            </p>
            <button className="gift-btn" onClick={() => setShowGift(false)}>
              收下惊喜
            </button>
          </div>
        </div>
      )}

      {/* 胜利弹窗 */}
      <VictoryModal
        isOpen={isWin}
        steps={steps}
        time={time}
        onRestart={handleRestart}
        onChangeDifficulty={onChangeDifficulty}
      />
    </div>
  );
};

export default PuzzleGame;
