/**
 * FX: Mondrian Style (0 Key)
 * モンドリアン風のグリッド表現
 */
export function renderMondrian(pg, spectrum, t) {
	pg.push();
	pg.rectMode(CORNER);

	// Ensure background is covered Black (Blackout)
	pg.noStroke();
	pg.fill(0);
	pg.rect(0, 0, pg.width, pg.height);

	// Mondrian visuals removed as requested.
	// Only black background remains for "Blackout" toggle.

	pg.pop();
}
