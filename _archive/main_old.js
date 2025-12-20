// Main Entry Point
// セットアップ、メインループ、入力管理

import { CONFIG } from './config.js';
import { Audio } from './engine/audio.js';
import { Scenes } from './scenes/index.js';
import { TransitionManager } from './engine/transition.js';

// Global State
const ctx = {
	time: 0,
	dt: 0,
	audio: null,
	input: {
		keysDown: {},
		keysPressedOnce: {}
	},
	config: CONFIG,
	debugMode: false
};

// Region State
const regions = {
	window: createRegionState(),
	dj: createRegionState(),
	wall: createRegionState()
};

function createRegionState() {
	return {
		// Buffers
		pgMain: createGraphics(100, 100, WEBGL), // Placeholder, resized in setup
		pgA: createGraphics(100, 100, WEBGL),
		pgB: createGraphics(100, 100, WEBGL),

		scene: null,
		nextScene: null,
		transition: new TransitionManager(),
		sceneIndex: 0
	};
}

// p5.js Setup
window.setup = function () {
	createCanvas(CONFIG.canvas.width, CONFIG.canvas.height);
	pixelDensity(1);
	frameRate(30);

	// Initialize Regions and Buffers correctly
	initRegionGraphics(regions.window, CONFIG.layout.window);
	initRegionGraphics(regions.dj, CONFIG.layout.dj);
	initRegionGraphics(regions.wall, CONFIG.layout.wall);

	// Load Default Scenes
	regions.window.scene = Scenes.window[0];
	regions.dj.scene = Scenes.dj[0];
	regions.wall.scene = Scenes.wall[0];

	// Audio Init
	Audio.init();

	background(0);
};

function initRegionGraphics(region, layout) {
	if (region.pgMain) region.pgMain.remove();
	if (region.pgA) region.pgA.remove();
	if (region.pgB) region.pgB.remove();

	region.pgMain = createGraphics(layout.width, layout.height, WEBGL);
	region.pgA = createGraphics(layout.width, layout.height, WEBGL);
	region.pgB = createGraphics(layout.width, layout.height, WEBGL);
}

// p5.js Draw
window.draw = function () {
	if (!Audio.isStarted) {
		drawStartScreen();
		return;
	}

	ctx.time = millis() / 1000;
	ctx.dt = 1 / frameRate();
	ctx.audio = Audio.analyze();

	// Render
	renderRegion(regions.window, 'window');
	renderRegion(regions.dj, 'dj');
	renderRegion(regions.wall, 'wall');

	// Compose
	background(0);
	const l = CONFIG.layout;

	// Draw PGs (center aligned in WEBGL pgMain, so simple image calling is fine)
	image(regions.window.pgMain, l.window.x, l.window.y);
	image(regions.dj.pgMain, l.dj.x, l.dj.y);
	image(regions.wall.pgMain, l.wall.x, l.wall.y);

	ctx.input.keysPressedOnce = {};

	drawMinimalHud();
	if (ctx.debugMode) {
		drawDebugHud();
	}
};

function drawStartScreen() {
	background(0);
	fill(255);
	textSize(50);
	textAlign(CENTER, CENTER);
	text('Click to Start Audio', width / 2, height / 2);
}

function renderRegion(region, regionName) {
	const { pgMain, pgA, pgB, scene, nextScene, transition } = region;
	const progress = transition.update(ctx.time);

	pgMain.push();
	pgMain.clear();
	pgMain.resetMatrix();

	const renderTo = (targetPg, targetScene) => {
		targetPg.push();
		targetPg.clear();
		targetPg.resetMatrix();
		if (targetScene) targetScene.render(targetPg, ctx, region);
		targetPg.pop();
	};

	if (transition.fading) {
		renderTo(pgA, scene);
		renderTo(pgB, nextScene);

		// WEBGL composite workaround
		pgMain.translate(-pgMain.width / 2, -pgMain.height / 2);
		pgMain.imageMode(CORNER);

		pgMain.tint(255);
		pgMain.image(pgA, 0, 0);
		pgMain.tint(255, 255 * progress);
		pgMain.image(pgB, 0, 0);

		if (progress >= 1.0) {
			region.scene = nextScene;
			region.nextScene = null;
			transition.stop();
		}
	} else {
		renderTo(pgMain, scene);
	}

	// Reset matrix for global overlays if necessary
	if (transition.fading) {
		pgMain.translate(pgMain.width / 2, pgMain.height / 2); // Back to center
	}

	handleGlobalOverlays(pgMain);
	pgMain.pop();
}

function handleGlobalOverlays(pg) {
	if (ctx.input.keysDown[81]) { // Q
		pg.push();
		pg.noStroke();
		pg.fill(255, random(100, 200));
		let x = random(-pg.width / 2, pg.width / 2);
		let y = random(-pg.height / 2, pg.height / 2);
		pg.rectMode(CENTER);
		pg.rect(x, y, pg.width, 10);
		pg.pop();
	}
	if (ctx.input.keysDown[87]) { // W
		pg.push();
		pg.fill(255, 100);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);
		pg.pop();
	}
}

function drawMinimalHud() {
	push();
	fill(255);
	textSize(16);
	textAlign(LEFT, TOP);
	text(`1/2 W: ${regions.window.scene?.name}`, 10, 10);
	text(`4/5 D: ${regions.dj.scene?.name}`, 10, 30);
	text(`7/8 G: ${regions.wall.scene?.name}`, 10, 50);
	pop();
}

function drawDebugHud() {
	push();
	fill(0, 150);
	rect(10, 70, 200, 100);
	fill(255);
	textSize(12);
	textAlign(LEFT, TOP);
	text(`FPS: ${floor(frameRate())}`, 20, 80);
	if (ctx.audio) {
		text(`Bass: ${floor(ctx.audio.energy?.bass || 0)}`, 20, 100);
		text(`Kick: ${ctx.audio.beat?.kick ? "HIT" : ""}`, 20, 120);
	}
	pop();
}

window.mousePressed = function () {
	if (!Audio.isStarted) Audio.start();
};

window.keyPressed = function () {
	ctx.input.keysDown[keyCode] = true;
	ctx.input.keysPressedOnce[keyCode] = true;

	if (key === 't' || key === 'T') ctx.debugMode = !ctx.debugMode;
	if (key === ' ') triggerNextSceneAll();

	// Scene switching keys
	// Window
	if (key === '1') triggerScene(regions.window, 0);
	if (key === '2') triggerScene(regions.window, 1);

	// DJ
	if (key === '4') triggerScene(regions.dj, 0);
	if (key === '5') triggerScene(regions.dj, 1);

	// Wall (Ground)
	if (key === '7') triggerScene(regions.wall, 0);
	if (key === '8') triggerScene(regions.wall, 1);
};

window.keyReleased = function () {
	ctx.input.keysDown[keyCode] = false;
};

// ... triggerScene / triggerNextSceneAll (Same as before) ...
function triggerScene(region, index) {
	if (region.transition.fading) return;
	let targetList;
	if (region === regions.window) targetList = Scenes.window;
	if (region === regions.dj) targetList = Scenes.dj;
	if (region === regions.wall) targetList = Scenes.wall;
	if (!targetList || index >= targetList.length) return;
	const next = targetList[index];
	if (next && next !== region.scene) {
		region.nextScene = next;
		region.transition.start();
	}
}

function triggerNextSceneAll() {
	const next = (r, list) => {
		if (r.transition.fading) return;
		const idx = list.indexOf(r.scene);
		const nextScene = list[(idx + 1) % list.length];
		if (nextScene && nextScene !== r.scene) {
			r.nextScene = nextScene;
			r.transition.start();
		}
	};
	next(regions.window, Scenes.window);
	next(regions.dj, Scenes.dj);
	next(regions.wall, Scenes.wall);
}
