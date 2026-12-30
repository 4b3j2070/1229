document.addEventListener("DOMContentLoaded", () => {
  const introOverlay = document.getElementById("intro-overlay");
  const canvas = document.getElementById("signature-pad");
  const ctx = canvas.getContext("2d");
  const clearBtn = document.getElementById("clear-sig-btn");
  const startBtn = document.getElementById("start-game-btn");

  let isDrawing = false;
  let hasSigned = false;

  // 設定簽名筆跡樣式（帶一點暗紅墨水滲開的詭異感）
  ctx.strokeStyle = "#3b0a0a";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 取得游標在 Canvas 內的準確座標（支援縮放自適應）
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function startDraw(e) {
    isDrawing = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    e.preventDefault();
  }

  function draw(e) {
    if (!isDrawing) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    // 只要畫下第一筆，就解鎖「開始遊戲」按鈕
    if (!hasSigned) {
      hasSigned = true;
      startBtn.disabled = false;
      startBtn.textContent = "簽署並踏入長廊";
    }
    e.preventDefault();
  }

  function stopDraw() {
    isDrawing = false;
  }

  // 綁定滑鼠與觸控簽名事件
  canvas.addEventListener("mousedown", startDraw);
  canvas.addEventListener("mousemove", draw);
  window.addEventListener("mouseup", stopDraw);

  canvas.addEventListener("touchstart", startDraw, { passive: false });
  canvas.addEventListener("touchmove", draw, { passive: false });
  window.addEventListener("touchend", stopDraw);

  // 清除重寫按鈕
  clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasSigned = false;
    startBtn.disabled = true;
    startBtn.textContent = "請先簽下你的名字……";
  });

  // 點擊開始遊戲：黑幕與契書淡出，正式進入畫廊
  startBtn.addEventListener("click", () => {
    if (!hasSigned) return;

    // 可以在這裡同時觸發你的背景音樂或音效（瀏覽器規定需在玩家點擊後才能自動播放聲音）
    // const bgm = document.getElementById("bgm");
    // if (bgm) bgm.play();

    introOverlay.classList.add("fade-out");
    setTimeout(() => {
      introOverlay.style.display = "none";
    }, 1850);
  });
});

startBtn.addEventListener("click", () => {
  if (!hasSigned) return;

  // 將簽名畫布轉成圖片字串並暫存
  const signatureDataUrl = canvas.toDataURL("image/png");
  localStorage.setItem("visitorSignature", signatureDataUrl);

  introOverlay.classList.add("fade-out");
  setTimeout(() => {
    introOverlay.style.display = "none";
  }, 1850);
});

const savedSignature = localStorage.getItem("visitorSignature");
const secretImg = document.getElementById("secret-signature-img");

if (savedSignature && secretImg) {
  secretImg.src = savedSignature;
}