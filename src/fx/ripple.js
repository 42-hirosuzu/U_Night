// FX: Ripple & Wide Colorful Visuals
// 波紋と広がるカラフルなビジュアル (最適化済み)

/**
 * バブルウェーブ (Wide Symmetrical): 中心から横に広がる波紋
 * User's preferred visual style
 * @param {p5.Graphics} pg 
 * @param {Array} spectrum 
 * @param {number} t 
 */
/**
 * バブルウェーブ (Wide Symmetrical): 中心から横に広がる波紋
 * User's preferred visual style (Full Screen, Dynamic, Noise)
 * @param {p5.Graphics} pg 
 * @param {Array} spectrum 
 * @param {number} t 
 */
export function renderBubbleWave(pg, spectrum, t) {
	pg.push();
	pg.blendMode(ADD); // Restore Glowing Look
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	// 1. Floating Circles (Full Screen Dynamic)
	let tFlow = t * 1.5; // Very Fast
	for (let j = 0; j < 20; j++) { // More particles
		pg.push();
		let rnd = (j * 9301 + 49297) % 233280;
		let sizeBase = (rnd % 100) + 20; // REDUCED: Smaller particles (was % 200 + 50)
		let hueBase = (rnd % 360);
		// Wider vertical range
		let yBase = ((rnd % 1000) / 1000.0) * pg.height * 1.5;
		let flowDir = (j % 2 === 0) ? 1 : -1;

		let cycle = (tFlow + j * 0.1) % 1.0;
		let x;
		if (flowDir === 1) {
			x = map(cycle, 0, 1, -pg.width * 1.0, pg.width * 1.0);
		} else {
			x = map(cycle, 0, 1, pg.width * 1.0, -pg.width * 1.0);
		}

		// Massive vertical sine movement
		let y = sin(t * 3.0 + j) * 300 + yBase * ((j % 3) - 1);

		// Strong Noise
		let nX = noise(t * 1.0, j) * 300 - 150;
		let nY = noise(j, t * 1.0) * 300 - 150;

		pg.fill((hueBase + t * 50) % 360, 70, 100, 50);
		pg.ellipse(x + nX, y + nY, sizeBase);
		pg.pop();
	}

	let len = spectrum.length;
	let range = len / 2;

	// 2. Central Wave (Giant & Noisy)
	for (let i = 0; i < range;) {
		let val = spectrum[i];
		let dynamicStep = 3 + Math.floor(val / 8);

		// Lower threshold for more activity even when quiet
		if (val < 2) {
			i += 4;
			continue;
		}

		// Full Screen Width
		let xOffset = map(i, 0, range, 0, pg.width * 1.2);

		// Extreme Amplitude (can go off screen)
		// Minimum amplitude boost for quiet parts (base 200)
		let yAmp = map(val, 0, 255, 50, pg.height * 0.8); // REDUCED: Amplitude (was 1.2)
		let y = sin(t * 4.0 + i * 0.05) * yAmp;

		// Strong Noise on Wave Position
		let noiseVal = noise(t * 3.0, i * 0.2);
		let noiseY = map(noiseVal, 0, 1, -200, 200);
		y += noiseY;

		// Giant Size
		let r = map(val, 0, 255, 30, 250); // REDUCED: Max Bubble Size (was 600)
		if (val > 200) r *= 1.2;

		// Color
		let hue = (map(i, 0, range, 0, 720) + t * 80) % 360;

		// Noise Jitter
		let jitter = random(-30, 30);

		drawRipple(pg, -xOffset, y + jitter, r, hue, val);
		if (xOffset > 0) {
			drawRipple(pg, xOffset, y + jitter, r, hue, val);
		}

		i += dynamicStep;
	}
	pg.pop();
}

/**
 * スペクトラムに基づいて広がる波紋を描画 (Legacy/Backup)
 * @param {p5.Graphics} pg 描画対象
 * @param {Array} spectrum 周波数スペクトラム配列
 * @param {number} t 時間
 */
export function renderWideColorfulVisual(pg, spectrum, t) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	let len = spectrum.length;
	let range = len / 4; // 256

	// 安全策: forループで回数制限
	for (let i = 0; i < range; i += 4) {
		let val = spectrum[i];

		if (val < 2) continue;

		// X座標: 中心から外側へ広がるようにマッピング
		let xOffset = map(i, 0, range, 0, pg.width / 2);

		// Y座標
		let yOffset = map(val, 0, 255, 0, pg.height / 2);
		let y = sin(t * 1.5 + i * 0.1) * (pg.height * 0.05) + (i % 2 === 0 ? -1 : 1) * yOffset * 0.2;

		// サイズ (4K対応)
		let r = map(val, 0, 255, 20, 400); // 最小サイズも確保

		// 色
		let hue = (map(i, 0, range, 0, 720) + t * 50) % 360;

		// 左右対称に描画
		drawRipple(pg, -xOffset, y, r, hue, val);
		if (xOffset > 0) {
			drawRipple(pg, xOffset, y, r, hue, val);
		}
	}
	pg.pop();
}

/**
 * 個別の波紋を描画するヘルパー (軽量版)
 */

/**
 * Intense Bubble Wave (O Key)
 * 激しく動くバブルウェーブ
 */
export function renderIntenseBubbles(pg, spectrum, t) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	// Very fast chaotic background
	let tFast = t * 2.0;
	for (let j = 0; j < 20; j++) {
		pg.push();
		let rnd = (j * 12345 + 6789) % 10000;
		let size = (rnd % 150) + 50;
		let hue = (rnd % 360) + tFast * 100;

		let x = map(sin(tFast + j), -1, 1, -pg.width * 0.8, pg.width * 0.8);
		let y = map(cos(tFast * 1.5 + j), -1, 1, -pg.height * 0.5, pg.height * 0.5);

		pg.fill(hue % 360, 80, 100, 60);
		pg.ellipse(x, y, size);
		pg.pop();
	}

	let len = spectrum.length;
	let range = len / 3;

	// Intense Central Wave
	for (let i = 0; i < range; i += 2) { // Dense
		let val = spectrum[i];
		if (val < 10) continue;

		let xOffset = map(i, 0, range, 0, pg.width * 0.8);

		// Extreme vertical movement
		let yAmp = map(val, 0, 255, 50, pg.height * 0.8);
		let y = sin(t * 10.0 + i * 0.2) * yAmp; // Fast wave

		let r = map(val, 0, 255, 20, 500); // Huge circles

		let hue = (i * 20 + t * 500) % 360; // Fast color cycle

		// Shake
		let shake = random(-20, 20);

		drawRipple(pg, -xOffset + shake, y + shake, r, hue, val);
		if (xOffset > 0) {
			drawRipple(pg, xOffset + shake, y + shake, r, hue, val);
		}
	}
	pg.pop();
}

function drawRipple(pg, x, y, r, hue, energy, optimized = false) {
	pg.push();
	pg.translate(x, y);

	// Core
	pg.noStroke();
	pg.fill(hue, 80, 100, 50);
	pg.ellipse(0, 0, r * 0.5);

	// Core Bright
	if (energy > 120) {
		pg.fill(hue, 0, 100, 100);
		pg.ellipse(0, 0, r * 0.2);
	}

	// Rings (Optimized: Max 3 rings)
	pg.noFill();
	pg.strokeWeight(optimized ? 4 : 8);

	let rings = 3;
	if (optimized && energy < 200) rings = 2; // Reduce rings for optimization
	if (!optimized && energy > 180) rings = 5; // Maintain legacy behavior

	for (let i = 1; i <= rings; i++) {
		let alpha = map(i, 1, rings, 100, 30);
		pg.stroke(hue, 90, 100, alpha);
		let ringR = r * 0.5 + (r * 0.3 * i);
		pg.ellipse(0, 0, ringR, ringR);
	}

	pg.pop();
}
