// Scene: Wall Universe (Nebula)
// 揺らめく波

export const WallUniverse = {
	name: "Wall: Universe",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// Deep Space BG
		pg.background(10, 0, 30);

		pg.noFill();
		pg.strokeWeight(2);

		// Sin Waves representing Nebula threads
		for (let y = -200; y <= 200; y += 20) {
			pg.beginShape();
			let c = map(y, -200, 200, 100, 255);
			pg.stroke(c, 100, 255, 150);

			for (let x = -pg.width / 2; x <= pg.width / 2; x += 50) {
				let angle = x * 0.01 + t + y * 0.05;
				let h = sin(angle) * (50 + audio.energy.treble * 0.5);
				pg.curveVertex(x, y + h);
			}
			pg.endShape();
		}

		pg.pop();
	}
};
