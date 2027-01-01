/**
 * `data/collectibles.json` — 715 rows, 212 KB. Pins, coins, medals, service trophies.
 *
 * Named after the file rather than after any one consumer's word for it (the API this replaces
 * calls the same list `PINS_COINS`).
 *
 * `description` is `null` on 116 rows; `image` is `''` on 190 — 27% of the file, mostly tournament
 * coins Valve ships no icon for at the exported path.
 *
 * **`model` was added by the exporter after 0.1.2 shipped** and the type below did not describe it.
 * `test/types.test.ts` run against the current export failed with 715 unknown-key issues, which is
 * exactly what that test exists to catch. Measured on the current export: `model` is present on all
 * 715 rows — a string on 619 of them (350 distinct values) and `null` on 96, the operation passes,
 * which are inventory entries with no world model.
 */

import type { DatasetOptions } from '../fetch.js'
import { fetchCdnData } from '../fetch.js'
import type { IconColor, ImageUrl, RarityToken } from './common.js'

export type TrophyEngraving = {
	/** `PGL Singapore 2026`. */
	event: string
	/** The champion alone on its own trophy; all eight playoff teams, best first, on the others. */
	teams: string[]
	/** `Gabriel 'FalleN' Toledo`, in the game's order. Empty on everything but the Champion trophy. */
	players: string[]
}

export type Collectible = {
	/** A decimal string, `'874'`. Unique across the file. */
	id: string
	/** `5 Year Veteran Coin`. */
	name: string
	image: ImageUrl
	/** Non-null on every row of the current export, but nullable in the shared shape. */
	rarity: RarityToken | null
	description: string | null
	/** `#rrggbb` of `image`, or `null` when there is none - see `IconColor`. */
	color: IconColor
	/**
	 * The world model, extension stripped — `5_year_coin`. `null` on the 96 rows that have none.
	 *
	 * Added by the exporter after 0.1.2; a consumer pinned to that version will not see it on the
	 * type even though the bytes carry it.
	 */
	model: string | null
	/**
	 * Whether Steam lists it on the market. `false` on trophies, attendance pins, Service Medals,
	 * earned coins, tournament journals and Map Coins - show no price or market link for those.
	 *
	 * Added by the exporter on 2026-11-23; absent from older `collectibles.json` copies.
	 */
	tradable?: boolean
	/**
	 * What the base of a CS2 Major trophy reads. The model ships that band blank, so a renderer has
	 * to draw it. Only on those trophies (24 rows).
	 *
	 * Added by the exporter on 2026-12-22; absent from older `collectibles.json` copies.
	 */
	engraving?: TrophyEngraving
	/**
	 * A Premier season medal's rating colour (1-7, 7 is gold) and how many of its five bars are lit.
	 * All 36 medals of a season share one model, so a renderer has to colour it. Absent on each
	 * season's plain medal, which has no bar lit.
	 *
	 * Added by the exporter on 2027-01-01; absent from older `collectibles.json` copies.
	 */
	premier?: { color: number; bars: number }
}

export type Collectibles = Collectible[]

/** `data/collectibles.json`. */
export const COLLECTIBLES_FILE = 'collectibles.json'

export const fetchCollectibles = (options: DatasetOptions<Collectibles> = {}): Promise<Collectibles> =>
	fetchCdnData<Collectibles>(COLLECTIBLES_FILE, options)
