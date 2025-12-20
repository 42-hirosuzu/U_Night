// Scene: Wall Cyber (Digital EQ)
// 横長の画面を活かしたデジタルバー・スペクトラム

export const WallCyber = {
	name: "Wall: Cyber",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.colorMode(HSB, 360, 100, 100, 100);
		pg.blendMode(BLEND);

		// 1. Dark Background with slight trail
		pg.fill(0, 0, 0, 40);
		pg.noStroke();
		pg.rectMode(CORNER);
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		// 2. Neon Bars (Symmetrical)
		pg.blendMode(ADD); // Glow effect
		let bars = 64;
		let w = pg.width / bars;

		for (let i = 0; i < bars / 2; i++) {
			// Center outwards index
			// We map 0..31 to spectrum indices
			let specIdx = Math.floor(map(i, 0, bars / 2, 0, 40)); // Focus on bass/mid
			let val = audio.spectrum[specIdx] || 0;

			// Dynamic Height
			let h = map(val, 0, 255, 10, pg.height * 0.8);
			// Add noise to height for "digital" feel
			h *= noise(t * 5 + i) * 0.5 + 0.8;

			// Color: Cyber Gradient (Cyan -> Pink)
			let hue = (t * 50 + i * 5) % 360;
			// Glitch color shift on loud beat
			if (val > 200 && random() < 0.2) hue = (hue + 180) % 360;

			pg.fill(hue, 90, 100, 80);
			pg.noStroke();

			// Draw Left and Right (Mirrored)
			let xRight = i * w;
			let xLeft = - (i + 1) * w;

			// Main Bar
			pg.rect(xRight, pg.height / 2 - h, w - 2, h);
			pg.rect(xLeft, pg.height / 2 - h, w - 2, h);

			// Reflection (Top side)
			pg.fill(hue, 90, 100, 30);
			pg.rect(xRight, pg.height / 2 - h - h * 0.4, w - 2, h * 0.4);
			pg.rect(xLeft, pg.height / 2 - h - h * 0.4, w - 2, h * 0.4);
		}

		// 3. Digital Glitch Lines
		if (random() < 0.3) {
			let gy = random(-pg.height / 2, pg.height / 2);
			let gh = random(2, 5);
			pg.fill(255, 200);
			pg.rect(-pg.width / 2, gy, pg.width, gh);
		}

		// 4. Floating Particles (Data Bits)
		randomSeed(Math.floor(t)); // Stable random per second
		for (let k = 0; k < 10; k++) {
			let px = random(-pg.width / 2, pg.width / 2);
			let py = random(-pg.height / 2, pg.height / 2);
			if (random() < 0.5) {
				pg.fill(180, 100, 100, 80); // Cyan
				pg.rect(px, py, 4, 4);
			}
		}

		pg.pop();
	}
};
