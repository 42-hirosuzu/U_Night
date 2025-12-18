// FX: Ripple & Wide Colorful Visuals
// sketch.js から移植 + Optimized

export function renderWideColorfulVisual(pg, spectrum, t) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	let len = spectrum.length;
	// Optimization: Reduce range significantly. High frequencies often just add noise/load.
	let range = len / 4;

	let i = 0;
	while (i < range) {
		let val = spectrum[i];

		// Optimization: Increase base step size (4 -> 8)
		// Loud sounds (val high) will still have large steps.
		let dynamicStep = 8 + floor(val / 6);

		// Optimization: Raise threshold (20 -> 30)
		if (val < 30) {
			i += 8; // Skip faster
			continue;
		}

		// X座標: 中心から外側へ広がるようにマッピング
		let xOffset = map(i, 0, range, 0, pg.width / 2);

		// Y座標
		let yOffset = map(val, 0, 255, 0, pg.height / 2);
		let y = sin(t * 1.5 + i * 0.1) * (pg.height * 0.05) + (i % 2 === 0 ? -1 : 1) * yOffset * 0.2;

		// サイズ
		let r = map(val, 0, 255, 10, 150);

		// 色
		let hue = (map(i, 0, range, 180, 360) + t * 20) % 360;

		// 左右対称に描画
		drawRipple(pg, -xOffset, y, r, hue, val);
		if (xOffset > 0) {
			drawRipple(pg, xOffset, y, r, hue, val);
		}

		// 次のインデックスへ進む
		i += dynamicStep;
	}
	pg.pop();
}

function drawRipple(pg, x, y, r, hue, energy) {
	pg.push();
	pg.translate(x, y);

	// 1. 中心（コア）
	pg.noStroke();
	pg.fill(hue, 90, 100, 40);
	pg.ellipse(0, 0, r * 0.4);

	if (energy > 100) {
		pg.fill(hue, 60, 100, 80);
		pg.ellipse(0, 0, r * 0.15);
	}

	// 2. 波紋 (リング)
	pg.noFill();
	pg.strokeWeight(2);

	let rings = 3;
	if (energy > 150) rings = 5;

	for (let i = 1; i <= rings; i++) {
		let alpha = map(i, 1, rings, 80, 0);
		pg.stroke(hue, 90, 100, alpha);
		let ringR = r * 0.4 + (r * 0.6 * i);
		pg.ellipse(0, 0, ringR, ringR);
	}

	pg.pop();
}
