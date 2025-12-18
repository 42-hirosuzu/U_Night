// FX: Overlay (Vocal colors, etc.)
// sketch.js から移植

export function drawVocalOverlay(pg, ctx) {
	const { energy, centroid } = ctx.audio;
	// ボーカルは主に中音域 (mid)
	let vocalEnergy = energy.mid;

	if (vocalEnergy > 100) {
		pg.push();
		pg.colorMode(HSB, 360, 100, 100, 100);
		pg.noStroke();

		// 重心を色相（Hue）にマッピング
		let hueVal = map(centroid, 500, 5000, 0, 360);
		let constrainedHue = constrain(hueVal, 0, 360);

		// 画面全体に薄く色を重ねる
		pg.fill(constrainedHue, 80, 100, 20);
		pg.rectMode(CENTER);
		// Note: pgはWEBGLでcenter originなのでこれで全体覆う
		pg.rect(0, 0, pg.width, pg.height);

		pg.pop();
	}
}

export function flashOnKick(pg, ctx) {
	const { energy } = ctx.audio;
	let bassEnergy = energy.bass;

	if (bassEnergy > 200) {
		pg.push();
		pg.noStroke();
		let alpha = map(bassEnergy, 200, 255, 50, 200);
		pg.fill(255, alpha);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);
		pg.pop();
	}
}
