// Background Registry
// Layer 1: The foundation visual

export const BackRegistry = {
	black: {
		name: "Black",
		render(pg, ctx) {
			pg.push();
			pg.background(0);
			pg.pop();
		}
	},
	blue_grad: {
		name: "Blue Grad",
		render(pg, ctx) {
			pg.push();
			// Simple linear gradient
			pg.noStroke();
			for (let y = 0; y <= pg.height; y += 10) {
				let inter = map(y, 0, pg.height, 0, 1);
				let c = lerpColor(color(0, 0, 50), color(0, 50, 100), inter);
				pg.fill(c);
				pg.rectMode(CORNER);
				pg.rect(-pg.width / 2, -pg.height / 2 + y, pg.width, 10);
			}
			pg.pop();
		}
	},
	red_grad: {
		name: "Red Grad",
		render(pg, ctx) {
			pg.push();
			pg.noStroke();
			let c1 = color(50, 0, 0);
			let c2 = color(100, 0, 0);
			pg.fill(c1);
			pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);
			// Radial light
			pg.fill(c2);
			pg.ellipse(0, 0, pg.width, pg.height);
			pg.pop();
		}
	},
	grid: {
		name: "Retro Grid",
		render(pg, ctx) {
			pg.push();
			pg.background(20, 0, 20); // Dark Purple base
			pg.stroke(0, 255, 200, 50);
			pg.strokeWeight(1);

			// Moving floor grid
			let t = ctx.time;
			pg.rotateX(PI / 3);
			pg.translate(0, -100 + (t * 50) % 100);

			for (let x = -1000; x < 1000; x += 100) {
				pg.line(x, -1000, x, 1000);
			}
			for (let z = -1000; z < 1000; z += 100) {
				pg.line(-1000, z, 1000, z);
			}
			pg.pop();
		}
	}
};
