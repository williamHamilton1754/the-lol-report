"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { MAX_STUDY_TITLE_LENGTH } from "@/utils/study-titles-data";
import { createClient } from "@/utils/supabase/server";
import { isSuperadminProfile } from "@/utils/supabase/superadmin";

const backTo = (params: Record<string, string>) =>
  redirect(`/study-titles?${new URLSearchParams(params).toString()}`);

// Saves a study's title, or clears it when the box is left empty.
export async function saveStudyTitle(formData: FormData) {
  const studyId = Number.parseInt(String(formData.get("studyId")), 10);
  const title = String(formData.get("title") ?? "").replace(/\s+/g, " ").trim();

  if (!Number.isInteger(studyId) || studyId <= 0) {
    backTo({ error: "Unknown study." });
  }
  if (title.length > MAX_STUDY_TITLE_LENGTH) {
    backTo({ error: `Titles can be up to ${MAX_STUDY_TITLE_LENGTH} characters.`, study: `${studyId}` });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!(await isSuperadminProfile(supabase, user?.id))) {
    backTo({ error: "Only superadmins can change study titles." });
  }

  const { error } = title
    ? await supabase
        .from("study_titles")
        .upsert({ study_id: studyId, title, updated_by: user?.id ?? null, updated_datetime_utc: new Date().toISOString() })
    : await supabase.from("study_titles").delete().eq("study_id", studyId);

  if (error) {
    console.error("Unable to save study title", error.message);
    backTo({ error: "The title couldn't be saved. Try again.", study: `${studyId}` });
  }

  revalidatePath("/", "layout");
  backTo({ saved: `${studyId}`, study: `${studyId}` });
}
