// FX: Noise
// sketch.js から移植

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
