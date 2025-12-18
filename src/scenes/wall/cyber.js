// Scene: Wall Cyber (Digital EQ)
// 横長のデジタルバー・スペクトラム

export const WallCyber = {
	name: "Wall: Cyber",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.fill(0, 50); // Trail
		pg.noStroke();
		pg.rectMode(CORNER);
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		let w = pg.width / 64;
		pg.noStroke();
		pg.rectMode(CORNER);

		// Draw Spectrum Bars
		for (let i = 0; i < 64; i++) {
			let val = audio.spectrum[i * 2] || 0;
			let h = map(val, 0, 255, 0, pg.height);

			// Color based on height
			if (val > 200) pg.fill(200, 255, 200);
			else pg.fill(0, 200, 100);

			pg.rect(-pg.width / 2 + i * w, pg.height / 2 - h, w - 2, h);

			// Reflection (Top)
			pg.fill(0, 200, 100, 50);
			pg.rect(-pg.width / 2 + i * w, -pg.height / 2, w - 2, h * 0.5);
		}

		pg.pop();
	}
};
