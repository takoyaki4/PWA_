
/* =========================
   モグラたたきゲーム
========================= */

// 画面の取得
const startScreen = document.getElementById("start-screen");
const countdownScreen = document.getElementById("countdown-screen");
const gameScreen = document.getElementById("game-screen");
const resultScreen = document.getElementById("result-screen");
const rankingScreen = document.getElementById("ranking-screen");

// ボタンの取得
const startButton = document.getElementById("start-button");
const retryButton = document.getElementById("retry-button");
const backButton = document.getElementById("back-button");
const rankingRegisterButton = document.getElementById("ranking-register-button");
const rankingRetryButton = document.getElementById("ranking-retry-button");
const rankingBackButton = document.getElementById("ranking-back-button");

// 表示要素の取得
const countdownNumber = document.getElementById("countdown-number");
const scoreDisplay = document.getElementById("score");
const timeDisplay = document.getElementById("time");
const comboDisplay = document.getElementById("combo");
const finalScoreDisplay = document.getElementById("final-score");
const rankDisplay = document.getElementById("rank");
const playerNameInput = document.getElementById("player-name");
const rankingList = document.getElementById("ranking-list");

// モグラの取得
const moleButtons = document.querySelectorAll(".mole-button");
const moles = document.querySelectorAll(".mole");


/* =========================
   ゲーム設定
========================= */

const GAME_TIME = 30;          // ゲーム時間30秒
const MOLE_TIME = 800;         // モグラ出現時間0.8秒
const BASE_SCORE = 10;          // 基本得点10点
const COMBO_BONUS = 3;          // コンボ追加点3点
const COUNTDOWN_TIME = 1000;    // カウントダウン1秒

// ランキング保存用キー
const RANKING_KEY = "moleGameRanking";


/* =========================
   ゲーム変数
========================= */

let score = 0;
let combo = 0;
let remainingTime = GAME_TIME;

let gameRunning = false;
let currentMoleIndex = -1;

let gameTimer = null;
let moleTimer = null;
let spawnTimer = null;
let countdownTimer = null;

// 今回のプレイでランキング登録済みか
let rankingRegistered = false;

// 連続クリック対策
let moleHit = false;


/* =========================
   画面切り替え
========================= */

function showScreen(screen) {

    startScreen.classList.add("hidden");
    countdownScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    rankingScreen.classList.add("hidden");

    screen.classList.remove("hidden");
}


/* =========================
   ゲーム初期化
========================= */

function resetGame() {

    score = 0;
    combo = 0;
    remainingTime = GAME_TIME;

    gameRunning = false;
    currentMoleIndex = -1;
    moleHit = false;

    // タイマーを停止
    clearInterval(gameTimer);
    clearTimeout(moleTimer);
    clearTimeout(spawnTimer);
    clearTimeout(countdownTimer);

    // モグラをすべて隠す
    moles.forEach(mole => {
        mole.classList.add("hidden");
    });

    // 表示を初期化
    scoreDisplay.textContent = score;
    timeDisplay.textContent = remainingTime;
    comboDisplay.textContent = combo;

    finalScoreDisplay.textContent = score;
    rankDisplay.textContent = "";

    playerNameInput.value = "";

    rankingRegistered = false;
}


/* =========================
   ゲーム開始
========================= */

startButton.addEventListener("click", startCountdown);

retryButton.addEventListener("click", startCountdown);

rankingRetryButton.addEventListener("click", startCountdown);


function startCountdown() {

    resetGame();

    showScreen(countdownScreen);

    let count = 3;

    countdownNumber.textContent = count;

    countdownNumber.style.animation = "none";

    // アニメーションを再実行
    void countdownNumber.offsetWidth;

    countdownNumber.style.animation = "countdown-pop 0.8s ease";

    countdownTimer = setInterval(() => {

        count--;

        if (count > 0) {

            countdownNumber.textContent = count;

            countdownNumber.style.animation = "none";

            void countdownNumber.offsetWidth;

            countdownNumber.style.animation = "countdown-pop 0.8s ease";

        } else {

            clearInterval(countdownTimer);

            // カウントダウン終了
            startGame();

        }

    }, COUNTDOWN_TIME);

}


/* =========================
   ゲーム本編開始
========================= */

function startGame() {
    clearInterval(gameTimer);
    clearTimeout(spawnTimer);
    clearTimeout(moleTimer);

    showScreen(gameScreen);

    gameRunning = true;

    score = 0;
    combo = 0;
    remainingTime = GAME_TIME;

    updateDisplay();

    // 最初のモグラ出現
    spawnMole();

    // 残り時間をカウント
    gameTimer = setInterval(() => {
        remainingTime--;
        timeDisplay.textContent = remainingTime;

        if (remainingTime <= 0) {
            endGame();
        }
    }, 1000);
}


/* =========================
   表示更新
========================= */

function updateDisplay() {

    scoreDisplay.textContent = score;

    timeDisplay.textContent = remainingTime;

    comboDisplay.textContent = combo;

}



/* =========================
   モグラ出現
========================= */

function spawnMole() {

    if (!gameRunning) {
        return;
    }

    hideMole();

    // 10個の穴からランダムに選ぶ
    const randomIndex = Math.floor(Math.random() * moles.length);

    currentMoleIndex = randomIndex;
    moleHit = false;

    // モグラを表示
    moles[randomIndex].classList.remove("hidden");

    // 0.8秒後にモグラを隠す
    moleTimer = setTimeout(() => {

        if (!gameRunning) {
            return;
        }

        // 叩けなかったらコンボリセット
        if (!moleHit) {
            combo = 0;
            comboDisplay.textContent = combo;
        }

        hideMole();

        // 次のモグラを出す
        spawnTimer = setTimeout(() => {
            spawnMole();
        }, 200);

    }, MOLE_TIME);

}


/* =========================
   モグラを隠す
========================= */

function hideMole() {

    moles.forEach(mole => {
        mole.classList.add("hidden");
    });

    currentMoleIndex = -1;

}


/* =========================
   モグラを叩く
========================= */

moleButtons.forEach((button, index) => {

    button.addEventListener("click", () => {

        // ゲーム中以外は反応しない
        if (!gameRunning) {
            return;
        }

        // モグラが出ていない場所は反応しない
        if (currentMoleIndex !== index) {
            return;
        }

        // 同じモグラを2回叩けない
        if (moleHit) {
            return;
        }

        // モグラを叩いた
        moleHit = true;

        // モグラを隠す
        moles[index].classList.add("hidden");

        // 出現タイマーを停止
        clearTimeout(moleTimer);

        // 次のモグラ出現タイマーを停止
        clearTimeout(spawnTimer);

        // コンボ加算
        combo++;

        // 得点計算
        score += BASE_SCORE + combo * COMBO_BONUS;

        // 表示更新
        updateDisplay();

        // 次のモグラを出す
        spawnTimer = setTimeout(() => {
            spawnMole();
        }, 200);

    });

});


/* =========================
   ゲーム終了
========================= */

function endGame() {

    gameRunning = false;

    // タイマーを停止
    clearInterval(gameTimer);
    clearTimeout(moleTimer);
    clearTimeout(spawnTimer);

    // モグラを隠す
    hideMole();

    // 結果を表示
    showResult();

}


/* =========================
   ランク判定
========================= */

function getRank(score) {

    if (score <= 250) {

        return "Good！";

    } else if (score <= 350) {

        return "Great！";

    } else {

        return "Wonderful！";

    }

}


/* =========================
   結果画面表示
========================= */

function showResult() {

    showScreen(resultScreen);

    finalScoreDisplay.textContent = score;

    rankDisplay.textContent = getRank(score);

}


/* =========================
   ランキングデータ取得
========================= */

function getRankingData() {

    const savedData = localStorage.getItem(RANKING_KEY);

    if (!savedData) {
        return [];
    }

    try {

        const ranking = JSON.parse(savedData);

        return Array.isArray(ranking) ? ranking : [];

    } catch (error) {

        console.error("ランキングデータの読み込みに失敗しました。");

        return [];

    }

}


/* =========================
   ランキング登録
========================= */

rankingRegisterButton.addEventListener("click", registerRanking);


function registerRanking() {

    // すでに登録済みの場合
    if (rankingRegistered) {

        showRanking();

        return;

    }

    // 名前を取得
    let playerName = playerNameInput.value.trim();

    // 名前が空の場合
    if (playerName === "") {

        playerName = "プレイヤー";

    }

    // ランキングを取得
    let ranking = getRankingData();

    // 新しいデータを追加
    ranking.push({

        name: playerName,

        score: score,

        date: new Date().toISOString()

    });

    // 高得点順に並び替え
    ranking.sort((a, b) => b.score - a.score);

    // 上位100件を保存
    ranking = ranking.slice(0, 100);

    // 保存
    localStorage.setItem(
        RANKING_KEY,
        JSON.stringify(ranking)
    );

    rankingRegistered = true;

    // ランキング画面へ
    showRanking();

}


/* =========================
   ランキング表示
========================= */

function showRanking() {

    showScreen(rankingScreen);

    // 保存データを取得
    const ranking = getRankingData();

    // 表を初期化
    rankingList.innerHTML = "";

    // データがない場合
    if (ranking.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 3;

        cell.textContent = "ランキングデータがありません";

        row.appendChild(cell);

        rankingList.appendChild(row);

        return;

    }

    // ランキングを表示
    ranking.forEach((data, index) => {

        const row = document.createElement("tr");

        // 順位
        const rankCell = document.createElement("td");

        rankCell.textContent = index + 1;

        // プレイヤー名
        const nameCell = document.createElement("td");

        nameCell.textContent = data.name;

        // スコア
        const scoreCell = document.createElement("td");

        scoreCell.textContent = data.score;

        // 行に追加
        row.appendChild(rankCell);

        row.appendChild(nameCell);

        row.appendChild(scoreCell);

        // 表に追加
        rankingList.appendChild(row);

    });

}


/* =========================
   スタート画面へ戻る
========================= */

backButton.addEventListener("click", returnToStart);

rankingBackButton.addEventListener("click", returnToStart);


function returnToStart() {

    resetGame();

    showScreen(startScreen);

}


/* =========================
   PWA Service Worker登録
========================= */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("service-worker.js")

            .then(() => {

                console.log("Service Worker登録成功");

            })

            .catch(error => {

                console.error(
                    "Service Worker登録失敗:",
                    error
                );

            });

    });

}
