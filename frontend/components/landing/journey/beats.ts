// Which markup and scene play in each of the four beats, for the chosen variants.
import { AGREE } from "./agree";
import { FIND } from "./find";
import type { BeatVariant } from "./parts";
import { REACH } from "./reach";
import { TRACK } from "./track";
import type { Variants } from "./variants";

export const resolve = (v: Variants): BeatVariant[] => [FIND, REACH[v.reach], AGREE[v.agree], TRACK[v.track]];
