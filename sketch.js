
// Global variables
let mic, fft;
let size = 0.5;
let swith = true;
let l = 400; // Wave length parameter
let isAudioStarted = false; // AudioContext state

// Offscreen graphics buffers
let gWindow, gDJ, gWall;

// Variables for visuals
let px = 0, py = 0;
let rectx, recty, shapex;

function setup() {
	// 全体（1枚の出力）の解像度
	// 1920x1080 に変更 (比率は維持)
	createCanvas(1920, 1080);
	pixelDensity(1);
	frameRate(30);

	// 各プロジェクタ用の“仮想キャンバス” (解像度を半分に)
	gWindow = createGraphics(1386, 319, WEBGL); // 2773/2
	gDJ = createGraphics(785, 442, WEBGL);    // 1571/2
	gWall = createGraphics(1920, 319, WEBGL);   // 3840/2

	// Audio setup
	mic = new p5.AudioIn();
	// Don't start mic immediately, wait for user gesture
	fft = new p5.FFT();
	fft.setInput(mic);

	background(0);
}

function draw() {
	// If audio not started, show start screen on the main canvas
	if (!isAudioStarted) {
		background(0);
		fill(255);
		textSize(50); // フォントサイズも調整
		textAlign(CENTER, CENTER);
		text('Click to Start Audio', width / 2, height / 2);
		return;
	}

	const t = millis() / 1000; // 共通の時間
	let spectrum = fft.analyze();

	// --- 各キャンバスに映像を描く ------------------
	// 以前のロジック (spectrum) を渡して描画
	drawWindowVisual(gWindow, t, spectrum); // 窓用
	drawDJVisual(gDJ, t, spectrum);         // DJ用
	drawWallVisual(gWall, t, spectrum);     // 壁用

	// --- 合成（ここが会場に出ていく1枚の絵） ---
	background(0);

	// 上：窓（左上）
	image(gWindow, 0, 0);

	// 中：DJ（上から319pxの位置 = 638/2）
	image(gDJ, 0, 319);

	// 下：壁（上から761pxの位置 = (638+884)/2）
	image(gWall, 0, 761);

	// Timer logic for switching visuals (Original logic)
	if (frameCount % 120 == 0) {
		swith = !swith;
	}
}

function mousePressed() {
	if (!isAudioStarted) {
		userStartAudio();
		mic.start();
		isAudioStarted = true;
	}
}

// --- Visual Functions (Adapted for p5.Graphics) ---

// ------------------------------------------------------------------
// ★エフェクトの追加方法 / How to add effects
// ------------------------------------------------------------------
// 1. 下の「Visual Functions」エリアに新しい関数を作る
//    例: function drawMyEffect(pg, t, spectrum) { ... }
// 2. drawWindowVisual() などの描画ループ内でその関数を呼び出す
//    例: drawMyEffect(pg, t, spectrum);
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// ★使える音のデータ / Available Audio Data
// ------------------------------------------------------------------
// 1. spectrum (fft.analyze()の結果)
//    - 音の高さごとの音量（左が低音、右が高音）
//    - spectrum[i] (0〜255) で取得
//
// 2. 音量 (mic.getLevel() / spectrum全体の合計)
//    - 全体のうるささ
//
// 3. 波形 (fft.waveform())
//    - 音の波の形そのもの（オシロスコープのような線）
//
// 4. 特定の音域の強さ (fft.getEnergy("bass")など)
//    - "bass", "lowMid", "mid", "highMid", "treble" を指定可能
//
// 5. 音色/明るさ (fft.getCentroid())
//    - 音の「重心」。高い音が多ければ値が大きく、低い音が多ければ小さい
// ------------------------------------------------------------------

// --- Visual Functions (Adapted for p5.Graphics) ---

function drawWindowVisual(pg, t, spectrum) {
	pg.push();
	// 背景: 赤〜紫のグラデーション
	let c1 = color(100, 0, 0, 80);
	let c2 = color(50, 0, 50, 80);
	drawGradient(pg, c1, c2);

	// ★ここで好きなエフェクト関数を呼び出す
	renderWideColorfulVisual(pg, spectrum, t);

	// ★追加: ボーカルの声に合わせて色が変わるオーバーレイ
	drawVocalOverlay(pg);

	// ★追加: ランダムノイズ
	drawRandomNoise(pg);

	pg.pop();
}

function drawDJVisual(pg, t, spectrum) {
	pg.push();
	// 背景: 深緑〜黒のグラデーション
	let c1 = color(0, 50, 0, 80);
	let c2 = color(0, 20, 20, 80);
	drawGradient(pg, c1, c2);

	// ★追加: キックのときだけ光る
	flashOnKick(pg);

	// ★追加: ランダムガウス
	drawRandomGauss(pg);

	// Center Pulse
	pg.push();
	pg.noFill();
	pg.strokeWeight(1);
	pg.stroke(255);

	pg.scale(0.5);

	let beat = spectrum[125] || 0;
	let bass = spectrum[30] || 0;
	pg.ellipse(beat * 0.05, 0, pg.height * 1.0);
	pg.ellipse(0, beat * 0.05, pg.height * 1.0);
	pg.ellipse(-bass * 0.05, 0, pg.height * 1.0);
	pg.ellipse(0, -bass * 0.05, pg.height * 1.0);
	pg.ellipse(0, 0, pg.height * 1.0);
	pg.rotate(frameCount * 0.01);
	pg.pop();

	// Wave / Rects
	let mid = spectrum[50] || 0;
	pg.push();
	pg.scale(0.5);
	if (mid > 90) {
		renderTheWave(pg, spectrum);
	} else if (mid > 40 && mid < 60) {
		renderRects(pg);
	}
	pg.pop();

	pg.pop();
}

function drawWallVisual(pg, t, spectrum) {
	pg.push();
	// 背景: 青〜水色のグラデーション
	let c1 = color(0, 0, 100, 80);
	let c2 = color(0, 50, 100, 80);
	drawGradient(pg, c1, c2);

	// Wide Colorful Visual (Unified with Window)
	renderWideColorfulVisual(pg, spectrum, t);

	// ★追加: ボーカルの声に合わせて色が変わるオーバーレイ
	drawVocalOverlay(pg);

	// ★追加: ランダムノイズ
	drawRandomNoise(pg);

	pg.pop();
}

// --- Render Helpers (pg version) ---

// ★追加エフェクト3: ランダムノイズ
// 時々画面にノイズ（グリッチ）が走る
function drawRandomNoise(pg) {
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

// ★追加エフェクト4: ランダムガウス
// randomGaussian() を使って、中心に集まるような光の粒を発生させる
function drawRandomGauss(pg) {
	pg.push();
	pg.noStroke();
	pg.fill(200, 255, 200, 50); // 薄い緑色で神秘的に

	// 毎フレーム数個生成
	for (let i = 0; i < 3; i++) {
		// ガウス分布（平均0, 標準偏差 width/6）
		// 中心付近に集まりやすく、たまに遠くに出る
		let x = randomGaussian(0, pg.width / 6);
		let y = randomGaussian(0, pg.height / 6);
		let r = random(5, 15);

		pg.ellipse(x, y, r, r);
	}
	pg.pop();
}

// ★追加エフェクト1: キック（低音）で光る
function flashOnKick(pg) {
	let bassEnergy = fft.getEnergy("bass"); // 0 - 255

	// 閾値を超えたら画面を白く飛ばす（フラッシュ）
	if (bassEnergy > 200) {
		pg.push();
		pg.noStroke();
		// bassEnergyに応じて不透明度を変える
		let alpha = map(bassEnergy, 200, 255, 50, 200);
		pg.fill(255, alpha);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);
		pg.pop();
	}
}

// ★追加エフェクト2: ボーカル帯域（中音）で色が変わる
function drawVocalOverlay(pg) {
	// ボーカルは主に中音域 (mid / highMid)
	let vocalEnergy = fft.getEnergy("mid");

	// 音の「重心」（音色）を取得。高い声なら数値が高くなる
	let centroid = fft.getCentroid();

	if (vocalEnergy > 100) {
		pg.push();
		pg.colorMode(HSB, 360, 100, 100, 100);
		pg.noStroke();

		// 重心を色相（Hue）にマッピング
		// Centroidは概ね 500 ~ 5000Hz くらいを行き来する
		let hueVal = map(centroid, 500, 5000, 0, 360);
		let constrainedHue = constrain(hueVal, 0, 360);

		// 画面全体に薄く色を重ねる
		pg.fill(constrainedHue, 80, 100, 20);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);

		pg.pop();
	}
}

// グラデーション描画ヘルパー (WEBGL用)
function drawGradient(pg, c1, c2) {
	pg.push();
	pg.noStroke();
	pg.beginShape();

	// 上2点
	pg.fill(c1);
	pg.vertex(-pg.width / 2, -pg.height / 2);
	pg.vertex(pg.width / 2, -pg.height / 2);

	// 下2点
	pg.fill(c2);
	pg.vertex(pg.width / 2, pg.height / 2);
	pg.vertex(-pg.width / 2, pg.height / 2);

	pg.endShape(CLOSE);
	pg.pop();
}

// カラフルで画面いっぱいに広がるパーティクル（波紋表現・左右対称・スペーシング調整）
function renderWideColorfulVisual(pg, spectrum, t) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	let len = spectrum.length;
	// 高音域はほとんど動かないことが多いので、範囲を絞る
	let range = len / 3;

	let i = 0;
	while (i < range) {
		let val = spectrum[i];

		// 動的なステップ幅計算
		// 音が大きい（＝波紋が大きい）ときは、次の描画までの間隔を広く取る
		// これにより「重なりすぎて気持ち悪い」のを防ぐ
		let dynamicStep = 4 + floor(val / 8);

		// 音が小さいときは描画しない
		if (val < 20) {
			i += 4; // 小さい場合は普通に進む
			continue;
		}

		// X座標: 中心から外側へ広がるようにマッピング
		let xOffset = map(i, 0, range, 0, pg.width / 2);

		// Y座標
		let yOffset = map(val, 0, 255, 0, pg.height / 2);
		let y = sin(t * 1.5 + i * 0.1) * (pg.height * 0.05) + (i % 2 === 0 ? -1 : 1) * yOffset * 0.2;

		// サイズ
		let r = map(val, 0, 255, 10, 150);

		// 色
		let hue = (map(i, 0, range, 180, 360) + t * 20) % 360;

		// 左右対称に描画
		drawRipple(pg, -xOffset, y, r, hue, val);
		if (xOffset > 0) {
			drawRipple(pg, xOffset, y, r, hue, val);
		}

		// 次のインデックスへ進む（大きいときは大きく進む）
		i += dynamicStep;
	}
	pg.pop();
}

// 波紋（同心円）の描画
function drawRipple(pg, x, y, r, hue, energy) {
	pg.push();
	pg.translate(x, y);

	// 1. 中心（コア）: ぼんやり光る
	pg.noStroke();
	// アルファ値を少し下げて上品に
	pg.fill(hue, 90, 100, 40);
	pg.ellipse(0, 0, r * 0.4);

	// より強い芯
	if (energy > 100) {
		pg.fill(hue, 60, 100, 80);
		pg.ellipse(0, 0, r * 0.15);
	}

	// 2. 波紋 (リング)
	pg.noFill();
	pg.strokeWeight(2); // 細めの線で繊細に

	// 音量に応じてリングの数や広がりを変える
	let rings = 3;
	if (energy > 150) rings = 5;

	for (let i = 1; i <= rings; i++) {
		// 外側ほど薄くなる
		let alpha = map(i, 1, rings, 80, 0);
		pg.stroke(hue, 90, 100, alpha);

		// 時間経過(frameCount)を使って広がる動きを入れるとなお良いが、
		// ここではシンプルにサイズ違いの円を描くことで波紋に見せる
		let ringR = r * 0.4 + (r * 0.6 * i);
		pg.ellipse(0, 0, ringR, ringR);
	}

	pg.pop();
}

function renderTheWave(pg, spectrum) {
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

function renderRects(pg) {
	pg.fill(255);

	// Logic from Rects(), adapted
	// Using global rectx/recty might cause flicker if shared too fast, but acceptable for glitch vibe
	if (frameCount % 14 == 0) {
		rectx = random(-pg.height * 0.3, pg.height * 0.3);
		recty = random(-pg.height * 0.3, pg.height * 0.3);
	}

	pg.push();
	if (rectx != undefined) {
		pg.rect(rectx, recty, pg.width * 0.02, pg.height * 0.1);
		// Note: rect drawing in WEBGL and 2D might differ in origin corner vs center
		// defaults: WEBGL rect is center? No, usually corner unless rectMode specified.
		// However, coordinate system is center (0,0).
		// Original code used translate(width*0.5, ...). 
		// We are at center now.

		// Complex rect
		pg.rect(
			0.2 * pg.width * cos(rectx),
			0.2 * pg.width * sin(rectx),
			pg.width * 0.1 + pg.width * 0.3 * sin(recty),
			pg.width * 0.1
		);
	}
	pg.pop();
}
