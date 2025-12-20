// Scene: Window Cyber (Digital EQ - Synced with Wall)
// 横長の画面を活かしたデジタルバー・スペクトラム (Wallと統一)

export const WindowCyber = {
	name: "Window: Cyber",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		pg.fill(0, 50); // 残像(Trail)用の黒
		pg.noStroke();
		pg.rectMode(CORNER);
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		let w = pg.width / 64;
		pg.noStroke();
		pg.rectMode(CORNER);

		// スペクトラムバーを描画 (64分割)
		for (let i = 0; i < 64; i++) {
			let val = audio.spectrum[i * 2] || 0;
			let h = map(val, 0, 255, 0, pg.height);

			// 高さ(音量)に応じて色変化
			if (val > 200) pg.fill(200, 255, 200); // 高音量: 薄緑
			else pg.fill(0, 200, 100); // 通常: 緑

			// 下から生やすのではなく、中央または上からなどが良いが、Wallと同じにするなら中央揃えか下揃え
			// Wallは `pg.height / 2 - h` で下揃え (中心座標系における下端は height/2)
			pg.rect(-pg.width / 2 + i * w, pg.height / 2 - h, w - 2, h);

			// 上部の反射表現 (ミラー)
			pg.fill(0, 200, 100, 50);
			pg.rect(-pg.width / 2 + i * w, -pg.height / 2, w - 2, h * 0.5);
		}

		pg.pop();
	}
};
