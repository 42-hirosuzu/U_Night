// Projector (メインディスプレイ描画エンジン)
// レイヤー構造: Back (背景) -> Scene (シーン) -> FX (エフェクト)

import { CONFIG } from './config.js';
import { Audio } from './engine/audio.js';
import { Scenes } from './scenes/index.js';
import { BackRegistry } from './engine/back_registry.js';
import { RegionFXRegistry } from './engine/region_fx.js';
import { TransitionManager } from './engine/transition.js';
import { renderBubbleWave, renderIntenseBubbles } from './fx/ripple.js';
import { renderMondrian } from './fx/mondrian.js';
import { renderNetwork } from './fx/network.js';
import { renderClearCircles, renderClearSquares, renderClearLines, renderClearCrosses } from './fx/clear.js';
import { WallCyber } from './scenes/wall/cyber.js';
import { renderMandala, renderFineMosaic } from './fx/mandala.js';
import { renderDynamicRays } from './fx/rays.js';
import { renderBreathingBubbles } from './fx/breathing_bubbles.js';
import { renderUnified7 } from './fx/unified.js';

// ----------------------------------------------------------------
// Helper: Render Overlay (Refactored from switch-case)
// ----------------------------------------------------------------
const renderOverlay = (pg, type, regionIndex = 0) => {
	if (!type) return;

	// Use spectrum/time from global context
	const spectrum = ctx.audio.spectrum;
	const t = ctx.time;

	if (type === 'R') {
		// Ripple (now simple bubble wave)
		// ...
	} else if (type === 'T') {
		// Cyber
		// ...
	} else if (type === 'U') {
		renderUnified7(pg, spectrum, t);
	} else if (type === 'L') {
		// Pass regionIndex to differentiate visuals per screen!
		renderDynamicRays(pg, spectrum, t, regionIndex);
	}
};

// Controllerからの信号を受け取るチャンネル
const channel = new BroadcastChannel('vj_signaling');

// Image Asset
let logoImage;

// Preload
window.preload = function () {
	logoImage = loadImage('images/U.night.png');
};

// ユーザー入力によるアクティブなエフェクト状態
// 'b' added for Bubbles, '1' added for Logo, '2' added for AV Mode
const activeFx = { q: false, w: false, e: false, a: false, s: false, g: false, h: false, j: false, l: false, z: false, x: false, o: false, '0': false, '1': false, '2': false, v: false, k: false, b: false };





// 永続的なエフェクト状態 (Overlay)
// R, T, U は排他 (最後に押されたものが有効)
let activeOverlay = null; // 'R', 'T', 'U', or null
let invertEffect = false; // 'I' key

// Old persistentFx removed or commented out if not used
// const persistentFx = { ... };

// Debug Log Buffer

// let brightnessSlider; // Removed

// グローバル状態管理
const ctx = {
	time: 0,      // 経過時間 (秒)
	dt: 0,        // デルタタイム
	audio: null,  // オーディオ解析データ
	config: CONFIG,
	debugMode: false,
	params: {
		masterDimmer: 1.0,    // 全体の明るさ (0.0 - 1.0)
		overlayOpacity: 0.8,  // オーバーレイエフェクトの透明度
		logoOpacity: 1.0,     // Logoの透明度 (Dedicated)
		dissolveDuration: 0.5 // シーン切り替えにかかる時間 (秒)
	}
};

// 領域(Region)の状態構造: { 
//   scene, nextScene, transition, 
//   back: "black", 
//   fx: { invert: false, ... } 
// }
// Window, DJ, Wall の3つの領域を管理
const regions = { window: null, dj: null, wall: null };

/**
 * 領域ごとの初期状態を作成するファクトリ関数
 */
function createRegionState() {
	return {
		pgMain: null, pgA: null, pgB: null, // pgMain: 最終合成用(2D), pgA/B: シーン描画用(WebGL)
		scene: null, nextScene: null, transition: new TransitionManager(),
		back: "black", // デフォルト背景ID
		fx: {} // アクティブなFXフラグ e.g. { invert: true }
	};
}

/**
 * p5.js setup関数
 * 初期化処理を行う
 */
window.setup = function () {
	try {
		createCanvas(CONFIG.canvas.width, CONFIG.canvas.height);
		pixelDensity(1); // パフォーマンスのため1固定
		frameRate(30);   // 30fps固定

		// 各領域の状態を初期化
		regions.window = createRegionState();
		regions.dj = createRegionState();
		regions.wall = createRegionState();

		// 各領域のGraphicsバッファを作成
		initRegionGraphics(regions.window, CONFIG.layout.window);
		initRegionGraphics(regions.dj, CONFIG.layout.dj);
		initRegionGraphics(regions.wall, CONFIG.layout.wall);

		// 初期シーンを設定
		regions.window.scene = Scenes.window[0];
		regions.dj.scene = Scenes.dj[0];
		regions.wall.scene = Scenes.wall[0];

		// オーディオエンジンの初期化
		Audio.init();
		background(0);

		// メッセージングシステムのセットアップ
		setupMessaging();

		console.log("VJ System Setup Completed Successfully");
	} catch (e) {
		console.error("SETUP FAILED:", e);
		// DOM-based error display in case canvas is broken
		const errDiv = document.createElement('div');
		errDiv.style.position = 'absolute';
		errDiv.style.top = '10px';
		errDiv.style.left = '10px';
		errDiv.style.color = 'red';
		errDiv.style.fontSize = '24px';
		errDiv.style.background = 'rgba(0,0,0,0.8)';
		errDiv.style.padding = '20px';
		errDiv.innerText = `SETUP ERROR: ${e.message}\nCheck Console for details.`;
		document.body.appendChild(errDiv);
	}
};

/**
 * 領域用のGraphicsオブジェクト(バッファ)を初期化する
 * @param {Object} region 領域オブジェクト
 * @param {Object} layout レイアウト設定
 */
function initRegionGraphics(region, layout) {
	if (region.pgMain) region.pgMain.remove();
	// pgMainは最終的な合成先なので2D
	region.pgMain = createGraphics(layout.width, layout.height);
	// シーン描画用のバッファはWebGLモード -> 2D (P2D/Default) に変更して軽量化
	region.pgA = createGraphics(layout.width, layout.height);
	region.pgB = createGraphics(layout.width, layout.height);
}

/**
 * Controllerからのメッセージ受信設定
 */
function setupMessaging() {
	channel.onmessage = (event) => {
		const msg = event.data;
		// シーン切り替え命令
		if (msg.type === 'SCENE') {
			const r = regions[msg.region];
			if (r) triggerScene(r, msg.region, msg.index);
		}
		// 背景切り替え命令
		else if (msg.type === 'BACK') {
			const r = regions[msg.region];
			if (r && BackRegistry[msg.id]) {
				r.back = msg.id;
			}
		}
		// 領域FX切り替え命令
		else if (msg.type === 'REGION_FX') {
			const r = regions[msg.region];
			if (r) {
				r.fx[msg.id] = msg.active;
			}
		}
		// グローバルモーメンタリFX (キー押下時のみ)
		else if (msg.type === 'FX_STATE') {
			if (activeFx.hasOwnProperty(msg.key)) {
				activeFx[msg.key] = msg.active;
			}
		}
		// パラメータ変更 (フェード時間など)
		else if (msg.type === 'PARAM') {
			if (ctx.params.hasOwnProperty(msg.name)) {
				ctx.params[msg.name] = msg.value;
				if (msg.name === 'dissolveDuration') {
					Object.values(regions).forEach(r => r.transition.duration = msg.value);
				}
			}
		}
		// Global Overlay Change (R, T, U, L)
		else if (msg.type === 'OVERLAY') {
			activeOverlay = msg.value; // 'R', 'T', 'U', 'L', or null
		}
		// Global Invert (I Key)
		else if (msg.type === 'INVERT') {
			invertEffect = msg.active;
		}
	};
}

/**
 * p5.js draw関数
 * 毎フレームの描画ループ
 */
window.draw = function () {
	// オーディオ開始前はスタート画面を表示
	if (!Audio.isStarted) {
		drawStartScreen();
		return;
	}

	try {
		// 時間とオーディオ解析の更新
		ctx.time = millis() / 1000;
		ctx.dt = 1 / frameRate();

		// Attempt analysis
		if (Audio.isStarted) {
			ctx.audio = Audio.analyze();
		}

		// スライダーの値でマスターディマーを更新
		// (削除されました)

		// --- Overlay Logic Removed (Moved after renderRegion) ---

		// メインキャンバスのクリア
		background(0);
		const l = CONFIG.layout;

		// 各領域のレンダリングを実行
		renderRegion(regions.window);
		renderRegion(regions.dj);
		renderRegion(regions.wall);

		// --- Overlay Logic (Moved Here) ---
		if (activeOverlay) {
			const applyOverlay = (region, type) => {
				const pg = region.pgMain;
				pg.push();
				// 2Dコンテキストの中心へ移動 (Overlayエフェクトは (0,0)中心 前提)
				pg.translate(pg.width / 2, pg.height / 2);

				// Ensure no fill needed unless effect specifies
				// Overlay effects must manage their own styling (noStroke etc)

				if (type === 'R') {
					if (ctx.audio && ctx.audio.spectrum) {
						renderBubbleWave(pg, ctx.audio.spectrum, ctx.time);
					}
				}
				else if (type === 'T') {
					WallCyber.render(pg, ctx, region);
				}
				else if (type === 'U') {
					if (ctx.audio && ctx.audio.spectrum) {
						renderUnified7(pg, ctx.audio.spectrum, ctx.time);
					}
				}
				else if (type === 'L') {
					if (ctx.audio && ctx.audio.spectrum) {
						pg.push();
						pg.colorMode(HSB, 360, 100, 100);
						pg.strokeWeight(3);

						let rays = 60;
						let spec = ctx.audio.spectrum;
						let t = ctx.time;

						for (let i = 0; i < rays; i++) {
							pg.push();
							pg.rotate(i * (TWO_PI / rays));

							// Audio reactive length
							let idx = Math.floor(map(i, 0, rays, 0, spec.length / 3));
							let val = spec[idx] || 0;
							let len = map(val, 0, 255, 50, pg.height * 0.6);

							// Gradient Hue
							let hue = (t * 50 + i * 5) % 360;

							pg.stroke(hue, 80, 100);
							pg.line(0, 0, len, 0);
							pg.pop();
						}
						pg.pop();
					}
				}
				else if (type === 'L') {
					if (ctx.audio && ctx.audio.spectrum) {
						pg.push();
						pg.colorMode(HSB, 360, 100, 100);
						pg.strokeWeight(3);

						let rays = 60;
						let spec = ctx.audio.spectrum;
						let t = ctx.time;

						for (let i = 0; i < rays; i++) {
							pg.push();
							pg.rotate(i * (TWO_PI / rays));

							// Audio reactive length
							let idx = Math.floor(map(i, 0, rays, 0, spec.length / 3));
							let val = spec[idx] || 0;
							let len = map(val, 0, 255, 50, pg.height * 0.6);

							// Gradient Hue
							let hue = (t * 50 + i * 5) % 360;

							pg.stroke(hue, 80, 100);
							pg.line(0, 0, len, 0);
							pg.pop();
						}
						pg.pop();
					}
				}
				pg.pop();
			};

			applyOverlay(regions.window, activeOverlay);
			applyOverlay(regions.dj, activeOverlay);
			applyOverlay(regions.wall, activeOverlay);
		}

		// 各領域のバッファをメインキャンバスの定位置に描画
		image(regions.window.pgMain, l.window.x, l.window.y);
		image(regions.dj.pgMain, l.dj.x, l.dj.y);
		image(regions.wall.pgMain, l.wall.x, l.wall.y);

		// マスターディマー (全体暗転) の適用
		if (ctx.params.masterDimmer < 0.99) {
			push();
			noStroke();
			fill(0, 255 * (1.0 - ctx.params.masterDimmer));
			rect(0, 0, width, height);
			pop();
		}

		// Logo Overlay ('1' Key) -> Draws centered in each region
		// Unaffected by Master Dimmer (Drawn AFTER)
		if (activeFx['1'] && logoImage) {
			push();
			imageMode(CENTER);
			tint(255, ctx.params.logoOpacity * 255);

			// AV Mode ('2' Key) Logic
			let scaleFactor = 1.0;
			let rotation = 0;
			let offsetX = 0;
			let offsetY = 0;

			let logoScale = 0.75; // Persistent state for smooth decay if needed
			// Ideally this should be outside, but for now we calculate per frame based on current energy + kick
			// But to make it "jump" and decay, we need state.
			// Since we can't easily add state without refactoring, we'll use a strong curve mapping.

			if (activeFx['2'] && ctx.audio && ctx.audio.energy) {
				const bass = ctx.audio.energy.bass; // 0-255
				const mid = ctx.audio.energy.mid;
				const isKick = ctx.audio.beat?.kick; // Instant boolean
				const isSnare = ctx.audio.beat?.snare;

				// 1. Scale Pulse (Feature Driven)
				// If Kick detected, force high scale. Otherwise use bass envelope.
				let targetScale = 0.75 + map(bass, 0, 255, 0, 0.15);

				// "Characteristic Sound" Boost
				if (isKick) {
					scaleFactor = 1.0; // Snap to max immediately on kick
				} else {
					// Use cubic curve for snappy return
					let normBass = bass / 255;
					scaleFactor = 0.75 + (Math.pow(normBass, 2) * 0.25);
				}
				if (scaleFactor > 1.0) scaleFactor = 1.0;

				// 2. Gentle Floating (Wander)
				// Smooth, slow movement (Perlin noise)
				let flowX = (noise(ctx.time * 0.5) - 0.5) * 20;
				let flowY = (noise(ctx.time * 0.5 + 100) - 0.5) * 20;

				offsetX = flowX;
				offsetY = flowY;

				// 3. Gentle Rotation (Snare reaction)
				// Snap rotation on snare, otherwise drift
				let baseRot = map(mid, 0, 255, -0.05, 0.05) + (noise(ctx.time * 0.2) - 0.5) * 0.1;
				if (isSnare) rotation = (Math.random() > 0.5 ? 0.1 : -0.1); // Small twitch
				else rotation = baseRot;

				// 4. Dynamic Opacity (Flash)
				let dynAlpha = map(mid, 0, 255, 0.8, 1.0);
				if (isSnare) dynAlpha = 1.0; // Flash full on snare
				tint(255, ctx.params.logoOpacity * 255 * dynAlpha);
			} else {
				// Default Static
				tint(255, ctx.params.logoOpacity * 255);
			}

			const l = CONFIG.layout;
			// Helper to draw centered
			const drawLogo = (regionConf) => {
				const cx = regionConf.x + regionConf.width / 2;
				const cy = regionConf.y + regionConf.height / 2;

				push();
				translate(cx + offsetX, cy + offsetY);
				rotate(rotation);
				scale(scaleFactor);

				// Fit height to 100% of region height (Full Height)
				const scaleH = regionConf.height;
				const aspect = logoImage.width / logoImage.height;
				// Draw at (0,0) (centered)
				image(logoImage, 0, 0, scaleH * aspect, scaleH);
				pop();
			};

			drawLogo(l.window);
			drawLogo(l.dj);
			drawLogo(l.wall);
			pop();
		}

		// Invert Filter ('I' Key)
		if (invertEffect) {
			filter(INVERT);
		}

		// デバッグ情報の表示
		if (ctx.debugMode) {
			drawMinimalHud();
		}

	} catch (e) {
		background(0);
		fill(255, 0, 0);
		textSize(20);
		textAlign(LEFT, TOP);
		text(`CRASH ERROR: ${e.message}\n${e.stack}`, 50, 50);
		console.error(e);
		noLoop(); // Stop loop
	}
};

/**
 * オーディオ初期化待ちのスタート画面描画
 */
function drawStartScreen() {
	background(0);
	fill(255);
	textSize(40);
	textAlign(CENTER, CENTER);

	let statusText = 'Click or Press Space to Start Audio';
	if (mouseIsPressed || keyIsDown(32)) {
		statusText = 'Starting... (Pressing)';
		fill(255, 0, 0); // Red
		// Attempt start
		if (!Audio.isStarted) Audio.start();
	}

	text(statusText, width / 2, height / 2);

	// Debug Info
	textSize(20);
	fill(200);
	text(`Frame: ${frameCount}`, width / 2, height / 2 + 50);
	text(`Audio.isStarted: ${Audio.isStarted}`, width / 2, height / 2 + 80);
	text(`Mouse: ${mouseIsPressed}`, width / 2, height / 2 + 110);
	text(`Context: ${getAudioContext() ? getAudioContext().state : 'N/A'}`, width / 2, height / 2 + 140);
}

/**
 * 個別の領域を描画処理する
 * Back -> Scene -> FX の順に合成
 * @param {Object} region 領域オブジェクト
 */
function renderRegion(region) {
	const { pgMain, pgA, pgB, scene, nextScene, transition, back, fx } = region;

	transition.duration = ctx.params.dissolveDuration;
	const progress = transition.update(ctx.time);

	// レイヤー描画関数 (指定されたバッファに描画)
	const renderLayered = (targetPg, targetScene) => {
		targetPg.push();
		// 2Dモードでの中心描画エミュレーション
		// WEBGLは中心が(0,0)だが、2Dは左上(0,0)なので、
		// 既存コードを壊さないよう中心へ移動させる。
		targetPg.resetMatrix();
		targetPg.translate(targetPg.width / 2, targetPg.height / 2);

		targetPg.clear(); // 透明度維持のためクリア

		// A. 背景 (Back) の描画
		// Backモジュールはデフォルトで画面をクリア・塗りつぶしする
		const backModule = BackRegistry[back] || BackRegistry.black;
		backModule.render(targetPg, ctx);

		// B. シーン (Scene) の描画 (背景の上に重ねる)
		if (targetScene) targetScene.render(targetPg, ctx, region);

		// C. 領域エフェクト (Region FX) の適用 (ポストプロセス)
		Object.keys(fx).forEach(fxId => {
			if (fx[fxId] && RegionFXRegistry[fxId]) {
				RegionFXRegistry[fxId].apply(targetPg, ctx);
			}
		});

		targetPg.pop();
	};

	pgMain.push();

	// トランジション(クロスフェード)中の処理
	if (transition.fading) {
		renderLayered(pgA, scene);      // 現在のシーン
		renderLayered(pgB, nextScene);  // 次のシーン

		// 合成: pgA をベースに、pgB を透明度progressで重ねる
		pgMain.tint(255);
		pgMain.image(pgA, 0, 0);
		pgMain.tint(255, 255 * progress);
		pgMain.image(pgB, 0, 0);

		// 完了判定
		if (progress >= 1.0) {
			region.scene = nextScene;
			region.nextScene = null;
			transition.stop();
		}
	} else {
		// 通常描画
		renderLayered(pgA, scene);
		pgMain.image(pgA, 0, 0);
	}

	// グローバルオーバーレイエフェクト (Glitch等)
	handleGlobalOverlays(pgMain);
	pgMain.pop();
}

/**
 * 全体に影響するオーバーレイエフェクトの処理
 * @param {p5.Graphics} pg 描画対象のバッファ
 */
function handleGlobalOverlays(pg) {
	const opacity = ctx.params.overlayOpacity * 255;

	// 0キー: Mondrian/Blackout (Background Layer)
	// Must be drawn first to allow other FX to appear on top
	if (activeFx['0']) {
		pg.push();
		pg.rectMode(CORNER);
		// renderMondrian now just draws black rect
		renderMondrian(pg, ctx.audio.spectrum, ctx.time);
		pg.pop();
	}

	// Qキー: グリッチエフェクト (細かく横長)
	if (activeFx.q) {
		pg.push();
		randomSeed(millis()); // Ensure randomness
		pg.noStroke();
		pg.fill(255, opacity);
		pg.rectMode(CENTER);

		// 4K用に激しく、細かく多数描画 (砂嵐・横ノイズ感)
		for (let i = 0; i < 40; i++) {
			let x = random(0, pg.width);
			let y = random(0, pg.height);
			let w = random(100, pg.width); // 横に長く (100px ~ 画面幅)
			let h = random(1, 4); // 高さは細く
			pg.rect(x, y, w, h);
		}
		pg.pop();
	}

	// Wキー: カラフルグリッチ (横長)
	if (activeFx.w) {
		pg.push();
		randomSeed(millis() + 1000); // Varied seed
		pg.noStroke();
		pg.rectMode(CENTER);
		pg.colorMode(HSB, 360, 100, 100);

		for (let i = 0; i < 40; i++) {
			let x = random(0, pg.width);
			let y = random(0, pg.height);
			let w = random(200, pg.width * 0.8); // さらに横長
			let h = random(2, 20);

			pg.fill(random(360), 80, 100, 200); // 鮮やかな色
			pg.rect(x, y, w, h);
		}
		pg.pop();
	}

	// Aキー: Large White Glitch (画面全体を覆う)
	if (activeFx.a) {
		pg.push();
		randomSeed(millis() + 2000);
		pg.noStroke();
		pg.rectMode(CORNER);
		// ランダムな巨大矩形で画面を覆う
		let num = 5;
		for (let i = 0; i < num; i++) {
			pg.fill(255, random(100, 255)); // White
			let x = random(-100, pg.width);
			let y = random(-100, pg.height);
			let w = random(pg.width * 0.5, pg.width * 1.5);
			let h = random(pg.height * 0.1, pg.height * 0.5);
			pg.rect(x, y, w, h);
		}
		pg.pop();
	}

	// Sキー: Large Colorful Glitch
	if (activeFx.s) {
		pg.push();
		randomSeed(millis() + 3000);
		pg.noStroke();
		pg.rectMode(CORNER);
		pg.colorMode(HSB, 360, 100, 100);
		let num = 8;
		for (let i = 0; i < num; i++) {
			pg.fill(random(360), 100, 100, random(50, 100)); // Vivid Color
			let x = random(-100, pg.width);
			let y = random(-100, pg.height);
			let w = random(pg.width * 0.5, pg.width * 1.5);
			let h = random(pg.height * 0.1, pg.height * 0.8);
			pg.rect(x, y, w, h);
		}
		pg.pop();
	}

	// Gキー: Mandala (Kaleidoscope)
	if (activeFx.g) {
		renderMandala(pg, ctx.audio.spectrum, ctx.time);
	}

	// Hキー: Fine Mosaic
	if (activeFx.h) {
		renderFineMosaic(pg, ctx.audio.spectrum, ctx.time);
	}

	// Jキー: Stars
	if (activeFx.j) {
		pg.push();
		randomSeed(millis()); // Force animation every frame
		pg.noStroke();
		pg.fill(255);
		let starCount = 200;
		for (let i = 0; i < starCount; i++) {
			let x = random(pg.width);
			let y = random(pg.height);
			let size = random(2, 6);
			let alpha = random(100, 255);
			pg.fill(255, alpha);
			pg.ellipse(x, y, size, size);
		}
		// Kirakira cross
		for (let i = 0; i < 20; i++) {
			let x = random(pg.width);
			let y = random(pg.height);
			pg.stroke(255, 200);
			pg.strokeWeight(2);
			pg.line(x - 10, y, x + 10, y);
			pg.line(x, y - 10, x, y + 10);
		}
		pg.pop();
	}

	// Lキー: Dynamic Rays (Full Screen)
	if (activeFx.l) {
		renderDynamicRays(pg, ctx.audio.spectrum, ctx.time);
	}

	// Bキー: Breathing Bubbles
	if (activeFx.b) {
		renderBreathingBubbles(pg, ctx.audio.spectrum, ctx.time);
	}

	// Zキー: Clear Lines (Slow)
	if (activeFx.z) {
		renderClearLines(pg, ctx.time);
	}

	// Xキー: Clear Crosses (Slow)
	if (activeFx.x) {
		renderClearCrosses(pg, ctx.time);
	}

	// Oキー: Clear Circles (Slow)
	if (activeFx.o) {
		renderClearCircles(pg, ctx.time);
	}

	// 0キー logic moved to top


	// Vキー: Colorful Network
	if (activeFx.v) {
		pg.push();
		renderNetwork(pg, ctx.audio.spectrum, ctx.time);
		pg.pop();
	}
}

/**
 * シーン切り替えをトリガーする
 * @param {Object} region 領域オブジェクト
 * @param {string} regionName 領域名
 * @param {number} index シーンインデックス
 */
function triggerScene(region, regionName, index) {
	let targetList;
	if (regionName === 'window') targetList = Scenes.window;
	if (regionName === 'dj') targetList = Scenes.dj;
	if (regionName === 'wall') targetList = Scenes.wall;

	if (!targetList || index >= targetList.length) return;

	const next = targetList[index];

	// 1. 既にトランジション中かチェック
	if (region.transition.fading) {
		// 同じシーンへの遷移なら無視
		if (region.nextScene === next) return;

		// 別のシーンへ変更する場合、現在の遷移先へ強制カットしてから新しい遷移を開始
		region.scene = region.nextScene;
		region.nextScene = null;
		region.transition.stop();
	}

	// 2. 異なるシーンであればトランジション開始
	if (next && next !== region.scene) {
		region.nextScene = next;
		region.transition.start();
	}
}

/**
 * 簡易情報の描画 (現在のアクティブシーンやパラメータ)
 */
function drawMinimalHud() {
	push();
	fill(255);
	textSize(16);
	textAlign(LEFT, TOP);
	text(`Active Scenes`, 10, 10);
	text(`W: ${regions.window.scene?.name}`, 10, 30);
	text(`D: ${regions.dj.scene?.name}`, 10, 50);
	text(`G: ${regions.wall.scene?.name}`, 10, 70);

	// Overlay Debug Info
	fill(255, 255, 0);
	text(`Overlay: ${activeOverlay || 'NONE'}`, 10, 90);
	text(`Invert: ${invertEffect}`, 10, 110);

	textAlign(RIGHT, TOP);
	text(`Dim: ${Math.floor(ctx.params.masterDimmer * 100)}%`, width - 10, 10);
	text(`Spd: ${ctx.params.dissolveDuration.toFixed(1)}s`, width - 10, 30);
	pop();
}

/**
 * 画面クリックでオーディオ開始 (ブラウザ制限対応)
 */
window.mousePressed = function () {
	if (!Audio.isStarted) Audio.start();
};

/**
 * キーボード入力によるエフェクト制御 (Controllerなしでも動作するように)
 */
window.keyPressed = function () {
	let k = key.toLowerCase();

	// Overlay Toggles (R, T, U, L) - Priority: Last pressed active
	if (k === 'r') {
		activeOverlay = (activeOverlay === 'R') ? null : 'R';
		channel.postMessage({ type: 'SYNC_OVERLAY', value: activeOverlay });
	}
	else if (k === 't') {
		activeOverlay = (activeOverlay === 'T') ? null : 'T';
		channel.postMessage({ type: 'SYNC_OVERLAY', value: activeOverlay });
	}
	else if (k === 'u') {
		activeOverlay = (activeOverlay === 'U') ? null : 'U';
		channel.postMessage({ type: 'SYNC_OVERLAY', value: activeOverlay });
	}
	else if (k === 'l') {
		activeOverlay = (activeOverlay === 'L') ? null : 'L';
		channel.postMessage({ type: 'SYNC_OVERLAY', value: activeOverlay });
	}

	// Global Invert (I) - Independent Toggle
	else if (k === 'i') {
		invertEffect = !invertEffect;
		channel.postMessage({ type: 'SYNC_INVERT', active: invertEffect });
	}

	// Toggles (0, J, V, O, X, B)
	else if (['0', 'j', 'v', 'o', 'x', 'b'].includes(k)) {
		if (activeFx.hasOwnProperty(k)) {
			activeFx[k] = !activeFx[k];
			channel.postMessage({ type: 'SYNC_FX_STATE', key: k, active: activeFx[k] });
		}
	}

	// Start Audio with Space
	else if (k === ' ' && !Audio.isStarted) {
		Audio.start();
	}

	// 1 Key: Toggle Logo (Must be before generic activeFx check)
	else if (k === '1') {
		activeFx['1'] = !activeFx['1'];
		channel.postMessage({ type: 'SYNC_FX_STATE', key: '1', active: activeFx['1'] });
	}

	// 2 Key: Toggle Logo AV Mode
	else if (k === '2') {
		activeFx['2'] = !activeFx['2'];
		channel.postMessage({ type: 'SYNC_FX_STATE', key: '2', active: activeFx['2'] });
	}

	// Arrow Keys: Logo Opacity Control (When '1' is active or strictly always? User said "1の画像を")
	// Let's allow it always for convenience, or check activeFx['1']? 
	// User said "1の画像を...変えれるようにして", implies targeting that specific image.
	else if (keyCode === LEFT_ARROW) {
		ctx.params.logoOpacity = Math.max(0.0, ctx.params.logoOpacity - 0.25);
		console.log("Logo Opacity:", ctx.params.logoOpacity);
		channel.postMessage({ type: 'SYNC_PARAM', key: 'logoOpacity', value: ctx.params.logoOpacity });
	}
	else if (keyCode === RIGHT_ARROW) {
		ctx.params.logoOpacity = Math.min(1.0, ctx.params.logoOpacity + 0.25);
		console.log("Logo Opacity:", ctx.params.logoOpacity);
		channel.postMessage({ type: 'SYNC_PARAM', key: 'logoOpacity', value: ctx.params.logoOpacity });
	}
	else if (keyCode === UP_ARROW) {
		ctx.params.logoOpacity = Math.min(1.0, ctx.params.logoOpacity + 0.50);
		console.log("Logo Opacity:", ctx.params.logoOpacity);
		channel.postMessage({ type: 'SYNC_PARAM', key: 'logoOpacity', value: ctx.params.logoOpacity });
	}
	else if (keyCode === DOWN_ARROW) {
		ctx.params.logoOpacity = Math.max(0.0, ctx.params.logoOpacity - 0.50);
		console.log("Logo Opacity:", ctx.params.logoOpacity);
		channel.postMessage({ type: 'SYNC_PARAM', key: 'logoOpacity', value: ctx.params.logoOpacity });
	}

	// Momentary FX (Q, W, A, S, G, H)
	else if (activeFx.hasOwnProperty(k)) {
		activeFx[k] = true;
		channel.postMessage({ type: 'SYNC_FX_STATE', key: k, active: true });
	}
};

window.keyReleased = function () {
	let k = key.toLowerCase();
	// Ignore Toggle Keys (0, 1, 2, J, V, O, X, B)
	if (k === '0' || k === '1' || k === '2' || k === 'j' || k === 'v' || k === 'o' || k === 'x' || k === 'b') return;

	if (activeFx.hasOwnProperty(k)) {
		activeFx[k] = false;
		channel.postMessage({ type: 'SYNC_FX_STATE', key: k, active: false });
	}
};
