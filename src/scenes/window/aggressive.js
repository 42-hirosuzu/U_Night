// Scene: Window Aggressive (Strobe)
// 激しいストロボと赤

export const WindowAggressive = {
	name: "Window: Aggressive",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.background(0);

		// Strobe on High Energy
		if (audio.energy.treble > 150 && frameCount % 4 === 0) {
			pg.background(255); // White Flash
		}

		// Red Bars
		pg.noStroke();
		pg.fill(255, 0, 0);
		let count = 10;
		let w = pg.width / count;

		for (let i = 0; i < count; i++) {
			let h = map(audio.spectrum[i * 5], 0, 255, 10, pg.height);
			if (i % 2 === 0) {
				pg.rectMode(CORNER);
				pg.rect(-pg.width / 2 + i * w, -h / 2, w - 10, h);
			}
		}

		// Random Glitch Lines
		if (audio.beat.snare) {
			pg.stroke(255);
			pg.strokeWeight(5);
			pg.line(-pg.width / 2, random(-100, 100), pg.width / 2, random(-100, 100));
		}

		pg.pop();
	}
};
