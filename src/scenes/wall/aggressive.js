// Scene: Wall Aggressive (Warning)
// 警告色

export const WallAggressive = {
	name: "Wall: Aggressive",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.background(0); // Clear

		// Checker pattern that flashes
		let cols = 10;
		let rows = 4;
		let w = pg.width / cols;
		let h = pg.height / rows;

		pg.rectMode(CORNER);
		pg.noStroke();

		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				// Flash specific blocks based on noise
				if ((x + y) % 2 === 0) {
					pg.fill(20, 0, 0); // Dark Red
				} else {
					if (audio.energy.bass > 180) {
						pg.fill(255, 0, 0); // Bright Red
					} else {
						pg.fill(0);
					}
				}
				pg.rect(-pg.width / 2 + x * w, -pg.height / 2 + y * h, w, h);
			}
		}

		// Overlay Text "WARNING" (Abstracted as bars if font not loaded, assume shapes)
		// Just big X
		if (audio.energy.bass > 200) {
			pg.stroke(255);
			pg.strokeWeight(10);
			pg.line(-pg.width / 2, -pg.height / 2, pg.width / 2, pg.height / 2);
			pg.line(pg.width / 2, -pg.height / 2, -pg.width / 2, pg.height / 2);
		}

		pg.pop();
	}
};
