// Scene: DJ Aggressive (Spike)
// 棘

export const DJAggressive = {
	name: "DJ: Aggressive",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		if (audio.beat.kick) {
			pg.background(50, 0, 0); // Red flash background
			pg.translate(random(-10, 10), random(-10, 10)); // Shake
		} else {
			pg.background(0);
		}

		pg.stroke(255, 0, 0);
		pg.noFill();
		pg.strokeWeight(2);

		// Spike Sphere
		let radius = 150 + audio.energy.bass * 0.5;
		let spikes = 12;

		pg.push();
		pg.rotateY(t * 2);
		pg.rotateZ(t);

		pg.beginShape();
		for (let i = 0; i < TWO_PI; i += 0.1) {
			let r = radius + (audio.spectrum[Math.floor(i * 10) % 255] || 0);
			let x = r * cos(i);
			let y = r * sin(i);
			pg.vertex(x, y);
		}
		pg.endShape(CLOSE);

		// Cross lines
		pg.line(-300, -300, 300, 300);
		pg.line(300, -300, -300, 300);

		pg.pop();
		pg.pop();
	}
};
