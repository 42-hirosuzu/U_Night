// Scene: Window Cyber (Digital Rain)
// マトリックス風のデジタル表現

export const WindowCyber = {
	name: "Window: Cyber",

	init(ctx, region) {
		// Init falling characters
		region.drops = [];
		for (let i = 0; i < 50; i++) {
			region.drops.push({
				x: Math.random() * ctx.config.layout.window.width,
				y: Math.random() * ctx.config.layout.window.height,
				speed: Math.random() * 5 + 2,
				chars: "01"
			});
		}
	},

	update(ctx, region) {
		if (!region.drops) this.init(ctx, region);
	},

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// Background: Black with slight fade handled by projector trails? 
		// Cyber needs sharp contrast. Let's clear slightly or fill black alpha.
		pg.fill(0, 40);
		pg.noStroke();
		pg.rectMode(CORNER);
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		pg.fill(0, 255, 100); // Neon Green
		pg.textSize(30);
		pg.textFont('monospace');
		pg.textAlign(CENTER);

		// Update and draw drops
		if (region.drops) {
			for (let d of region.drops) {
				pg.text(Math.random() > 0.5 ? "1" : "0", d.x - pg.width / 2, d.y - pg.height / 2);
				d.y += d.speed * (1 + audio.energy.mid / 100); // Faster with music
				if (d.y > pg.height) d.y = 0;
			}
		}

		// Glitch effect on Beat
		if (audio.beat.kick) {
			pg.fill(255);
			pg.rect(random(-pg.width / 2, pg.width / 2), random(-pg.height / 2, pg.height / 2), pg.width, 5);
		}

		pg.pop();
	}
};
