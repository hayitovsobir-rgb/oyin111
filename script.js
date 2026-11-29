const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// 50 ta Mashina Turi (1-dan 50-gacha tezlik va narx oshib boradi)
const CAR_NAMES = [
    "Klassik Sedan", "Shahar Xetchbek", "Kompakt Kupe", "Sport Sedan", "Turbo Xetch",
    "Krossover GT", "Rodster S1", "Sport Kupe", "Turbo Rodster", "Drift S15",
    "Muscle V6", "GT Sport", "Apex Kupe", "Vortex R", "Muscle V8",
    "Turbo GT-R", "Drift Pro", "Kiber Sedan", "Storm V8", "Phantom GT",
    "Kiber Bolide", "Viper GTS", "Cobra R", "Nitro Coupe", "Superkar V8",
    "Titan GT", "Fury V10", "Superkar V10", "Apex Predator", "Solaris GT",
    "Plazma GTS", "Venom V12", "Hyperion S", "Nebula GT", "Mirage V12",
    "Giperkar Z", "Valkyrie R", "Zenith GT", "Eclipse X", "Horizon V12",
    "Kvantum Prototip", "Nova Hyper", "Pulsar X", "Chronos GT", "Aether V16",
    "Singularity X", "Tachyon GT", "Infinity Warp", "Celestial 4D", "4D Warp Omega"
];

const CAR_PALETTES = [
    { color: "#3b82f6", roof: "#1d4ed8", neon: "#60a5fa" },
    { color: "#10b981", roof: "#047857", neon: "#34d399" },
    { color: "#06b6d4", roof: "#0e7490", neon: "#22d3ee" },
    { color: "#eab308", roof: "#a16207", neon: "#facc15" },
    { color: "#f97316", roof: "#c2410c", neon: "#fb923c" },
    { color: "#ef4444", roof: "#b91c1c", neon: "#f87171" },
    { color: "#ec4899", roof: "#be185d", neon: "#f472b6" },
    { color: "#8b5cf6", roof: "#6d28d9", neon: "#a78bfa" },
    { color: "#14b8a6", roof: "#0f766e", neon: "#2dd4bf" },
    { color: "#d946ef", roof: "#86198f", neon: "#e879f9" }
];

const CARS = [];
for (let i = 0; i < 50; i++) {
    const palette = CAR_PALETTES[i % CAR_PALETTES.length];
    CARS.push({
        id: i,
        name: `${i + 1}. ${CAR_NAMES[i]}`,
        price: i === 0 ? 0 : Math.round(500 * Math.pow(i, 1.45)),
        maxSpeed: 220 + (i * 20),
        accel: +(0.55 + (i * 0.045)).toFixed(3),
        handling: +(0.028 + (i * 0.00035)).toFixed(4),
        color: palette.color,
        roof: palette.roof,
        neon: palette.neon,
        width: +(1.82 + (i * 0.006)).toFixed(3)
    });
}

// 4 xil Tabiat Manzarasi (Biom) va 3 xil Kun Vaqti
const BIOMES = [
    {
        id: 'meadow',
        name: "Yashil o'tloq",
        groundTop: "#16a34a",
        groundBot: "#14532d",
        curbA: "#ef4444",
        curbB: "#ffffff"
    },
    {
        id: 'forest',
        name: "O'rmon",
        groundTop: "#065f46",
        groundBot: "#022c22",
        curbA: "#f59e0b",
        curbB: "#fef3c7"
    },
    {
        id: 'desert',
        name: "Cho'l",
        groundTop: "#eab308",
        groundBot: "#b45309",
        curbA: "#dc2626",
        curbB: "#fef08a"
    },
    {
        id: 'mountains',
        name: "Tog'lar",
        groundTop: "#475569",
        groundBot: "#1e293b",
        curbA: "#38bdf8",
        curbB: "#f8fafc"
    }
];

const TIMES_OF_DAY = [
    {
        id: 'morning',
        name: "Ertalab",
        skyTop: "#1e3a8a",
        skyMid: "#f472b6",
        skyBot: "#fde047",
        sunColor: "#fef08a",
        sunY: 0.78,
        isNight: false,
        darkness: 0
    },
    {
        id: 'noon',
        name: "Abed",
        skyTop: "#0284c7",
        skyMid: "#38bdf8",
        skyBot: "#bae6fd",
        sunColor: "#ffffff",
        sunY: 0.28,
        isNight: false,
        darkness: 0
    },
    {
        id: 'night',
        name: "Tun",
        skyTop: "#020617",
        skyMid: "#0f172a",
        skyBot: "#1e1b4b",
        sunColor: "#f8fafc",
        sunY: 0.35,
        isNight: true,
        darkness: 0.45
    }
];

// 200 ta Bosqich — har bosqichda tabiat va kun vaqti almashadi
const LEVELS = [];
for (let i = 0; i < 200; i++) {
    const biome = BIOMES[i % BIOMES.length];
    const timeOfDay = TIMES_OF_DAY[i % TIMES_OF_DAY.length];
    LEVELS.push({
        index: i,
        number: i + 1,
        distance: 1000000 + (i * 50000),
        botSpeedCap: 175 + (i * 4.5),
        botAccelBonus: i * 0.008,
        reward: 1000 + (i * 250),
        curveSeed: (i + 1) * 1.37,
        biome: biome,
        timeOfDay: timeOfDay
    });
}

// Saqlangan o'yin ma'lumotlari
let saveData = JSON.parse(localStorage.getItem('race4d_save_v3')) || {
    coins: 500,
    ownedCars: [0],
    selectedCar: 0,
    unlockedLevel: 1,
    selectedLevel: 1
};

function saveProgress() {
    localStorage.setItem('race4d_save_v3', JSON.stringify(saveData));
}

const START_Z = 50;
let currentLevel = LEVELS[saveData.selectedLevel - 1];
let currentCar = CARS[saveData.selectedCar];
let FINISH_Z = START_Z + currentLevel.distance;

let player = { name: "Siz", x: 0, z: START_Z, speed: 0, finished: false, finishTime: 0, isPlayer: true };
let robots = [];
let obstacles = [];
let nextObstacleZ = START_Z + 800;
let raceStartTime = 0;
let gameState = 'MENU';

const keys = { up: false, down: false, left: false, right: false };

// Trassa burilishini hisoblash (yo'lning egrilik yo'nalishi)
function getRoadCurve(z) {
    if (z < START_Z + 120 || z > FINISH_Z - 150) return 0;
    const s = currentLevel.curveSeed;
    const wave1 = Math.sin(z * 0.0022 + s);
    const wave2 = Math.cos(z * 0.0009 + s * 0.5);
    return (wave1 * 0.65 + wave2 * 0.45);
}

// 4D Tezlik chiziqlari va Tungi yulduzlar
let speedLines = [];
for (let i = 0; i < 40; i++) {
    speedLines.push({
        angle: Math.random() * Math.PI * 2,
        dist: 100 + Math.random() * 400,
        length: 20 + Math.random() * 50,
        speed: 5 + Math.random() * 12
    });
}

let stars = [];
for (let i = 0; i < 75; i++) {
    stars.push({
        x: Math.random(),
        y: Math.random() * 0.38,
        r: 0.8 + Math.random() * 1.6
    });
}

// Web Audio API
let audioCtx = null, osc = null, gainNode = null;
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        osc = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 50;
        gainNode.gain.value = 0.03;
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function updateAudio() {
    if (osc && gainNode && gameState === 'RACING') {
        osc.frequency.value = 42 + Math.min(260, player.speed * 0.25);
        gainNode.gain.value = 0.02 + (player.speed / currentCar.maxSpeed) * 0.04;
    } else if (gainNode) {
        gainNode.gain.value = 0;
    }
}

// Ekranlarni boshqarish
const screens = {
    menu: document.getElementById('mainMenuScreen'),
    garage: document.getElementById('garageScreen'),
    levels: document.getElementById('levelsScreen'),
    finish: document.getElementById('finishScreen')
};

function hideAllOverlays() {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
}

function toggleHud(show) {
    ['gameHud', 'leaderboard', 'touchControls', 'keyboardHint'].forEach(id => {
        const el = document.getElementById(id);
        if (show) el.classList.remove('hidden');
        else el.classList.add('hidden');
    });
}

function openMainMenu() {
    gameState = 'MENU';
    hideAllOverlays();
    toggleHud(false);
    currentLevel = LEVELS[saveData.selectedLevel - 1];
    currentCar = CARS[saveData.selectedCar];

    document.getElementById('menuCoinsDisplay').innerText = saveData.coins.toLocaleString();
    document.getElementById('menuUnlockedDisplay').innerText = `${saveData.unlockedLevel} / 200`;
    document.getElementById('menuSelectedLevelText').innerText = `${currentLevel.number}-Bosqich (${currentLevel.biome.name} • ${currentLevel.timeOfDay.name})`;
    document.getElementById('menuSelectedCarText').innerText = `${currentCar.name} (${currentCar.maxSpeed} km/s)`;

    const menuGarageBtn = document.getElementById('menuGarageBtn');
    if (menuGarageBtn) menuGarageBtn.innerText = `🚗 GARAJ (${CARS.length} Mashina)`;

    screens.menu.classList.remove('hidden');
}

function openGarage() {
    gameState = 'GARAGE';
    hideAllOverlays();
    toggleHud(false);
    document.getElementById('garageCoinsDisplay').innerText = saveData.coins.toLocaleString();

    const grid = document.getElementById('carGrid');
    grid.innerHTML = '';

    CARS.forEach(car => {
        const isOwned = saveData.ownedCars.includes(car.id);
        const isSelected = saveData.selectedCar === car.id;

        const card = document.createElement('div');
        card.className = `car-card ${isSelected ? 'selected' : ''}`;

        let btnHtml = '';
        if (isSelected) {
            btnHtml = `<button class="car-action-btn equipped">✔ Tanlangan</button>`;
        } else if (isOwned) {
            btnHtml = `<button class="car-action-btn select" onclick="selectCar(${car.id})">Tanlash</button>`;
        } else {
            btnHtml = `<button class="car-action-btn buy" onclick="buyCar(${car.id})">💰 ${car.price.toLocaleString()} tanga</button>`;
        }

        card.innerHTML = `
            <div>
                <div class="car-color-dot" style="background: ${car.color};"></div>
                <h3>${car.name}</h3>
                <p class="speed-tag">Maks tezlik: ${car.maxSpeed} km/s</p>
                <p>Tezlanish: ${Math.round(car.accel * 100)}%</p>
            </div>
            ${btnHtml}
        `;
        grid.appendChild(card);
    });

    screens.garage.classList.remove('hidden');
}

window.buyCar = function(carId) {
    const car = CARS[carId];
    if (saveData.coins >= car.price) {
        saveData.coins -= car.price;
        saveData.ownedCars.push(carId);
        saveData.selectedCar = carId;
        saveProgress();
        openGarage();
    } else {
        alert(`Mablag' yetarli emas! Sizga yana ${(car.price - saveData.coins).toLocaleString()} tanga kerak.`);
    }
};

window.selectCar = function(carId) {
    saveData.selectedCar = carId;
    saveProgress();
    openGarage();
};

function openLevels() {
    gameState = 'LEVELS';
    hideAllOverlays();
    toggleHud(false);
    document.getElementById('levelsUnlockedBadge').innerText = saveData.unlockedLevel;

    const grid = document.getElementById('levelsGrid');
    grid.innerHTML = '';

    LEVELS.forEach(lvl => {
        const isUnlocked = lvl.number <= saveData.unlockedLevel;
        const isSelected = lvl.number === saveData.selectedLevel;

        const btn = document.createElement('div');
        btn.className = `lvl-btn ${isSelected ? 'selected' : ''} ${!isUnlocked ? 'locked' : ''}`;
        btn.innerHTML = `
            <span class="lvl-num">${isUnlocked ? lvl.number + '-bosqich' : '🔒 ' + lvl.number}</span>
            <span class="lvl-dist">${lvl.biome.name} (${lvl.timeOfDay.name})</span>
        `;
        if (isUnlocked) {
            btn.addEventListener('click', () => {
                saveData.selectedLevel = lvl.number;
                saveProgress();
                openMainMenu();
            });
        }
        grid.appendChild(btn);
    });

    screens.levels.classList.remove('hidden');
}

document.getElementById('menuPlayBtn').addEventListener('click', startRace);
document.getElementById('menuGarageBtn').addEventListener('click', openGarage);
document.getElementById('menuLevelsBtn').addEventListener('click', openLevels);
document.getElementById('closeGarageBtn').addEventListener('click', openMainMenu);
document.getElementById('closeLevelsBtn').addEventListener('click', openMainMenu);
document.getElementById('hudMenuBtn').addEventListener('click', openMainMenu);

document.getElementById('nextLevelBtn').addEventListener('click', () => {
    if (saveData.selectedLevel < 200) {
        saveData.selectedLevel++;
        saveProgress();
    }
    startRace();
});
document.getElementById('finishGarageBtn').addEventListener('click', openGarage);
document.getElementById('restartRaceBtn').addEventListener('click', startRace);

function startRace() {
    currentLevel = LEVELS[saveData.selectedLevel - 1];
    currentCar = CARS[saveData.selectedCar];
    FINISH_Z = START_Z + currentLevel.distance;

    hideAllOverlays();
    toggleHud(true);

    document.getElementById('hudLevelDisplay').innerText = `${currentLevel.number} (${currentLevel.timeOfDay.name})`;

    player = {
        name: "Siz",
        x: -0.25,
        z: START_Z,
        speed: 0,
        finished: false,
        finishTime: 0,
        isPlayer: true
    };

    const cap = currentLevel.botSpeedCap;
    const accBonus = currentLevel.botAccelBonus;
    const botConfigs = [
        { name: "Bot-Alfa", x: 0.25, maxSpeed: cap * 0.84, accel: 0.44 + accBonus, color: "#ef4444", roof: "#991b1b", neon: "#ff4444" },
        { name: "Bot-Kiber", x: -0.75, maxSpeed: cap * 0.90, accel: 0.48 + accBonus, color: "#eab308", roof: "#a16207", neon: "#facc15" },
        { name: "Bot-Vorteks", x: 0.75, maxSpeed: cap * 0.94, accel: 0.52 + accBonus, color: "#06b6d4", roof: "#0e7490", neon: "#22d3ee" },
        { name: "Bot-Titan", x: -0.50, maxSpeed: cap * 0.98, accel: 0.56 + accBonus, color: "#ec4899", roof: "#9d174d", neon: "#f472b6" },
        { name: "Bot-Omega", x: 0.50, maxSpeed: cap * 1.02, accel: 0.60 + accBonus, color: "#8b5cf6", roof: "#5b21b6", neon: "#c084fc" }
    ];

    robots = botConfigs.map((cfg, idx) => ({
        ...cfg,
        z: START_Z + 8 + (idx * 4),
        speed: 0,
        targetX: cfg.x,
        finished: false,
        finishTime: 0,
        isPlayer: false
    }));

    obstacles = [];
    nextObstacleZ = START_Z + 800;

    gameState = 'COUNTDOWN';
    const cdEl = document.getElementById('countdownOverlay');
    cdEl.classList.remove('hidden');
    let count = 3;
    cdEl.innerText = count;

    const timer = setInterval(() => {
        count--;
        if (count > 0) {
            cdEl.innerText = count;
        } else if (count === 0) {
            cdEl.innerText = "START!";
            gameState = 'RACING';
            raceStartTime = performance.now();
            initAudio();
        } else {
            cdEl.classList.add('hidden');
            clearInterval(timer);
        }
    }, 700);
}

// Klaviatura va Sensor boshqaruvi
window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
});
window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

function bindTouchButton(btnId, keyName) {
    const btn = document.getElementById(btnId);
    const startAction = (e) => { e.preventDefault(); keys[keyName] = true; btn.classList.add('active'); };
    const endAction = (e) => { e.preventDefault(); keys[keyName] = false; btn.classList.remove('active'); };
    btn.addEventListener('mousedown', startAction);
    btn.addEventListener('mouseup', endAction);
    btn.addEventListener('mouseleave', endAction);
    btn.addEventListener('touchstart', startAction, { passive: false });
    btn.addEventListener('touchend', endAction, { passive: false });
}
bindTouchButton('btnUp', 'up');
bindTouchButton('btnDown', 'down');
bindTouchButton('btnLeft', 'left');
bindTouchButton('btnRight', 'right');

// 4D Proyeksiya
function project4D(x, y, z, camX, camY, camZ, dynamicFov) {
    const dz = z - camZ;
    if (dz <= 1) return null;
    const scale = dynamicFov / dz;
    const screenX = (canvas.width / 2) + (x - camX) * scale * 120;
    const screenY = (canvas.height * 0.42) - (y - camY) * scale * 120;
    return { x: screenX, y: screenY, scale: scale };
}

function update() {
    if (gameState !== 'RACING') {
        updateAudio();
        return;
    }

    // 1. O'yinchi harakati — burilishlarda o'yinchi o'zi rulni buradi!
    if (!player.finished) {
        if (keys.up) player.speed += currentCar.accel;
        else if (keys.down) player.speed -= currentCar.accel * 1.8;
        else player.speed *= 0.986;

        if (player.speed > currentCar.maxSpeed) player.speed = currentCar.maxSpeed;
        if (player.speed < 0) player.speed = 0;

        // Trassa burilganda yo'l egiladi, mashina esa to'g'riga ketishga intiladi —
        // shu sababli o'yinchi yo'l chetiga chiqib ketmasligi uchun o'zi chapga/o'ngga burishi kerak
        const roadCurve = getRoadCurve(player.z);
        if (player.speed > 10) {
            player.x -= roadCurve * Math.min(1.6, player.speed / 280) * 0.018;
        }

        // O'yinchining o'z rul boshqaruvi
        const turnSpeed = player.speed > 5 ? currentCar.handling : currentCar.handling * 0.45;
        if (keys.left) player.x -= turnSpeed;
        if (keys.right) player.x += turnSpeed;

        // Yo'l chetiga chiqib ketsa sekinlashadi
        if (player.x < -1.25) { player.x = -1.25; player.speed *= 0.94; }
        if (player.x > 1.25) { player.x = 1.25; player.speed *= 0.94; }

        player.z += player.speed * 0.14;

        // Dinamik to'siqlarni yaratish va tozalash
        while (nextObstacleZ < player.z + 2200 && nextObstacleZ < FINISH_Z - 400) {
            obstacles.push({
                z: nextObstacleZ,
                x: (Math.random() * 1.5) - 0.75
            });
            nextObstacleZ += 850 + Math.random() * 450;
        }
        obstacles = obstacles.filter(obs => obs.z > player.z - 50);

        obstacles.forEach(obs => {
            if (Math.abs(obs.z - player.z) < 6 && Math.abs(obs.x - player.x) < 0.25) {
                player.speed *= 0.65;
                obs.z -= 40;
            }
        });

        if (player.z >= FINISH_Z) {
            player.finished = true;
            player.finishTime = ((performance.now() - raceStartTime) / 1000).toFixed(2);
            handleRaceFinish();
        }
    } else {
        player.speed *= 0.96;
        player.z += player.speed * 0.14;
    }

    // 2. Robot poygachilar
    const allRacers = [player, ...robots];
    robots.forEach(bot => {
        if (!bot.finished) {
            bot.speed += bot.accel * (0.85 + Math.random() * 0.2);
            if (bot.speed > bot.maxSpeed) bot.speed = bot.maxSpeed;

            if (Math.random() < 0.01) {
                bot.targetX = (Math.random() * 1.5) - 0.75;
            }
            bot.x += (bot.targetX - bot.x) * 0.025;
            bot.z += bot.speed * 0.14;

            if (bot.z >= FINISH_Z) {
                bot.finished = true;
                bot.finishTime = ((performance.now() - raceStartTime) / 1000).toFixed(2);
            }
        } else {
            bot.speed *= 0.95;
            bot.z += bot.speed * 0.14;
        }
    });

    // 3. Mashinalararo to'qnashuv
    for (let i = 0; i < allRacers.length; i++) {
        for (let j = i + 1; j < allRacers.length; j++) {
            const a = allRacers[i], b = allRacers[j];
            if (Math.abs(a.z - b.z) < 11 && Math.abs(a.x - b.x) < 0.32) {
                if (a.x < b.x) { a.x -= 0.03; b.x += 0.03; }
                else { a.x += 0.03; b.x -= 0.03; }
                a.speed *= 0.95;
                b.speed *= 0.95;
            }
        }
    }

    // 4. HUD yangilash
    const sorted = [...allRacers].sort((a, b) => b.z - a.z);
    const playerRank = sorted.findIndex(r => r.isPlayer) + 1;

    document.getElementById('hudRankDisplay').innerText = `${playerRank} / 6`;
    document.getElementById('hudSpeedDisplay').innerText = `${Math.round(player.speed)} km/s`;

    const covered = Math.max(0, Math.min(currentLevel.distance, player.z - START_Z));
    const pct = Math.min(100, (covered / currentLevel.distance) * 100);
    document.getElementById('hudProgressBar').style.width = `${pct}%`;
    document.getElementById('hudDistanceText').innerText = `${Math.round(covered).toLocaleString()} / ${currentLevel.distance.toLocaleString()} m`;

    document.getElementById('leaderboard').innerHTML = sorted.map((r, idx) => `
        <div class="lb-item ${r.isPlayer ? 'player' : ''}">
            <span>${idx + 1}. ${r.name}</span>
            <span>${r.finished ? '🏁' : Math.round(Math.max(0, r.z - START_Z)).toLocaleString() + 'm'}</span>
        </div>
    `).join('');

    updateAudio();
}

function handleRaceFinish() {
    gameState = 'FINISHED';
    const allRacers = [player, ...robots].sort((a, b) => b.z - a.z);
    const playerRank = allRacers.findIndex(r => r.isPlayer) + 1;

    const rankMultiplier = playerRank === 1 ? 1 : (playerRank === 2 ? 0.7 : (playerRank === 3 ? 0.5 : 0.3));
    const earnedCoins = Math.round(currentLevel.reward * rankMultiplier);
    saveData.coins += earnedCoins;

    if (playerRank <= 3 && currentLevel.number >= saveData.unlockedLevel && saveData.unlockedLevel < 200) {
        saveData.unlockedLevel = currentLevel.number + 1;
    }
    saveProgress();

    document.getElementById('finishTitle').innerText = playerRank === 1
        ? `🏆 ${currentLevel.number}-BOSQICH G'OLIBI!`
        : `🏁 MARRAGA ${playerRank}-O'RINDA KELDINGIZ!`;
    document.getElementById('finishSubtitle').innerText = `Vaqt: ${player.finishTime} s | ${currentLevel.biome.name} (${currentLevel.timeOfDay.name})`;
    document.getElementById('finishRewardCoins').innerText = earnedCoins.toLocaleString();

    document.getElementById('finalResultsList').innerHTML = allRacers.map((r, idx) => `
        <div class="result-row ${r.isPlayer ? 'player-row' : ''}">
            <span><b>#${idx + 1}</b> ${r.name}</span>
            <span>${r.finished ? r.finishTime + ' s' : 'Yo\'lda...'}</span>
        </div>
    `).join('');

    screens.finish.classList.remove('hidden');
}

// Ufqdagi tog'lar yoki o'rmon siluetini chizish
function drawHorizonScenery(w, horizonY, shift, biomeId, isNight) {
    ctx.save();
    if (biomeId === 'mountains') {
        // Baland qorli tog'lar
        const peaks = [
            { x: -0.1, w: 0.35, h: 135 },
            { x: 0.18, w: 0.40, h: 165 },
            { x: 0.48, w: 0.38, h: 145 },
            { x: 0.78, w: 0.42, h: 170 }
        ];
        peaks.forEach(p => {
            const px = ((p.x * w - shift * 0.5) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
            const pw = p.w * w;
            ctx.fillStyle = isNight ? '#1e293b' : '#475569';
            ctx.beginPath();
            ctx.moveTo(px, horizonY);
            ctx.lineTo(px + pw * 0.5, horizonY - p.h);
            ctx.lineTo(px + pw, horizonY);
            ctx.closePath();
            ctx.fill();

            // Qorli cho'qqi
            ctx.fillStyle = isNight ? '#94a3b8' : '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(px + pw * 0.5, horizonY - p.h);
            ctx.lineTo(px + pw * 0.36, horizonY - p.h * 0.62);
            ctx.lineTo(px + pw * 0.5, horizonY - p.h * 0.70);
            ctx.lineTo(px + pw * 0.64, horizonY - p.h * 0.62);
            ctx.closePath();
            ctx.fill();
        });
    } else if (biomeId === 'forest') {
        // Uzoqdagi qalin o'rmon chizig'i
        ctx.fillStyle = isNight ? '#022c22' : '#064e3b';
        for (let x = -60; x < w + 60; x += 28) {
            const drawX = x - (shift * 0.4) % 28;
            const treeH = 38 + Math.sin(x * 0.15) * 14;
            ctx.beginPath();
            ctx.moveTo(drawX, horizonY);
            ctx.lineTo(drawX + 14, horizonY - treeH);
            ctx.lineTo(drawX + 28, horizonY);
            ctx.closePath();
            ctx.fill();
        }
    } else if (biomeId === 'desert') {
        // Cho'l qum tepaliklari (barxanlar)
        ctx.fillStyle = isNight ? '#451a03' : '#d97706';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        for (let x = 0; x <= w; x += 40) {
            const dy = Math.sin((x + shift * 0.4) * 0.008) * 24 + 26;
            ctx.lineTo(x, horizonY - dy);
        }
        ctx.lineTo(w, horizonY);
        ctx.closePath();
        ctx.fill();
    } else {
        // Yashil o'tloq tepaliklari
        ctx.fillStyle = isNight ? '#052e16' : '#15803d';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        for (let x = 0; x <= w; x += 40) {
            const dy = Math.cos((x + shift * 0.35) * 0.007) * 20 + 22;
            ctx.lineTo(x, horizonY - dy);
        }
        ctx.lineTo(w, horizonY);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}

// Biomga mos yo'l cheti obyektlarini chizish (Daraxtlar, Kaktuslar, Qoyalar, Gullar)
function drawBiomeProp(x, y, size, biomeId, isNight, side) {
    ctx.save();
    if (biomeId === 'forest') {
        // Qalin o'rmon archasi
        ctx.fillStyle = isNight ? '#1c1917' : '#451a03';
        ctx.fillRect(x - size * 0.08, y - size * 0.35, size * 0.16, size * 0.35);

        ctx.fillStyle = isNight ? '#064e3b' : '#047857';
        ctx.beginPath();
        ctx.moveTo(x, y - size * 1.35);
        ctx.lineTo(x - size * 0.45, y - size * 0.3);
        ctx.lineTo(x + size * 0.45, y - size * 0.3);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isNight ? '#065f46' : '#10b981';
        ctx.beginPath();
        ctx.moveTo(x, y - size * 1.55);
        ctx.lineTo(x - size * 0.35, y - size * 0.75);
        ctx.lineTo(x + size * 0.35, y - size * 0.75);
        ctx.closePath();
        ctx.fill();
    } else if (biomeId === 'desert') {
        // Cho'l kaktusi
        ctx.fillStyle = isNight ? '#14532d' : '#15803d';
        ctx.fillRect(x - size * 0.09, y - size * 1.0, size * 0.18, size * 1.0);
        ctx.fillRect(x - size * 0.28, y - size * 0.7, size * 0.2, size * 0.12);
        ctx.fillRect(x - size * 0.28, y - size * 0.88, size * 0.1, size * 0.22);
        ctx.fillRect(x + size * 0.08, y - size * 0.58, size * 0.2, size * 0.12);
        ctx.fillRect(x + size * 0.18, y - size * 0.78, size * 0.1, size * 0.24);
    } else if (biomeId === 'mountains') {
        // Tog' qoyasi va qorli cho'qqi
        ctx.fillStyle = isNight ? '#334155' : '#64748b';
        ctx.beginPath();
        ctx.moveTo(x, y - size * 1.25);
        ctx.lineTo(x - size * 0.55, y);
        ctx.lineTo(x + size * 0.55, y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isNight ? '#cbd5e1' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(x, y - size * 1.25);
        ctx.lineTo(x - size * 0.18, y - size * 0.85);
        ctx.lineTo(x + size * 0.18, y - size * 0.85);
        ctx.closePath();
        ctx.fill();
    } else {
        // Yashil o'tloq: butalar va rangli gullar
        ctx.fillStyle = isNight ? '#14532d' : '#22c55e';
        ctx.beginPath();
        ctx.arc(x, y - size * 0.25, size * 0.35, 0, Math.PI * 2);
        ctx.arc(x - size * 0.22, y - size * 0.18, size * 0.25, 0, Math.PI * 2);
        ctx.arc(x + size * 0.22, y - size * 0.18, size * 0.25, 0, Math.PI * 2);
        ctx.fill();

        if (!isNight) {
            ctx.fillStyle = side > 0 ? '#facc15' : '#f43f5e';
            ctx.beginPath();
            ctx.arc(x - size * 0.1, y - size * 0.3, size * 0.07, 0, Math.PI * 2);
            ctx.arc(x + size * 0.14, y - size * 0.22, size * 0.07, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Tunda yo'l chetida yorug'lik ustunchalari yonib turadi
    if (isNight) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x - side * size * 0.45, y - size * 0.35, size * 0.06, size * 0.35);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(x - side * size * 0.42, y - size * 0.38, size * 0.09, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

// 4D Grafikani, tabiatni, kun vaqtini va egri trassani chizish
function draw() {
    const w = canvas.width;
    const h = canvas.height;
    const horizonY = h * 0.42;
    const tod = currentLevel.timeOfDay;
    const biome = currentLevel.biome;

    const speedRatio = Math.min(1, player.speed / 1200);
    const shakeX = gameState === 'RACING' ? (Math.random() - 0.5) * speedRatio * 6 : 0;
    const shakeY = gameState === 'RACING' ? (Math.random() - 0.5) * speedRatio * 4 : 0;
    const dynamicFov = 320 - (speedRatio * 60);

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Kun vaqtiga mos Osmon (Ertalab / Abed / Tun)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, tod.skyTop);
    skyGrad.addColorStop(0.55, tod.skyMid);
    skyGrad.addColorStop(1, tod.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-10, -10, w + 20, horizonY + 10);

    // Tunda yulduzlar
    if (tod.isNight) {
        ctx.fillStyle = '#ffffff';
        stars.forEach(st => {
            ctx.beginPath();
            ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Quyosh yoki Oy
    const horizonCurveShift = getRoadCurve(player.z) * 110;
    ctx.fillStyle = tod.sunColor;
    ctx.beginPath();
    ctx.arc(w * 0.65 - horizonCurveShift, horizonY * tod.sunY, tod.isNight ? 36 : 58, 0, Math.PI * 2);
    ctx.fill();

    // Ufqdagi tabiat (Tog'lar, O'rmon, Cho'l, O'tloq)
    drawHorizonScenery(w, horizonY, horizonCurveShift, biome.id, tod.isNight);

    // 2. Biomga mos Yer maydoni
    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    groundGrad.addColorStop(0, biome.groundTop);
    groundGrad.addColorStop(1, biome.groundBot);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(-10, horizonY, w + 20, h - horizonY + 20);

    // Tungi qorong'ulik qatlami yer ustida
    if (tod.isNight) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.52)';
        ctx.fillRect(-10, horizonY, w + 20, h - horizonY + 20);
    }

    // 3. Egri Yo'l Segmentlari
    const camX = player.x * 0.55;
    const camY = 1.55;
    const camZ = player.z - 28;
    const segLen = 20;
    const numSegs = 100;
    const startSeg = Math.floor(camZ / segLen);

    let curveOffsets = new Array(numSegs + 2).fill(0);
    let dx = 0;
    let ddx = 0;
    for (let i = 1; i <= numSegs + 1; i++) {
        const zWorld = (startSeg + i) * segLen;
        if (zWorld > player.z) {
            ddx += getRoadCurve(zWorld) * 0.016;
            dx += ddx;
        }
        curveOffsets[i] = dx;
    }

    for (let i = numSegs; i >= 1; i--) {
        const segIdx = startSeg + i;
        const z1 = segIdx * segLen;
        const z2 = (segIdx + 1) * segLen;
        if (z1 <= camZ + 1) continue;

        const c1 = curveOffsets[i];
        const c2 = curveOffsets[i + 1];

        const p1L = project4D(-1.35 + c1, 0, z1, camX, camY, camZ, dynamicFov);
        const p1R = project4D(1.35 + c1, 0, z1, camX, camY, camZ, dynamicFov);
        const p2L = project4D(-1.35 + c2, 0, z2, camX, camY, camZ, dynamicFov);
        const p2R = project4D(1.35 + c2, 0, z2, camX, camY, camZ, dynamicFov);

        if (!p1L || !p2L) continue;

        const isDark = segIdx % 2 === 0;
        ctx.fillStyle = isDark ? (tod.isNight ? '#1e293b' : '#334155') : (tod.isNight ? '#0f172a' : '#1e293b');
        ctx.beginPath();
        ctx.moveTo(p1L.x, p1L.y);
        ctx.lineTo(p1R.x, p1R.y);
        ctx.lineTo(p2R.x, p2R.y);
        ctx.lineTo(p2L.x, p2L.y);
        ctx.closePath();
        ctx.fill();

        const curbW1 = (p1R.x - p1L.x) * 0.04;
        const curbW2 = (p2R.x - p2L.x) * 0.04;
        ctx.fillStyle = isDark ? biome.curbA : biome.curbB;

        ctx.beginPath();
        ctx.moveTo(p1L.x - curbW1, p1L.y);
        ctx.lineTo(p1L.x, p1L.y);
        ctx.lineTo(p2L.x, p2L.y);
        ctx.lineTo(p2L.x - curbW2, p2L.y);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(p1R.x, p1R.y);
        ctx.lineTo(p1R.x + curbW1, p1R.y);
        ctx.lineTo(p2R.x + curbW2, p2R.y);
        ctx.lineTo(p2R.x, p2R.y);
        ctx.fill();

        if (isDark) {
            const lineW1 = (p1R.x - p1L.x) * 0.012;
            const lineW2 = (p2R.x - p2L.x) * 0.012;
            const mid1 = (p1L.x + p1R.x) / 2;
            const mid2 = (p2L.x + p2R.x) / 2;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.moveTo(mid1 - lineW1, p1L.y);
            ctx.lineTo(mid1 + lineW1, p1L.y);
            ctx.lineTo(mid2 + lineW2, p2L.y);
            ctx.lineTo(mid2 - lineW2, p2L.y);
            ctx.fill();
        }
    }

    function getCurveAtZ(zTarget) {
        const idx = Math.floor((zTarget - camZ) / segLen);
        if (idx <= 0) return 0;
        if (idx >= numSegs) return curveOffsets[numSegs];
        const frac = ((zTarget - camZ) % segLen) / segLen;
        return curveOffsets[idx] + (curveOffsets[idx + 1] - curveOffsets[idx]) * frac;
    }

    // 4. START va FINISH Arkalari
    drawBannerArch(START_Z + 12, "START", "#22c55e", getCurveAtZ(START_Z + 12), camX, camY, camZ, dynamicFov, horizonY);
    drawBannerArch(FINISH_Z, "FINISH", "#facc15", getCurveAtZ(FINISH_Z), camX, camY, camZ, dynamicFov, horizonY);

    // 5. Yo'l chetidagi tabiat obyektlari (O'rmon daraxtlari, Cho'l kaktuslari, Tog' qoyalari, O'tloq)
    const firstPost = Math.floor(camZ / 40) * 40;
    for (let zPost = firstPost + 1900; zPost > camZ + 5; zPost -= 40) {
        const side = (zPost / 40) % 2 === 0 ? -1 : 1;
        const cOff = getCurveAtZ(zPost);
        const pos = project4D(side * 2.25 + cOff, 0, zPost, camX, camY, camZ, dynamicFov);
        if (!pos || pos.y < horizonY) continue;
        const size = pos.scale * 135;
        drawBiomeProp(pos.x, pos.y, size, biome.id, tod.isNight, side);
    }

    // 6. To'siqlar (Konuslar)
    obstacles.forEach(obs => {
        if (obs.z > camZ + 2 && obs.z < camZ + 1800) {
            const cOff = getCurveAtZ(obs.z);
            const pos = project4D(obs.x + cOff, 0, obs.z, camX, camY, camZ, dynamicFov);
            if (!pos || pos.y < horizonY) return;
            const s = pos.scale * 55;
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y - s);
            ctx.lineTo(pos.x - s * 0.45, pos.y);
            ctx.lineTo(pos.x + s * 0.45, pos.y);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillRect(pos.x - s * 0.25, pos.y - s * 0.5, s * 0.5, s * 0.16);
        }
    });

    // 7. Robot mashinalari
    const sortedRobots = [...robots].sort((a, b) => b.z - a.z);
    sortedRobots.forEach(bot => {
        if (bot.z <= camZ + 2) return;
        const cOff = getCurveAtZ(bot.z);
        const pos = project4D(bot.x + cOff, 0, bot.z, camX, camY, camZ, dynamicFov);
        if (!pos || pos.y < horizonY - 20) return;
        const botTilt = getRoadCurve(bot.z) * 0.05;
        draw4DCar(pos.x, pos.y, pos.scale * 120, bot.color, bot.roof, bot.neon, botTilt, bot.name, false, tod.isNight);
    });

    // 8. O'z mashinangiz
    const playerPos = project4D(player.x, 0, player.z, camX, camY, camZ, dynamicFov);
    const playerScreenX = playerPos ? playerPos.x : (w / 2);
    const playerScreenY = h - 65;
    const playerTilt = (keys.left ? -0.065 : (keys.right ? 0.065 : 0));
    const playerCarSize = Math.min(210, w * 0.24) * (currentCar.width / 1.85);

    draw4DCar(
        playerScreenX,
        playerScreenY,
        playerCarSize,
        currentCar.color,
        currentCar.roof,
        currentCar.neon,
        playerTilt,
        "SIZ",
        true,
        tod.isNight
    );

    // 9. 4D Tezlik chiziqlari
    if (player.speed > 150 && gameState === 'RACING') {
        const alpha = Math.min(0.65, (player.speed - 150) / 500);
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 2;
        const cx = w / 2, cy = horizonY;

        speedLines.forEach(line => {
            line.dist += line.speed * Math.min(6, player.speed / 130);
            if (line.dist > Math.max(w, h)) line.dist = 80;
            const x1 = cx + Math.cos(line.angle) * line.dist;
            const y1 = cy + Math.sin(line.angle) * line.dist;
            const x2 = cx + Math.cos(line.angle) * (line.dist + line.length * speedRatio * 2.5);
            const y2 = cy + Math.sin(line.angle) * (line.dist + line.length * speedRatio * 2.5);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        });
    }

    ctx.restore();
}

function drawBannerArch(zPos, text, color, curveOffset, camX, camY, camZ, dynamicFov, horizonY) {
    if (zPos <= camZ + 2 || zPos > camZ + 2200) return;
    const pL = project4D(-1.45 + curveOffset, 0, zPos, camX, camY, camZ, dynamicFov);
    const pR = project4D(1.45 + curveOffset, 0, zPos, camX, camY, camZ, dynamicFov);
    if (!pL || !pR || pL.y < horizonY) return;

    const archW = pR.x - pL.x;
    const archH = archW * 0.42;

    ctx.fillStyle = color;
    ctx.fillRect(pL.x, pL.y - archH * 0.06, archW, archH * 0.08);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(pL.x - archW * 0.04, pL.y - archH, archW * 0.06, archH);
    ctx.fillRect(pR.x - archW * 0.02, pR.y - archH, archW * 0.06, archH);

    ctx.fillStyle = color;
    ctx.fillRect(pL.x - archW * 0.04, pL.y - archH, archW * 1.08, archH * 0.28);

    ctx.fillStyle = '#000';
    ctx.font = `bold ${Math.max(10, Math.floor(archH * 0.2))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(text, (pL.x + pR.x) / 2, pL.y - archH * 0.79);
}

function draw4DCar(x, y, size, bodyColor, roofColor, neonColor, tilt, label, isPlayer, isNight) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    const w = size;
    const h = size * 0.48;

    // Tunda mashina old fara nurlari
    if (isNight && isPlayer) {
        const beamGrad = ctx.createLinearGradient(0, -h * 0.5, 0, -h * 4.2);
        beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.45)');
        beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.35, -h * 0.5);
        ctx.lineTo(-w * 0.95, -h * 4.2);
        ctx.lineTo(w * 0.95, -h * 4.2);
        ctx.lineTo(w * 0.35, -h * 0.5);
        ctx.closePath();
        ctx.fill();
    }

    ctx.shadowColor = neonColor;
    ctx.shadowBlur = isNight ? 32 : (isPlayer ? 20 : 10);
    ctx.fillStyle = neonColor;
    ctx.beginPath();
    ctx.ellipse(0, 4, w * 0.56, h * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#050811';
    ctx.fillRect(-w * 0.53, -h * 0.36, w * 0.17, h * 0.40);
    ctx.fillRect(w * 0.36, -h * 0.36, w * 0.17, h * 0.40);

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-w * 0.48, -h * 0.66, w * 0.96, h * 0.54, 10);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(-w * 0.42, -h * 0.62, w * 0.84, h * 0.08);

    ctx.fillStyle = roofColor;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, -h * 0.66);
    ctx.lineTo(-w * 0.23, -h * 1.06);
    ctx.lineTo(w * 0.23, -h * 1.06);
    ctx.lineTo(w * 0.34, -h * 0.66);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.moveTo(-w * 0.28, -h * 0.69);
    ctx.lineTo(-w * 0.19, -h * 0.99);
    ctx.lineTo(w * 0.19, -h * 0.99);
    ctx.lineTo(w * 0.28, -h * 0.69);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-w * 0.46, -h * 0.76, w * 0.92, h * 0.07);
    ctx.fillRect(-w * 0.36, -h * 0.70, w * 0.06, h * 0.08);
    ctx.fillRect(w * 0.30, -h * 0.70, w * 0.06, h * 0.08);

    if ((isPlayer && keys.up && player.speed > 90) || (!isPlayer && gameState === 'RACING')) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-w * 0.27, -h * 0.18, w * 0.06, 0, Math.PI * 2);
        ctx.arc(w * 0.27, -h * 0.18, w * 0.06, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = (isPlayer && keys.down) ? '#ff0000' : '#f43f5e';
    ctx.fillRect(-w * 0.44, -h * 0.52, w * 0.24, h * 0.14);
    ctx.fillRect(w * 0.20, -h * 0.52, w * 0.24, h * 0.14);

    if (!isPlayer && size > 28) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = `bold ${Math.max(10, Math.floor(size * 0.13))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(label, 0, -h * 1.22);
    }

    ctx.restore();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

openMainMenu();
gameLoop();
