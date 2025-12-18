// Audio Engine
// Mic入力, FFT解析, Beat検出, 特徴量抽出

import { CONFIG } from '../config.js';

let mic, fft;
let isStarted = false;

// Beat Detection State
let beatState = {
	kick: false,
	snare: false,
	kickTimer: 0,
	snareTimer: 0
};

export const Audio = {
	init() {
		// p5.AudioIn / p5.FFT は p5.sound ライブラリ依存
		// グローバルに p5 インスタンスがある前提 (index.htmlで読み込み済み)
		mic = new p5.AudioIn();
		fft = new p5.FFT(0.8, 1024); // smooth, bins
		fft.setInput(mic);
	},

	// ユーザーアクションで呼ぶ
	start() {
		if (!isStarted) {
			userStartAudio(); // p5 function
			mic.start();
			isStarted = true;
			console.log("Audio Engine Started");
		}
	},

	get isStarted() {
		return isStarted;
	},

	// 毎フレーム呼んでデータを取得
	analyze() {
		if (!isStarted) {
			// 安全な空データを返す
			return {
				spectrum: new Array(128).fill(0),
				energy: { bass: 0, mid: 0, treble: 0 },
				level: 0,
				centroid: 0,
				beat: { kick: false, snare: false }
			};
		}

		const spectrum = fft.analyze(); // 0-255
		const level = mic.getLevel(); // 0-1.0

		const bass = fft.getEnergy("bass");
		const lowMid = fft.getEnergy("lowMid");
		const mid = fft.getEnergy("mid");
		const highMid = fft.getEnergy("highMid");
		const treble = fft.getEnergy("treble");

		const centroid = fft.getCentroid();

		// Beat Detection (Simple)
		const kickThresh = CONFIG.audio.beatThreshold * CONFIG.audio.sensitivity;
		let isKick = false;

		if (bass > kickThresh && beatState.kickTimer <= 0) {
			isKick = true;
			beatState.kickTimer = CONFIG.audio.beatCooldown;
		} else {
			if (beatState.kickTimer > 0) beatState.kickTimer--;
		}

		// Snare (Mid/High spike)
		let isSnare = false;
		if (highMid > kickThresh * 0.8 && beatState.snareTimer <= 0) {
			isSnare = true;
			beatState.snareTimer = CONFIG.audio.beatCooldown;
		} else {
			if (beatState.snareTimer > 0) beatState.snareTimer--;
		}

		return {
			spectrum,
			level,
			energy: { bass, mid: mid, treble, lowMid, highMid },
			centroid,
			beat: { kick: isKick, snare: isSnare }
		};
	}
};
