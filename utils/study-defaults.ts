import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/src/types/supabase";

// Reports open on the study that most recently received votes, so they don't
// start on a new study with nothing to show. Falls back to the newest study.
export const getDefaultStudyId = async (
  supabase: SupabaseClient<Database>,
  minStudyId = 1,
): Promise<number | null> => {
  const { data: latestVote } = await supabase
    .from("study_caption_vote_events")
    .select("study_caption_mapping_id")
    .order("created_datetime_utc", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestVote?.study_caption_mapping_id) {
    const { data: mapping } = await supabase
      .from("study_caption_mappings")
      .select("study_id")
      .eq("id", latestVote.study_caption_mapping_id)
      .maybeSingle();

    if (mapping && mapping.study_id >= minStudyId) {
      return mapping.study_id;
    }
  }

  const { data: newest, error } = await supabase
    .from("studies")
    .select("id")
    .gte("id", minStudyId)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load studies: ${error.message}`);
  }

  return newest?.id ?? null;
};
