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
        isNight: false
    },
    {
        id: 'noon',
        name: "Abed",
        skyTop: "#0284c7",
        skyMid: "#38bdf8",
        skyBot: "#bae6fd",
        sunColor: "#ffffff",
        sunY: 0.28,
        isNight: false
    },
    {
        id: 'night',
        name: "Tun",
        skyTop: "#020617",
        skyMid: "#0f172a",
        skyBot: "#1e1b4b",
        sunColor: "#f8fafc",
        sunY: 0.35,
        isNight: true
    }
];

// 200 ta Bosqich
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
const TRACK_LIMIT = 1.05; // Trassa chetidagi to'siq chegarasi (mashina bundan tashqariga chiqmaydi)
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

// Trassa vizuali burilishi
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

    // 1. O'yinchi harakati — mashina o'zidan o'zi burilmaydi va yon to'siqlardan tashqariga chiqmaydi!
    if (!player.finished) {
        if (keys.up) player.speed += currentCar.accel;
        else if (keys.down) player.speed -= currentCar.accel * 1.8;
        else player.speed *= 0.986;

        if (player.speed > currentCar.maxSpeed) player.speed = currentCar.maxSpeed;
        if (player.speed < 0) player.speed = 0;

        // Mashina o'zidan o'zi burilmaydi: faqat Chap (A / ◀) yoki O'ng (D / ▶) bosilganda harakatlanadi
        const turnSpeed = player.speed > 5 ? currentCar.handling : currentCar.handling * 0.45;
        if (keys.left) player.x -= turnSpeed;
        if (keys.right) player.x += turnSpeed;

        // Trassa yonidagi himoya to'siqlari (Guardrail) — mashinani trassadan chiqarmaydi
        if (player.x < -TRACK_LIMIT) {
            player.x = -TRACK_LIMIT;
            player.speed *= 0.98;
        }
        if (player.x > TRACK_LIMIT) {
            player.x = TRACK_LIMIT;
            player.speed *= 0.98;
        }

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

    // 2. Robot poygachilar (ular ham yon to'siqlardan tashqariga chiqmaydi)
    const allRacers = [player, ...robots];
    robots.forEach(bot => {
        if (!bot.finished) {
            bot.speed += bot.accel * (0.85 + Math.random() * 0.2);
            if (bot.speed > bot.maxSpeed) bot.speed = bot.maxSpeed;

            if (Math.random() < 0.01) {
                bot.targetX = (Math.random() * 1.6) - 0.8;
            }
            bot.x += (bot.targetX - bot.x) * 0.025;
            if (bot.x < -TRACK_LIMIT) bot.x = -TRACK_LIMIT;
            if (bot.x > TRACK_LIMIT) bot.x = TRACK_LIMIT;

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

    // 3. Mashinalararo to'qnashuv (to'siqdan tashqariga itarib yubormaydi)
    for (let i = 0; i < allRacers.length; i++) {
        for (let j = i + 1; j < allRacers.length; j++) {
            const a = allRacers[i], b = allRacers[j];
            if (Math.abs(a.z - b.z) < 11 && Math.abs(a.x - b.x) < 0.32) {
                if (a.x < b.x) { a.x -= 0.03; b.x += 0.03; }
                else { a.x += 0.03; b.x -= 0.03; }
                a.x = Math.max(-TRACK_LIMIT, Math.min(TRACK_LIMIT, a.x));
                b.x = Math.max(-TRACK_LIMIT, Math.min(TRACK_LIMIT, b.x));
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
            ctx.lineTo(px + pw * 0.5,
