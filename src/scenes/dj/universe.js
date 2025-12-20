// Scene: DJ Universe (Nova)
// 太陽・恒星のような爆発的ビジュアル

export const DJUniverse = {
	name: "DJ: Universe",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// 星雲のような背景
		pg.imageMode(CORNER);
		pg.noStroke();
		// 重なり合う円で星雲をシミュレート
		for (let i = 0; i < 5; i++) {
			pg.fill(50 + i * 20, 0, 100 + i * 20, 10);
			let s = 800 + Math.sin(t + i) * 100;
			pg.ellipse(0, 0, s, s);
		}

		// 太陽 / 新星 (Nova)
		let bass = audio.energy.bass;
		let r = 200 + bass; // 低音でサイズ変化

		pg.noStroke();

		// 外側の光彩 (Outer Glow)
		pg.fill(255, 100, 0, 50);
		pg.ellipse(0, 0, r * 1.5);

		// 中心核 (Inner Core)
		pg.fill(255, 200, 100);
		pg.ellipse(0, 0, r);

		// 光線 (Rays)
		pg.stroke(255, 200, 0, 100);
		pg.strokeWeight(2);
		let rayCount = 20;
		for (let i = 0; i < rayCount; i++) {
			pg.push();
			pg.rotate(t * 0.2 + (TWO_PI / rayCount) * i);
			// スペクトラムに応じて光線の長さが変化
			let len = 300 + audio.spectrum[i * 2];
			pg.line(0, 0, len, 0);
			pg.pop();
		}

		pg.pop();
	}
};
