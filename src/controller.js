// Controller (GUI Logic) - Layered Architecture

const channel = new BroadcastChannel('vj_signaling');

// Defines available assets
const ASSETS = {
	scenes: [
		"Main", "Ripple FX", "Cyber", "Universe", "Aggressive", "Original"
	],
	backs: [
		{ id: "black", label: "Black" },
		{ id: "blue_grad", label: "Blue Grad" },
		{ id: "red_grad", label: "Red Grad" },
		{ id: "grid", label: "Retro Grid" }
	],
	regionFx: [
		{ id: "invert", label: "Invert" },
		{ id: "rgb_shift", label: "RGB Shift" },
		{ id: "scanline", label: "Scanline" }
	]
};

// State
const state = {
	// Current Active State
	active: {
		window: { scene: 0, back: 'black', fx: {} },
		dj: { scene: 0, back: 'black', fx: {} },
		wall: { scene: 0, back: 'black', fx: {} }
	},
	// Pending State (for Scene only)
	pending: {
		window: null, dj: null, wall: null
	}
};

window.onload = function () {
	setupRegionUI('window');
	setupRegionUI('dj');
	setupRegionUI('wall');

	setupGlobalControls();
	updateVisuals();
};

function setupRegionUI(region) {
	// 1. Back Controls (Immediate)
	const backContainer = document.getElementById(`controls-${region}-back`);
	ASSETS.backs.forEach(b => {
		const btn = document.createElement('button');
		btn.innerText = b.label;
		btn.id = `btn-${region}-back-${b.id}`;
		btn.onclick = () => {
			// Immediate switch for Back
			state.active[region].back = b.id;
			channel.postMessage({ type: 'BACK', region, id: b.id });
			updateVisuals();
		};
		backContainer.appendChild(btn);
	});

	// 2. Scene Controls (Queue & Take)
	const sceneContainer = document.getElementById(`controls-${region}-scene`);
	ASSETS.scenes.forEach((label, i) => {
		const btn = document.createElement('button');
		btn.innerText = label;
		btn.id = `btn-${region}-scene-${i}`;
		btn.onclick = () => {
			// Set Pending
			state.pending[region] = i;
			updateVisuals();
		};
		sceneContainer.appendChild(btn);
	});

	// 3. FX Controls (Toggle)
	const fxContainer = document.getElementById(`controls-${region}-fx`);
	ASSETS.regionFx.forEach(fx => {
		const btn = document.createElement('button');
		btn.innerText = fx.label;
		btn.id = `btn-${region}-fx-${fx.id}`;
		btn.onclick = () => {
			// Toggle
			const current = !!state.active[region].fx[fx.id];
			state.active[region].fx[fx.id] = !current;
			channel.postMessage({ type: 'REGION_FX', region, id: fx.id, active: !current });
			updateVisuals();
		};
		fxContainer.appendChild(btn);
	});
}

function updateVisuals() {
	['window', 'dj', 'wall'].forEach(region => {
		// Backs
		ASSETS.backs.forEach(b => {
			const btn = document.getElementById(`btn-${region}-back-${b.id}`);
			if (btn) {
				btn.className = (state.active[region].back === b.id) ? 'active' : '';
			}
		});

		// Scenes
		ASSETS.scenes.forEach((label, i) => {
			const btn = document.getElementById(`btn-${region}-scene-${i}`);
			if (btn) {
				btn.className = '';
				if (state.active[region].scene === i) btn.classList.add('active');
				if (state.pending[region] === i && state.pending[region] !== state.active[region].scene) {
					btn.classList.add('pending');
					btn.classList.remove('active');
				}
			}
		});

		// FX
		ASSETS.regionFx.forEach(fx => {
			const btn = document.getElementById(`btn-${region}-fx-${fx.id}`);
			if (btn) {
				btn.className = (state.active[region].fx[fx.id]) ? 'active-fx' : '';
			}
		});
	});
}

function performTake() {
	let changed = false;
	['window', 'dj', 'wall'].forEach(region => {
		// Use Pending if set, otherwise Active (Repeat)
		const targetIndex = state.pending[region] !== null ? state.pending[region] : state.active[region].scene;

		// Send command
		channel.postMessage({
			type: 'SCENE',
			region: region,
			index: targetIndex
		});

		// Update Active / Clear Pending
		state.active[region].scene = targetIndex;
		state.pending[region] = null;
		changed = true;
	});

	if (changed) {
		updateVisuals();
	}
}

function setupGlobalControls() {
	// Sliders
	const bindSlider = (id, paramName, scale = 1) => {
		document.getElementById(id).oninput = (e) => {
			channel.postMessage({
				type: 'PARAM',
				name: paramName,
				value: parseFloat(e.target.value) * scale
			});
		};
	};
	bindSlider('slider-dimmer', 'masterDimmer', 0.01);
	bindSlider('slider-speed', 'dissolveDuration', 1);
	bindSlider('slider-overlay', 'overlayOpacity', 0.01);

	// Take
	document.getElementById('btn-take').onclick = performTake;

	// Global FX Buttons (Momentary)
	const fxs = { 'btn-q': 'q', 'btn-w': 'w' };
	for (let id in fxs) {
		let key = fxs[id];
		let btn = document.getElementById(id);
		const start = () => { channel.postMessage({ type: 'FX_STATE', key, active: true }); btn.classList.add('active-fx'); };
		const end = () => { channel.postMessage({ type: 'FX_STATE', key, active: false }); btn.classList.remove('active-fx'); };
		btn.onmousedown = start; btn.onmouseup = end; btn.onmouseleave = end;
	}

	// Keys
	window.addEventListener('keydown', (e) => {
		if (e.key === ' ' || e.code === 'Space') {
			e.preventDefault();
			performTake();
			const btn = document.getElementById('btn-take');
			btn.style.background = '#fff';
			setTimeout(() => btn.style.background = '', 100);
		}
		// ... (Momentary keys same as before)
	});
}
