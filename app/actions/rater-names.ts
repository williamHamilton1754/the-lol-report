"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { HIDE_RATER_NAMES_COOKIE } from "@/utils/rater-names";

const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

// Only the two reports that have the switch can be returned to.
const RETURN_PATH = /^\/study\/\d+\/(?:engagement-risk|clean-results)(?:\?[^#]*)?$/;

// Hides or shows rater names for this browser, then reloads the report it came from.
export async function setRaterNamesHidden(formData: FormData) {
  const hide = formData.get("hide") === "1";
  const returnTo = String(formData.get("returnTo") ?? "");

  const cookieStore = await cookies();
  if (hide) {
    cookieStore.set(HIDE_RATER_NAMES_COOKIE, "1", {
      path: "/",
      maxAge: THIRTY_DAYS_IN_SECONDS,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
  } else {
    cookieStore.delete(HIDE_RATER_NAMES_COOKIE);
  }

  revalidatePath("/", "layout");
  redirect(RETURN_PATH.test(returnTo) ? returnTo : "/");
}
