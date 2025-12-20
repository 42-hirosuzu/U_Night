// FX: Overlay (Vocal colors, etc.)
// オーバーレイエフェクト (ボーカルに反応する色変化など)

/**
 * ボーカル帯域に反応して画面色を変化させる
 * @param {p5.Graphics} pg 描画対象
 * @param {Object} ctx グローバルコンテキスト(audio含む)
 */
export function drawVocalOverlay(pg, ctx) {
	const { energy, centroid } = ctx.audio;
	// ボーカルは主に中音域 (mid)
	let vocalEnergy = energy.mid;

	// エネルギーが閾値を超えたら発動
	// 小さい音でも反応するように閾値を下げる (100 -> 20)
	if (vocalEnergy > 20) {
		pg.push();
		pg.colorMode(HSB, 360, 100, 100, 100);
		pg.noStroke();

		// 重心を色相（Hue）にマッピング
		let hueVal = map(centroid, 500, 5000, 0, 360);
		let constrainedHue = constrain(hueVal, 0, 360);

		// 画面全体に薄く色を重ねる
		pg.fill(constrainedHue, 80, 100, 20);
		pg.rectMode(CENTER);
		// Note: pgはWEBGLモード(center origin)なのでこれで全体を覆える
		pg.rect(0, 0, pg.width, pg.height);

		pg.pop();
	}
}

/**
 * キック(低音)に反応して画面をフラッシュさせる
 * @param {p5.Graphics} pg 描画対象
 * @param {Object} ctx グローバルコンテキスト
 */
export function flashOnKick(pg, ctx) {
	const { energy } = ctx.audio;
	let bassEnergy = energy.bass;

	if (bassEnergy > 200) {
		pg.push();
		pg.noStroke();
		let alpha = map(bassEnergy, 200, 255, 50, 200);
		pg.fill(255, alpha);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);
		pg.pop();
	}
}
