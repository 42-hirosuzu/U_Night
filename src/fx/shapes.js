// FX: Shapes (Wave, Rects, Pulse)
// 幾何学図形エフェクト (波、矩形、パルス)

let l = 1200; // 波の長さパラメータ 400->1200
let size = 1.0; // 0.5 -> 1.0
let rectx, recty; // 矩形の位置を保持

/**
 * 中心で脈動する円を描画
 * @param {p5.Graphics} pg 描画対象
 * @param {Array} spectrum スペクトラム
 */
export function renderCenterPulse(pg, spectrum) {
	pg.push();
	pg.noFill();
	pg.strokeWeight(3); // 1 -> 3
	pg.stroke(255);

	// pg.scale(0.5); // 4K用にスケールダウン解除

	// 特定の周波数帯域のエネルギーを取得
	let beat = spectrum[125] || 0;
	let bass = spectrum[30] || 0;

	// 音に合わせてサイズ変化
	pg.ellipse(beat * 0.05, 0, pg.height * 1.0);
	pg.ellipse(0, beat * 0.05, pg.height * 1.0);
	pg.ellipse(-bass * 0.05, 0, pg.height * 1.0);
	pg.ellipse(0, -bass * 0.05, pg.height * 1.0);
	pg.ellipse(0, 0, pg.height * 1.0);

	// ゆっくり回転
	pg.rotate(frameCount * 0.01);
	pg.pop();
}

/**
 * 複合シェイプ描画 (波または矩形)
 * 音の中域エネルギーに応じて描画内容を切り替える
 * @param {p5.Graphics} pg 描画対象
 * @param {Array} spectrum スペクトラム
 */
export function renderShapes(pg, spectrum) {
	let mid = spectrum[50] || 0;
	pg.push();
	// pg.scale(0.5); // 4K用にスケールダウン解除

	if (mid > 90) {
		renderTheWave(pg, spectrum);
	} else if (mid > 40 && mid < 60) {
		renderRects(pg);
	}
	pg.pop();
}

/**
 * 曲線波形を描画
 */
function renderTheWave(pg, spectrum) {
	pg.noFill();
	pg.push();
	pg.rotate(frameCount * 0.001);

	let z = (frameCount % 500) / 500;
	for (let i = 0; i < 6; i++) {
		let n = floor(random(1, 3)) * random([-1, 1]); // 波の数
		let h = random(5, l / 6); // 高さ
		h *= -sq(2 * z - 1) + 1; // 減衰関数

		pg.stroke(i * 100, 160); // alpha 80 -> 160 (Contrast)
		pg.strokeWeight(i * 2); // default -> i * 2

		let val = spectrum[i] || 0;
		renderMakeWave(pg, n, val * size, val / 100);
	}
	pg.pop();
}

/**
 * 波形を実際に頂点で描画する
 */
function renderMakeWave(pg, n, h, sp) {
	pg.push();
	let t = (TWO_PI * (frameCount % 500)) / 500;
	pg.beginShape();
	for (let x = -l / 2; x < l / 2; x++) {
		let z = map(x, -l / 2, l / 2, 0, 1);
		let alpha = -sq(2 * z - 1) + 1;
		let off = sin((n * TWO_PI * (x + l / 2)) / l + sp * t) * h * alpha;
		pg.curveVertex(x, off);
	}
	pg.endShape();
	pg.pop();
}

/**
 * ランダムに矩形を描画
 */
function renderRects(pg) {
	pg.fill(255);

	// 低頻度で位置を更新
	if (frameCount % 14 == 0) {
		rectx = random(-pg.height * 0.3, pg.height * 0.3);
		recty = random(-pg.height * 0.3, pg.height * 0.3);
	}

	pg.push();
	if (rectx != undefined) {
		pg.rect(rectx, recty, pg.width * 0.02, pg.height * 0.1);

		// 複雑な幾何学形状
		pg.rect(
			0.2 * pg.width * cos(rectx),
			0.2 * pg.width * sin(rectx),
			pg.width * 0.1 + pg.width * 0.3 * sin(recty),
			pg.width * 0.1
		);
	}
	pg.pop();
}
