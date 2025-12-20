// Scene: Window Aggressive (Strobe)
// 激しいストロボと赤色のバーによる攻撃的な表現

export const WindowAggressive = {
	name: "Window: Aggressive",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// Layer 1 (Back) を表示するため、ここでは背景クリアしない

		// 高周波エネルギーが強い時にストロボ (白フラッシュ)
		// 4フレームに1回の頻度で間引く
		if (audio.energy.treble > 150 && frameCount % 4 === 0) {
			pg.background(255);
		}

		// 赤いバーの描画
		pg.noStroke();
		pg.fill(255, 0, 0);
		let count = 10;
		let w = pg.width / count;

		for (let i = 0; i < count; i++) {
			// スペクトラムに合わせて高さを変化
			let h = map(audio.spectrum[i * 5], 0, 255, 10, pg.height);
			if (i % 2 === 0) {
				pg.rectMode(CORNER);
				pg.rect(-pg.width / 2 + i * w, -h / 2, w - 10, h);
			}
		}

		// スネアドラムに合わせてランダムなグリッチラインを描画
		if (audio.beat.snare) {
			pg.stroke(255);
			pg.strokeWeight(5);
			pg.line(-pg.width / 2, random(-100, 100), pg.width / 2, random(-100, 100));
		}

		pg.pop();
	}
};
