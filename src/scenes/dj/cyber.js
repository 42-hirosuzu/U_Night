// Scene: DJ Cyber (Wireframe Grid)
// 3Dグリッドと幾何学図形

export const DJCyber = {
	name: "DJ: Cyber",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.background(0); // Clear clean for wireframe

		pg.stroke(0, 255, 100);
		pg.strokeWeight(1);
		pg.noFill();

		// Moving Grid Floor
		pg.push();
		pg.rotateX(PI / 3);
		pg.translate(0, -200 + (t * 50) % 100); // Moving scrolling effect

		let gridSize = 1000;
		let step = 50;
		for (let x = -gridSize; x <= gridSize; x += step) {
			pg.line(x, -gridSize, x, gridSize);
		}
		for (let z = -gridSize; z <= gridSize; z += step) {
			pg.line(-gridSize, z, gridSize, z);
		}
		pg.pop();

		// Central Wireframe Box reacting to Bass
		let size = 100 + audio.energy.bass;
		pg.push();
		pg.rotateX(t * 0.5);
		pg.rotateY(t * 0.8);
		pg.stroke(0, 255, 200);
		pg.strokeWeight(2);
		pg.box(size);
		pg.pop();

		// Rings
		pg.push();
		pg.rotateZ(t);
		pg.stroke(0, 200, 100);
		pg.ellipse(0, 0, size * 2.5, size * 2.5);
		pg.pop();

		pg.pop();
	}
};
