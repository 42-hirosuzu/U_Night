// FX: Random Noise & Gauss
// ランダムなノイズや粒子を生成するエフェクト

/**
 * ランダムノイズ (グリッチ) を描画
 * 画面上のランダムな矩形領域に白いノイズを重ねる
 * @param {p5.Graphics} pg 描画対象
 */
export function drawRandomNoise(pg) {
	// 5%の確率でノイズ発生
	if (random(1) < 0.05) {
		pg.push();
		pg.noStroke();
		pg.fill(255, 150); // 白いノイズ

		// ランダムな位置にランダムな大きさの帯を描く
		let h = random(1, 10);
		let w = random(pg.width * 0.1, pg.width);
		let y = random(-pg.height / 2, pg.height / 2);
		let x = random(-pg.width / 2, pg.width / 2);

		pg.rectMode(CENTER);
		pg.rect(x, y, w, h);
		pg.pop();
	}
}

/**
 * ランダムガウス粒子を描画
 * randomGaussian() を使用して中心に密集する光の粒子を生成する
 * @param {p5.Graphics} pg 描画対象
 */
export function drawRandomGauss(pg) {
	pg.push();
	pg.noStroke();
	pg.fill(200, 255, 200, 50); // 薄い緑色で神秘的な雰囲気

	// 毎フレーム数個生成
	for (let i = 0; i < 3; i++) {
		// ガウス分布（平均0, 標準偏差 width/6）
		// 中心付近に集まりやすく、たまに遠くに出る分布になる
		let x = randomGaussian(0, pg.width / 6);
		let y = randomGaussian(0, pg.height / 6);
		let r = random(5, 15);

		pg.ellipse(x, y, r, r);
	}
	pg.pop();
}
