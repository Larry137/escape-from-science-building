
// ========================================
// SAN 系統設定
// ========================================

let MAX_SAN = 100;
const MIN_SAN = 40;

// 每隔多少毫秒降低 1 SAN
const SAN_INTERVAL = 5000;


let gameStarted = false;

// ========================================
// 初始化遊戲資料
// ========================================

// 第一次遊玩時才初始化
if (localStorage.getItem("san") === null) {
    localStorage.setItem("san", MAX_SAN);
}

if (localStorage.getItem("sanElapsed") === null) {
    localStorage.setItem("sanElapsed", 0);
}


// ========================================
// 系統變數
// ========================================

let sanElapsed = Number(localStorage.getItem("sanElapsed"));

let lastSanTime = Date.now();

let sanTimer = null;

let lowSanPopupShown = false;

let gameOverTriggered = false;

let hasOffered = false;

// ========================================
// 取得目前 SAN 值
// ========================================

function getSan() {
    return Number(localStorage.getItem("san"));
}


// ========================================
// 更新 SAN 顯示
// ========================================

function updateSanDisplay() {

    let san = getSan();

    let sanElement = document.getElementById("sanValue");

    if (sanElement) {
        sanElement.textContent = san;
    }

    let sanDisplay = document.getElementById("sanDisplay");

    if (san < 40) {
          sanDisplay.style.backgroundColor = "#de0000";
    } else {
        sanDisplay.style.backgroundColor = "#d6d6d6";
    }

    if (gameStarted && san < 40 && !lowSanPopupShown) {

        lowSanPopupShown = true;

        console.log("SAN警告觸發");
        console.log("visitedprayer =", visitedprayer);

        showText('警告', 'lowSan', '#000000', '#de0000');
    }

    // SAN 恢復到 40 以上，重新允許觸發
    if (san >= 40) {
        lowSanPopupShown = false;
    }

    // SAN 歸零
    if (san <= 0 && !gameOverTriggered) {

        gameOverTriggered = true;

        stopSanTimer();

        // 切換到遊戲結束畫面
        changePage("lost");
    }
}

function makeOffering() {

    // SAN 上限已經到最低值
    if (MAX_SAN <= MIN_SAN) {
        showText("不行", "：我只剩下四根手指了。", '#000000', '#de0000');
        return;
    }

    // 上限降低 10，但不低於 40
    MAX_SAN = Math.max(MIN_SAN, MAX_SAN - 10);

    // 當前 SAN 回滿至新上限
    localStorage.setItem("san", MAX_SAN);

    hasOffered = true;

    updateSanDisplay();

    showText("我親愛的子民啊", "一股精神力向你湧來", '#000000', '#de0000');
     changePage('ch-prayer-1');
}

// ========================================
// 計算遊玩時間並扣除 SAN
// ========================================

function accrueSanTime() {

    if (gameOverTriggered) {
        return;
    }

    let now = Date.now();

    let pauseSanPages = ["ch-prayer", "ch-prayer-1", "stair","lost","professor1","lab","professor2","redKey","end1","thanks"];

    if (pauseSanPages.includes(currentPageId)) {
        lastSanTime = now;
        return;
    }

    sanElapsed += now - lastSanTime;

    lastSanTime = now;

    let decrease = Math.floor(
        sanElapsed / SAN_INTERVAL
    );

    if (decrease > 0) {

        sanElapsed -= decrease * SAN_INTERVAL;

        let san = Math.max(
            0,
            getSan() - decrease
        );

        localStorage.setItem("san", san);
    }

    localStorage.setItem("sanElapsed", sanElapsed);

    updateSanDisplay();
}


// ========================================
// 開始 SAN 計時
// ========================================

function startSanTimer() {

    // 避免重複啟動
    if (sanTimer !== null || gameOverTriggered) {
        return;
    }

    // 尚未開始遊戲就不計時
    if (localStorage.getItem("gameStarted") !== "true") {
        return;
    }

    if (document.visibilityState !== "visible") {
        return;
    }

    lastSanTime = Date.now();

    sanTimer = setInterval(function() {

        if (document.visibilityState === "visible") {
            accrueSanTime();
        }

    }, 250);
}


// ========================================
// 暫停 SAN 計時
// ========================================

function stopSanTimer() {

    if (sanTimer !== null) {

        // 先結算離開前的遊玩時間
        accrueSanTime();

        clearInterval(sanTimer);

        sanTimer = null;
    }
}


// ========================================
// 偵測玩家是否離開遊戲
// ========================================

document.addEventListener("visibilitychange", function() {

    if (document.visibilityState === "hidden") {

        stopSanTimer();

    } else {

        startSanTimer();

    }

});


// ========================================
// 偵測頁面關閉或重新載入
// ========================================

window.addEventListener("pagehide", function() {

    stopSanTimer();

});


// ========================================
// 手動降低 SAN
// ========================================

function decreaseSan(amount) {

    amount = Number(amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        return;
    }

    if (gameOverTriggered) {
        return;
    }

    // 先結算已經經過的時間
    if (sanTimer !== null && document.visibilityState === "visible") {
        accrueSanTime();
    }

    let san = Math.max(
        0,
        getSan() - amount
    );

    localStorage.setItem("san", san);

    updateSanDisplay();
}


// ========================================
// 恢復 SAN
// ========================================

function increaseSan(amount) {

    amount = Number(amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        return;
    }

    if (gameOverTriggered) {
        return;
    }

    let san = Math.min(
        MAX_SAN,
        getSan() + amount
    );

    localStorage.setItem("san", san);

    updateSanDisplay();
}


// ========================================
// 重設 SAN
// ========================================

function resetSan() {

    // 停止舊計時器
    stopSanTimer();

    sanElapsed = 0;

    gameOverTriggered = false;

    localStorage.setItem("san", MAX_SAN);

    localStorage.setItem("sanElapsed", 0);

    lowSanPopupShown = false;
    gameOverTriggered = false;

    updateSanDisplay();
}


// ========================================
// 頁面載入時執行
// ========================================

updateSanDisplay();

// 只有已經開始遊戲才恢復計時
if (localStorage.getItem("gameStarted") === "true") {
    startSanTimer();
}
