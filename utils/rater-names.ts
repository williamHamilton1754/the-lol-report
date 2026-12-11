import "server-only";

import { cookies } from "next/headers";

// A per-browser display setting: when it is on, the engagement risk and clean
// results reports (and their downloads) never load rater names or emails, so
// the screen can be shared or recorded without showing who the raters are.
export const HIDE_RATER_NAMES_COOKIE = "lol_hide_rater_names";

export const areRaterNamesHidden = async () =>
  (await cookies()).get(HIDE_RATER_NAMES_COOKIE)?.value === "1";
