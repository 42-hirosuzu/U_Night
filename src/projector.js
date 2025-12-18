// Projector (Main Display)
// Layered Rendering: Back -> Scene -> FX

import { CONFIG } from './config.js';
import { Audio } from './engine/audio.js';
import { Scenes } from './scenes/index.js';
import { BackRegistry } from './engine/back_registry.js';
import { RegionFXRegistry } from './engine/region_fx.js';
import { TransitionManager } from './engine/transition.js';

const channel = new BroadcastChannel('vj_signaling');

// Global State
const ctx = {
	time: 0,
	dt: 0,
	audio: null,
	config: CONFIG,
	debugMode: true,
	params: {
		masterDimmer: 1.0,
		overlayOpacity: 0.8,
		dissolveDuration: 0.5
	}
};

// Region State Structure: { 
//   scene, nextScene, transition, 
//   back: "black", 
//   fx: { invert: false, ... } 
// }
const regions = { window: null, dj: null, wall: null };

function createRegionState() {
	return {
		pgMain: null, pgA: null, pgB: null,
		scene: null, nextScene: null, transition: new TransitionManager(),
		back: "black", // Default Back ID
		fx: {} // Active FX flags e.g. { invert: true }
	};
}

window.setup = function () {
	createCanvas(CONFIG.canvas.width, CONFIG.canvas.height);
	pixelDensity(1);
	frameRate(30);

	regions.window = createRegionState();
	regions.dj = createRegionState();
	regions.wall = createRegionState();

	initRegionGraphics(regions.window, CONFIG.layout.window);
	initRegionGraphics(regions.dj, CONFIG.layout.dj);
	initRegionGraphics(regions.wall, CONFIG.layout.wall);

	regions.window.scene = Scenes.window[0];
	regions.dj.scene = Scenes.dj[0];
	regions.wall.scene = Scenes.wall[0];

	Audio.init();
	background(0);
	setupMessaging();
};

function initRegionGraphics(region, layout) {
	if (region.pgMain) region.pgMain.remove();
	// pgMain is 2D
	region.pgMain = createGraphics(layout.width, layout.height);
	region.pgA = createGraphics(layout.width, layout.height, WEBGL);
	region.pgB = createGraphics(layout.width, layout.height, WEBGL);
}

function setupMessaging() {
	channel.onmessage = (event) => {
		const msg = event.data;
		if (msg.type === 'SCENE') {
			const r = regions[msg.region];
			if (r) triggerScene(r, msg.region, msg.index);
		}
		else if (msg.type === 'BACK') {
			// Update Background capability
			const r = regions[msg.region];
			if (r && BackRegistry[msg.id]) {
				r.back = msg.id;
			}
		}
		else if (msg.type === 'REGION_FX') {
			// Toggle Region FX
			const r = regions[msg.region];
			if (r) {
				r.fx[msg.id] = msg.active;
			}
		}
		else if (msg.type === 'FX_STATE') { // Global Momentary
			if (activeFx.hasOwnProperty(msg.key)) {
				activeFx[msg.key] = msg.active;
			}
		}
		else if (msg.type === 'PARAM') {
			if (ctx.params.hasOwnProperty(msg.name)) {
				ctx.params[msg.name] = msg.value;
				if (msg.name === 'dissolveDuration') {
					Object.values(regions).forEach(r => r.transition.duration = msg.value);
				}
			}
		}
	};
}

const activeFx = { q: false, w: false, e: false };

window.draw = function () {
	if (!Audio.isStarted) {
		drawStartScreen();
		return;
	}

	ctx.time = millis() / 1000;
	ctx.dt = 1 / frameRate();
	ctx.audio = Audio.analyze();

	renderRegion(regions.window);
	renderRegion(regions.dj);
	renderRegion(regions.wall);

	background(0);
	const l = CONFIG.layout;

	// Draw regions
	image(regions.window.pgMain, l.window.x, l.window.y);
	image(regions.dj.pgMain, l.dj.x, l.dj.y);
	image(regions.wall.pgMain, l.wall.x, l.wall.y);

	if (ctx.params.masterDimmer < 0.99) {
		push();
		noStroke();
		fill(0, 255 * (1.0 - ctx.params.masterDimmer));
		rect(0, 0, width, height);
		pop();
	}

	drawMinimalHud();
};

function drawStartScreen() {
	background(0);
	fill(255);
	textSize(50);
	textAlign(CENTER, CENTER);
	text('Click to Start Audio (Projector)', width / 2, height / 2);
}

function renderRegion(region) {
	const { pgMain, pgA, pgB, scene, nextScene, transition, back, fx } = region;

	transition.duration = ctx.params.dissolveDuration;
	const progress = transition.update(ctx.time);

	// 1. Render Back (Layer 1) on pgMain (2D)
	// Note: Back modules expect WebGL context if they are 3D. 
	// To simplify mixing 2D/3D, let's render Back into pgA/B first?
	// Actually, Back replaces the "background(0)" call.
	// So we should render Back into the TARGET WEBGL BUFFER (pgA/pgB) before the scene.

	const renderLayered = (targetPg, targetScene) => {
		targetPg.push();
		targetPg.resetMatrix();
		targetPg.clear(); // Ensure fresh frame for transparency

		// A. Render Back
		// By default Back clears screen
		const backModule = BackRegistry[back] || BackRegistry.black;
		backModule.render(targetPg, ctx);

		// B. Render Scene (Transparent over Back)
		if (targetScene) targetScene.render(targetPg, ctx, region);

		// C. Render Region FX (Post-process)
		Object.keys(fx).forEach(fxId => {
			if (fx[fxId] && RegionFXRegistry[fxId]) {
				RegionFXRegistry[fxId].apply(targetPg, ctx);
			}
		});

		targetPg.pop();
	};

	pgMain.push();

	if (transition.fading) {
		renderLayered(pgA, scene);
		renderLayered(pgB, nextScene);

		// Composition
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
		renderLayered(pgA, scene);
		pgMain.image(pgA, 0, 0);
	}

	handleGlobalOverlays(pgMain);
	pgMain.pop();
}

function handleGlobalOverlays(pg) {
	const opacity = ctx.params.overlayOpacity * 255;

	if (activeFx.q) { // Glitch
		pg.push();
		pg.noStroke();
		pg.fill(255, opacity);
		let x = random(0, pg.width);
		let y = random(0, pg.height);
		pg.rectMode(CENTER);
		pg.rect(x, y, pg.width, 10);
		pg.pop();
	}
	// W flash was removed
}

function triggerScene(region, regionName, index) {
	let targetList;
	if (regionName === 'window') targetList = Scenes.window;
	if (regionName === 'dj') targetList = Scenes.dj;
	if (regionName === 'wall') targetList = Scenes.wall;

	if (!targetList || index >= targetList.length) return;

	const next = targetList[index];

	if (region.transition.fading) {
		region.scene = region.nextScene;
		region.nextScene = null;
		region.transition.stop();
	}

	if (next && next !== region.scene) {
		region.nextScene = next;
		region.transition.start();
	}
}

function drawMinimalHud() {
	push();
	fill(255);
	textSize(16);
	textAlign(LEFT, TOP);
	text(`Active Scenes`, 10, 10);
	text(`W: ${regions.window.scene?.name}`, 10, 30);
	text(`D: ${regions.dj.scene?.name}`, 10, 50);
	text(`G: ${regions.wall.scene?.name}`, 10, 70);

	textAlign(RIGHT, TOP);
	text(`Dim: ${Math.floor(ctx.params.masterDimmer * 100)}%`, width - 10, 10);
	text(`Spd: ${ctx.params.dissolveDuration.toFixed(1)}s`, width - 10, 30);
	pop();
}

window.mousePressed = function () {
	if (!Audio.isStarted) Audio.start();
};
