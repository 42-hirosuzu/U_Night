// Audio Engine
// マイク入力, FFT解析, Beat検出, 特徴量抽出を担当

import { CONFIG } from '../config.js';

let mic, fft;
let isStarted = false;

// Beat Detection State (ビート検出用変数)
let beatState = {
	kick: false,
	snare: false,
	kickTimer: 0,
	snareTimer: 0
};

export const Audio = {
	/**
	 * オーディオシステムの初期化
	 * p5.soundのオブジェクトを生成する
	 */
	init() {
		// p5.AudioIn / p5.FFT は p5.sound ライブラリ依存
		// グローバルに p5 インスタンスがある前提 (index.htmlで読み込み済み)
		mic = new p5.AudioIn();
		// 入力が非常に大きい場合を想定してゲインを下げる
		// ハードウェア入力レベルが高いとクリップするため、ソフトウェアで減衰させる
		mic.start();
		mic.amp(0.1); // 大音量対策: かなり下げる

		fft = new p5.FFT(0.8, 1024); // smoothing: 0.8, bins: 1024
		fft.setInput(mic);
	},

	// ユーザーアクションで呼ぶ (ブラウザの自動再生ポリシー対策)
	start() {
		if (!isStarted) {
			console.log("Audio.start() called");
			userStartAudio().then(() => {
				console.log("userStartAudio promise resolved");
			}).catch(e => {
				console.warn("userStartAudio promise rejected", e);
			});

			// mic.start() は init で呼んでいるが、resumeが必要な場合もあるため念のため
			if (getAudioContext().state !== 'running') {
				getAudioContext().resume().then(() => {
					console.log("AudioContext resumed");
				});
			}

			// 強制的に開始フラグを立てる (画面遷移を優先)
			isStarted = true;
			console.log("Audio Engine Started (Flag Set)");
		}
	},

	get isStarted() {
		return isStarted;
	},

	/**
	 * 毎フレーム呼び出して現在のオーディオ特徴量を取得する
	 * @returns {Object} 解析結果 (スペクトラム, 音量, 周波数帯域エネルギー, 重心, ビート判定)
	 */
	analyze() {
		if (!isStarted) {
			// 安全な空データを返す (クラッシュ防止)
			return {
				spectrum: new Array(128).fill(0),
				energy: { bass: 0, mid: 0, treble: 0, lowMid: 0, highMid: 0 },
				level: 0,
				centroid: 0,
				beat: { kick: false, snare: false }
			};
		}

		// 値のサニタイズ用ヘルパー
		const sanitize = (val, max = 255) => {
			if (!Number.isFinite(val)) return 0;
			return Math.min(Math.max(val, 0), max);
		};

		if (!fft) {
			console.warn("Audio.analyze: FFT not initialized");
			return {
				spectrum: new Array(128).fill(0),
				energy: { bass: 0, mid: 0, treble: 0, lowMid: 0, highMid: 0 },
				level: 0,
				centroid: 0,
				beat: { kick: false, snare: false }
			};
		}

		try {
			const rawSpectrum = fft.analyze(); // 0-255の配列

			// 小さい音でも色が出るように、非線形スケーリングをかける
			// pow(x, 0.5) のようにして小さい値をブーストしつつ、大きい値は圧縮する
			// 同時にサニタイズも行う
			const boost = (val) => {
				if (!Number.isFinite(val)) return 0;
				let v = Math.min(Math.max(val, 0), 255);
				// 0-255 -> 0.0-1.0 -> pow -> 0-255
				let normalized = v / 255.0;
				// 0.6乗して持ち上げる (小さい値ほど大きくなる)
				return Math.pow(normalized, 0.6) * 255;
			};

			// スペクトラム配列のサニタイズとブースト
			const spectrum = rawSpectrum.map(v => boost(v));

			const rawLevel = mic.getLevel(); // 0-1.0の振幅レベル
			const level = sanitize(rawLevel, 1.0);

			// 周波数帯域ごとのエネルギー取得 (0-255)
			// ここもブーストして、小さい音でも反応しやすくする
			const bass = boost(fft.getEnergy("bass"));
			const lowMid = boost(fft.getEnergy("lowMid"));
			const mid = boost(fft.getEnergy("mid"));
			const highMid = boost(fft.getEnergy("highMid"));
			const treble = boost(fft.getEnergy("treble"));

			const centroid = sanitize(fft.getCentroid(), 20000); // 20kHz max

			// Beat Detection (簡易版)
			// 設定された感度と閾値に基づいてキック(低音ビート)を検出
			const kickThresh = CONFIG.audio.beatThreshold * CONFIG.audio.sensitivity;
			let isKick = false;

			// クールダウン(kickTimer)が0かつ閾値を超えたらビートと判定
			if (bass > kickThresh && beatState.kickTimer <= 0) {
				isKick = true;
				beatState.kickTimer = CONFIG.audio.beatCooldown;
			} else {
				if (beatState.kickTimer > 0) beatState.kickTimer--;
			}

			// Snare (Mid/High spike) - スネア検出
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
				energy: { bass, mid, treble, lowMid, highMid },
				centroid,
				beat: { kick: isKick, snare: isSnare }
			};
		} catch (e) {
			console.error("Audio Analysis Error:", e);
			return {
				spectrum: new Array(128).fill(0),
				energy: { bass: 0, mid: 0, treble: 0, lowMid: 0, highMid: 0 },
				level: 0,
				centroid: 0,
				beat: { kick: false, snare: false }
			};
		}
	}
};
