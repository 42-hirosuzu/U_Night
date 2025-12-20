// Scene: Wall Aggressive (Warning)
// 警告色(赤/黒)と点滅パターンによる危機的表現

export const WallAggressive = {
	name: "Wall: Aggressive",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// pg.background(0); // Layer 1 (Back) を表示するためクリアなし

		// チェッカーパターンの点滅
		let cols = 10;
		let rows = 4;
		let w = pg.width / cols;
		let h = pg.height / rows;

		pg.rectMode(CORNER);
		pg.noStroke();

		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				// 市松模様で色を変える
				if ((x + y) % 2 === 0) {
					pg.fill(20, 0, 0); // 暗い赤
				} else {
					// ノイズや低音に応じて明るい赤に点滅
					if (audio.energy.bass > 180) {
						pg.fill(255, 0, 0); // 明るい赤
					} else {
						pg.fill(0); // 黒
					}
				}
				pg.rect(-pg.width / 2 + x * w, -pg.height / 2 + y * h, w, h);
			}
		}

		// "WARNING" を模したオーバーレイ (ここでは巨大な×印)
		if (audio.energy.bass > 200) {
			pg.stroke(255);
			pg.strokeWeight(10);
			pg.line(-pg.width / 2, -pg.height / 2, pg.width / 2, pg.height / 2);
			pg.line(pg.width / 2, -pg.height / 2, -pg.width / 2, pg.height / 2);
		}

		pg.pop();
	}
};
