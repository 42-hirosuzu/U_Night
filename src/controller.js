// Controller (GUIロジック) - レイヤーアーキテクチャ対応
// ブラウザのGUI操作を行い、ProjectorへBroadcastChannelで命令を送る

const channel = new BroadcastChannel('vj_signaling');

// 利用可能なアセットの定義
const ASSETS = {
	scenes: [
		"Main", "Ripple FX", "Cyber", "Universe", "Aggressive", "Original", "Unified 7"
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

// 状態管理
const state = {
	// 現在のアクティブな状態
	active: {
		window: { scene: 0, back: 'black', fx: {} },
		dj: { scene: 0, back: 'black', fx: {} },
		wall: { scene: 0, back: 'black', fx: {} }
	},
	// 待機中(キュー)の状態 (シーン切り替えのみ使用)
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

/**
 * 領域ごとのUIを生成・セットアップする
 * @param {string} region 領域ID ('window', 'dj', 'wall')
 */
function setupRegionUI(region) {
	// 1. Back (背景) コントロール (即時切り替え)
	const backContainer = document.getElementById(`controls-${region}-back`);
	ASSETS.backs.forEach(b => {
		const btn = document.createElement('button');
		btn.innerText = b.label;
		btn.id = `btn-${region}-back-${b.id}`;
		btn.onclick = () => {
			// Backは即時切り替え
			state.active[region].back = b.id;
			channel.postMessage({ type: 'BACK', region, id: b.id });
			updateVisuals();
		};
		backContainer.appendChild(btn);
	});

	// 2. Scene (シーン) コントロール
	const sceneContainer = document.getElementById(`controls-${region}-scene`);
	ASSETS.scenes.forEach((label, i) => {
		const btn = document.createElement('button');
		btn.innerText = label;
		btn.id = `btn-${region}-scene-${i}`;
		btn.onclick = () => {
			// 即時Take (キュー待ちなし)
			// ユーザー要望によりタップで即切り替えに変更済み
			state.active[region].scene = i;
			// state.pending[region] = i; // GUIクリックではpendingを使用しない方針
			channel.postMessage({
				type: 'SCENE',
				region: region,
				index: i
			});
			updateVisuals();
		};
		sceneContainer.appendChild(btn);
	});

	// 3. FX (エフェクト) コントロール (トグルスイッチ)
	const fxContainer = document.getElementById(`controls-${region}-fx`);
	ASSETS.regionFx.forEach(fx => {
		const btn = document.createElement('button');
		btn.innerText = fx.label;
		btn.id = `btn-${region}-fx-${fx.id}`;
		btn.onclick = () => {
			// ON/OFF トグル
			const current = !!state.active[region].fx[fx.id];
			state.active[region].fx[fx.id] = !current;
			channel.postMessage({ type: 'REGION_FX', region, id: fx.id, active: !current });
			updateVisuals();
		};
		fxContainer.appendChild(btn);
	});
}

/**
 * UIの表示状態(ボタンのアクティブ色など)を更新する
 */
function updateVisuals() {
	['window', 'dj', 'wall'].forEach(region => {
		// Backボタンの更新
		ASSETS.backs.forEach(b => {
			const btn = document.getElementById(`btn-${region}-back-${b.id}`);
			if (btn) {
				btn.className = (state.active[region].back === b.id) ? 'active' : '';
			}
		});

		// Sceneボタンの更新
		ASSETS.scenes.forEach((label, i) => {
			const btn = document.getElementById(`btn-${region}-scene-${i}`);
			if (btn) {
				btn.className = '';
				// アクティブなら'active'
				if (state.active[region].scene === i) btn.classList.add('active');
				// 待機中なら'pending' (点滅など)
				if (state.pending[region] === i && state.pending[region] !== state.active[region].scene) {
					btn.classList.add('pending');
					btn.classList.remove('active');
				}
			}
		});

		// FXボタンの更新
		ASSETS.regionFx.forEach(fx => {
			const btn = document.getElementById(`btn-${region}-fx-${fx.id}`);
			if (btn) {
				btn.className = (state.active[region].fx[fx.id]) ? 'active-fx' : '';
			}
		});
	});
}

/**
 * TAKE実行 (Spaceキー)
 * Pending中のシーンを確定させて全員Activeにする
 * ※現状GUIクリックは即時反映なので、主にキーボード操作用
 */
function performTake() {
	let changed = false;
	['window', 'dj', 'wall'].forEach(region => {
		// Pendingがあればそれを、なければ現在のActiveを再指定
		const targetIndex = state.pending[region] !== null ? state.pending[region] : state.active[region].scene;

		// 送信
		channel.postMessage({
			type: 'SCENE',
			region: region,
			index: targetIndex
		});

		// 状態更新
		state.active[region].scene = targetIndex;
		state.pending[region] = null;
		changed = true;
	});

	if (changed) {
		updateVisuals();
	}
}

/**
 * グローバルスライダーやキーボードショートカットの設定
 */
function setupGlobalControls() {
	// スライダー設定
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
	bindSlider('slider-logo', 'logoOpacity', 0.01);

	// TAKEボタン
	document.getElementById('btn-take').onclick = performTake;

	// グローバル状態管理 (Controller側での追跡用)
	state.global = {
		overlay: null, // 'R', 'T', 'U', 'L' or null
		toggles: {},   // 'j': false, 'v': false...
		invert: false
	};

	// Helper for Momentary Buttons (Hold)
	const bindMomentary = (id, key) => {
		const btn = document.getElementById(id);
		const start = () => { channel.postMessage({ type: 'FX_STATE', key, active: true }); btn.classList.add('active-fx'); };
		const end = () => { channel.postMessage({ type: 'FX_STATE', key, active: false }); btn.classList.remove('active-fx'); };
		btn.onmousedown = start; btn.onmouseup = end; btn.onmouseleave = end;
		// Touch support
		btn.ontouchstart = (e) => { e.preventDefault(); start(); };
		btn.ontouchend = (e) => { e.preventDefault(); end(); };
	};

	bindMomentary('btn-q', 'q');
	bindMomentary('btn-w', 'w');
	bindMomentary('btn-a', 'a');
	bindMomentary('btn-s', 's');
	bindMomentary('btn-g', 'g');
	bindMomentary('btn-h', 'h');

	// Helper for Overlay Buttons (Radio/Toggle behavior)
	const bindOverlay = (id, val) => {
		const btn = document.getElementById(id);
		btn.onclick = () => {
			// Toggle logic
			if (state.global.overlay === val) {
				state.global.overlay = null; // Turn off
			} else {
				state.global.overlay = val;
			}
			channel.postMessage({ type: 'OVERLAY', value: state.global.overlay });

			// Visual update
			['btn-r', 'btn-t', 'btn-u', 'btn-l'].forEach(bid => document.getElementById(bid).classList.remove('active-fx'));
			if (state.global.overlay === val) btn.classList.add('active-fx');
		};
	};

	bindOverlay('btn-r', 'R');
	bindOverlay('btn-t', 'T');
	bindOverlay('btn-u', 'U');
	bindOverlay('btn-l', 'L');

	// Helper for Toggle Buttons (ON/OFF)
	const bindToggle = (id, key) => {
		const btn = document.getElementById(id);
		btn.onclick = () => {
			const current = !!state.global.toggles[key];
			state.global.toggles[key] = !current;

			if (key === 'invert') {
				channel.postMessage({ type: 'INVERT', active: !current });
			} else {
				channel.postMessage({ type: 'FX_STATE', key, active: !current });
			}

			// Visual update
			if (!current) btn.classList.add('active-fx');
			else btn.classList.remove('active-fx');
		};
	};

	bindToggle('btn-j', 'j');
	bindToggle('btn-v', 'v');
	bindToggle('btn-b', 'b');
	bindToggle('btn-0', '0');
	bindToggle('btn-z', 'z');
	bindToggle('btn-x', 'x');
	bindToggle('btn-o', 'o');
	bindToggle('btn-i', 'invert');

	// Keyboard Handlers (Mirroring Projector Logic)
	window.addEventListener('keydown', (e) => {
		// Prevent default scrolling for Space/Arrows
		if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
			e.preventDefault();
		}

		let k = e.key.toLowerCase();

		// 1. SPACE: TAKE
		if (k === ' ' || e.code === 'Space') {
			performTake();
			const btn = document.getElementById('btn-take');
			if (btn) {
				btn.style.background = '#fff';
				setTimeout(() => btn.style.background = '', 100);
			}
			return;
		}

		// 2. Overlays (R, T, U, L) - Priority Logic
		if (['r', 't', 'u', 'l'].includes(k)) {
			let val = k.toUpperCase();
			// Toggle logic: if already active, turn off
			if (state.global.overlay === val) {
				state.global.overlay = null;
			} else {
				state.global.overlay = val;
			}
			// Send COMMAND message to Projector (Main listens to 'OVERLAY', not 'SYNC_OVERLAY')
			channel.postMessage({ type: 'OVERLAY', value: state.global.overlay });

			// Visual Update
			['btn-r', 'btn-t', 'btn-u', 'btn-l'].forEach(bid => document.getElementById(bid)?.classList.remove('active-fx'));
			if (state.global.overlay) {
				document.getElementById('btn-' + state.global.overlay.toLowerCase())?.classList.add('active-fx');
			}
			return;
		}

		// 3. Invert (I)
		if (k === 'i') {
			state.global.invert = !state.global.invert;
			// Send COMMAND message
			channel.postMessage({ type: 'INVERT', active: state.global.invert });

			const btn = document.getElementById('btn-i');
			if (btn) {
				if (state.global.invert) btn.classList.add('active-fx');
				else btn.classList.remove('active-fx');
			}
			return;
		}

		// 4. Logo Controls (1, 2)
		if (k === '1' || k === '2') {
			let current = !!state.global.toggles[k];
			state.global.toggles[k] = !current;
			// Send COMMAND message
			channel.postMessage({ type: 'FX_STATE', key: k, active: !current });
			return;
		}

		// 5. Toggles (Active FX)
		const toggleKeys = ['q', 'w', 'a', 's', 'g', 'h', 'j', 'v', 'b', 'o', 'z', 'x', '0'];
		if (toggleKeys.includes(k)) {
			let current = !!state.global.toggles[k];
			state.global.toggles[k] = !current;

			// Send COMMAND message (Main listens to FX_STATE)
			channel.postMessage({ type: 'FX_STATE', key: k, active: !current });

			// Visual
			const btn = document.getElementById('btn-' + k);
			if (btn) {
				if (!current) btn.classList.add('active-fx');
				else btn.classList.remove('active-fx');
			}
			return;
		}

		// 6. Arrow Keys (Opacity)
		// Need current value to increment/decrement.
		// We can read slider value.
		const slider = document.getElementById('slider-logo');
		if (slider && (e.code.startsWith('Arrow'))) {
			let val = parseFloat(slider.value);
			if (e.code === 'ArrowLeft') val = Math.max(0, val - 25);
			if (e.code === 'ArrowRight') val = Math.min(100, val + 25);
			if (e.code === 'ArrowUp') val = Math.min(100, val + 50);
			if (e.code === 'ArrowDown') val = Math.max(0, val - 50);

			slider.value = val;
			// Trigger input event manually or just send message
			channel.postMessage({
				type: 'PARAM',
				name: 'logoOpacity',
				value: val * 0.01 // Convert to 0.0-1.0
			});
		}
	});

	// --- Bi-directional Sync: Listen for updates from Projector ---
	channel.onmessage = (event) => {
		const msg = event.data;
		if (msg.type === 'SYNC_FX_STATE') {
			const btn = document.getElementById('btn-' + msg.key);
			if (btn) {
				if (msg.active) btn.classList.add('active-fx');
				else btn.classList.remove('active-fx');

				// Update local state if needed
				state.global.toggles[msg.key] = msg.active;
			}
		}
		else if (msg.type === 'SYNC_OVERLAY') {
			state.global.overlay = msg.value;
			['btn-r', 'btn-t', 'btn-u', 'btn-l'].forEach(bid => document.getElementById(bid).classList.remove('active-fx'));
			if (msg.value) {
				const btn = document.getElementById('btn-' + msg.value.toLowerCase());
				if (btn) btn.classList.add('active-fx');
			}
		}
		else if (msg.type === 'SYNC_INVERT') {
			const btn = document.getElementById('btn-i');
			if (btn) {
				if (msg.active) btn.classList.add('active-fx');
				else btn.classList.remove('active-fx');
			}
		}
	};
}
