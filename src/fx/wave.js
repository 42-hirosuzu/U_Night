// FX: Wave and Particles
// 波形と粒子の描画エフェクト

let l = 400; // 波の長さ
let size = 0.5;

/**
 * ランダムガウス粒子を描画 (重複機能だが、個別にインポート可能なように定義)
 * @param {p5.Graphics} pg
 */
export function drawRandomGauss(pg) {
	pg.push();
	pg.noStroke();
	pg.fill(200, 255, 200, 50);

	for (let i = 0; i < 3; i++) {
		let x = randomGaussian(0, pg.width / 6);
		let y = randomGaussian(0, pg.height / 6);
		let r = random(5, 15);
		pg.ellipse(x, y, r, r);
	}
	pg.pop();
}

/**
 * 曲線波形を描画 (Shapes.jsと同様のロジック)
 * @param {p5.Graphics} pg
 * @param {Array} spectrum
 */
export function renderTheWave(pg, spectrum) {
	pg.noFill();
	pg.push();
	pg.rotate(frameCount * 0.001);

	let z = (frameCount % 500) / 500;
	for (let i = 0; i < 6; i++) {
		let n = floor(random(1, 3)) * random([-1, 1]);
		let h = random(5, l / 6);
		h *= -sq(2 * z - 1) + 1;
		pg.stroke(i * 100, 80);
		pg.strokeWeight(i);
		let val = spectrum[i] || 0;
		renderMakeWave(pg, n, val * size, val / 100);
	}
	pg.pop();
}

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

let rectx, recty;
/**
 * 矩形描画
 * @param {p5.Graphics} pg
 */
export function renderRects(pg) {
	pg.fill(255);
	if (frameCount % 14 == 0) {
		rectx = random(-pg.height * 0.3, pg.height * 0.3);
		recty = random(-pg.height * 0.3, pg.height * 0.3);
	}

	pg.push();
	if (rectx != undefined) {
		pg.rect(rectx, recty, pg.width * 0.02, pg.height * 0.1);
		pg.rect(
			0.2 * pg.width * cos(rectx),
			0.2 * pg.width * sin(rectx),
			pg.width * 0.1 + pg.width * 0.3 * sin(recty),
			pg.width * 0.1
		);
	}
	pg.pop();
}
