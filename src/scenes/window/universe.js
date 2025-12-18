// Scene: Window Universe (Starfield)
// 宇宙・星空

export const WindowUniverse = {
	name: "Window: Universe",

	init(ctx, region) {
		region.stars = [];
		for (let i = 0; i < 100; i++) {
			region.stars.push({
				x: random(-1000, 1000),
				y: random(-500, 500),
				z: random(0, 2000)
			});
		}
	},

	update(ctx, region) {
		if (!region.stars) this.init(ctx, region);
	},

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.background(0, 0, 20); // Dark Blueish Black

		pg.translate(0, 0, -500); // Move camera back
		pg.stroke(255);
		pg.strokeWeight(2);

		let speed = 20 + audio.energy.mid * 0.5;

		// Draw Stars
		if (region.stars) {
			for (let s of region.stars) {
				s.z -= speed;
				if (s.z < 1) {
					s.z = 2000;
					s.x = random(-1000, 1000);
					s.y = random(-500, 500);
				}

				let sx = map(s.x / s.z, 0, 1, 0, pg.width);
				let sy = map(s.y / s.z, 0, 1, 0, pg.height);
				let r = map(s.z, 0, 2000, 8, 0);

				pg.strokeWeight(r);
				pg.point(sx, sy);
			}
		}
		pg.pop();
	}
};
