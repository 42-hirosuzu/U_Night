/**
 * FX: Network Connect (V Key)
 * カラフルで音に反応して大小するパーティクルネットワーク
 */

const points = [];
let isInitialized = false;

// Config
const BASE_NUM_POINTS = 80; // 4K負荷軽減のため少し調整
const BASE_DIST = 150;

export function renderNetwork(pg, spectrum, t) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);

	// 1. Initialization (Lazy)
	if (!isInitialized || points.length === 0) {
		let num = BASE_NUM_POINTS;
		// 画面サイズに応じて増やすならここで調整
		// let area = pg.width * pg.height;
		// num = ...

		for (let i = 0; i < num; i++) {
			// 3 Primary Colors: Red, Blue, Yellow
			let r = random();
			let hueVal;
			if (r < 0.33) hueVal = 0;   // Red
			else if (r < 0.66) hueVal = 240; // Blue
			else hueVal = 60;   // Yellow

			points.push({
				x: random(pg.width),
				y: random(pg.height),
				vx: random(-2, 2),
				vy: random(-2, 2),
				hue: hueVal
			});
		}
		isInitialized = true;
	}

	// Audio Reactivity
	let bass = 0;
	let mid = 0;
	if (spectrum) {
		bass = spectrum[10] || 0; // Low freq
		mid = spectrum[100] || 0;
	}

	// Params based on Audio
	// 大小する -> 半径と接続距離を変化させる
	let pointSize = map(bass, 0, 255, 2, 15);
	let connectDist = map(mid, 0, 255, BASE_DIST, BASE_DIST * 1.5);

	// 2. Update & Draw Points
	pg.noStroke();
	for (let p of points) {
		// Move
		p.x += p.vx;
		p.y += p.vy;

		// Bounce
		if (p.x < 0 || p.x > pg.width) p.vx *= -1;
		if (p.y < 0 || p.y > pg.height) p.vy *= -1;

		// Draw Point
		// Primary Colors (Static hue)
		pg.fill(p.hue, 100, 100);
		pg.ellipse(p.x, p.y, pointSize);
	}

	// 3. Draw Lines
	pg.strokeWeight(2);
	for (let i = 0; i < points.length; i++) {
		for (let j = i + 1; j < points.length; j++) {
			let p1 = points[i];
			let p2 = points[j];

			let d = dist(p1.x, p1.y, p2.x, p2.y);
			if (d < connectDist) {
				// Distance based alpha
				let alpha = map(d, 0, connectDist, 100, 0);

				// Line color: Use p1 color
				pg.stroke(p1.hue, 100, 100, alpha);
				pg.line(p1.x, p1.y, p2.x, p2.y);
			}
		}
	}

	pg.pop();
}
