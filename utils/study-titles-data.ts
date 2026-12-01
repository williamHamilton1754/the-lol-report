import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/src/types/supabase";

export const MAX_STUDY_TITLE_LENGTH = 80;

// Adds staff-written titles (public.study_titles) to loaded studies. If the
// table is missing or unreadable, studies keep their automatic labels.
export const withStudyTitles = async <T extends { id: number }>(
  supabase: SupabaseClient<Database>,
  studies: T[],
): Promise<(T & { title: string | null })[]> => {
  const { data, error } =
    studies.length > 0
      ? await supabase.from("study_titles").select("study_id, title")
      : { data: [], error: null };

  if (error) {
    console.error("Unable to load study titles", error.message);
  }

  const titles = new Map((data ?? []).map((row) => [row.study_id, row.title]));
  return studies.map((study) => ({ ...study, title: titles.get(study.id) ?? null }));
};
