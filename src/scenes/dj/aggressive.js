// Scene: DJ Aggressive (Spike)
// 棘 (Spike) をイメージした攻撃的な表現

export const DJAggressive = {
	name: "DJ: Aggressive",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		if (audio.beat.kick) {
			pg.background(50, 0, 0); // キック時に赤くフラッシュ
			pg.translate(random(-10, 10), random(-10, 10)); // 画面振動
		} else {
			// pg.background(0); // Layer 1 (Back) を表示するためクリアなし
		}

		pg.stroke(255, 0, 0);
		pg.noFill();
		pg.strokeWeight(5); // 2 -> 5

		// 棘の生えた球体を描画
		let radius = 400 + audio.energy.bass * 1.5; // 低音でサイズ変化 (150 -> 400)
		let spikes = 12;


		pg.push();
		// pg.rotateY(t * 2); // 3D回転削除
		pg.rotate(t); // rotateZ -> rotate

		pg.beginShape();
		// 周囲に頂点を配置し、スペクトラムに応じて突起を作る
		for (let i = 0; i < TWO_PI; i += 0.1) {
			let r = radius + (audio.spectrum[Math.floor(i * 10) % 255] || 0) * 1.5; // スペクトラムの影響も増幅
			let x = r * cos(i);
			let y = r * sin(i);
			pg.vertex(x, y);
		}
		pg.endShape(CLOSE);

		// 十字のライン (照準のような演出)
		// 画面いっぱいまで伸ばす
		const crossLen = 1000;
		pg.line(-crossLen, -crossLen, crossLen, crossLen);
		pg.line(crossLen, -crossLen, -crossLen, crossLen);

		pg.pop();
		pg.pop();
	}
};
