// Transition Engine
// Scene間のディゾルブ遷移(クロスフェード)を管理するクラス

import { CONFIG } from '../config.js';

export class TransitionManager {
	constructor() {
		this.fading = false;  // 遷移中かどうかフラグ
		this.startTime = 0;   // 遷移開始時刻
		this.duration = CONFIG.transition.duration; // 遷移にかかる時間(秒)
		this.progress = 0;    // 進捗率 0.0 -> 1.0
	}

	/**
	 * 遷移を開始する
	 */
	start() {
		this.fading = true;
		this.startTime = millis() / 1000;
		this.progress = 0;
	}

	/**
	 * 遷移状態を更新する (毎フレーム呼び出し)
	 * @param {number} t 現在時刻 (秒)
	 * @returns {number} 現在の進捗率 (0.0 - 1.0)
	 */
	update(t) {
		if (!this.fading) return 0;

		const now = t || (millis() / 1000);
		const elapsed = now - this.startTime;
		this.progress = constrain(elapsed / this.duration, 0, 1);

		if (this.progress >= 1.0) {
			this.fading = false;
			return 1.0; // 完了
		}
		return this.progress;
	}

	/**
	 * 遷移を強制停止・リセットする
	 */
	stop() {
		this.fading = false;
		this.progress = 0;
	}
}
