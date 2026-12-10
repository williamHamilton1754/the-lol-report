import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/src/types/supabase";

export type StudyCaptionText = { study_id: number; content: string | null };
export type StudyRerun = { study_id: number; shared: number };
export type StudyReruns = { caption_count: number; matches: StudyRerun[] };

const PAGE_SIZE = 1000;

// A study counts as a rerun when at least this share of its captions also ran
// in the other study.
export const RERUN_SHARE = 0.8;

const normalize = (content: string | null) => (content ?? "").trim().toLowerCase();

// Compares caption text, because reruns store the same text under new IDs.
export const findStudyReruns = (studyId: number, rows: StudyCaptionText[]): StudyReruns => {
  const textsByStudy = new Map<number, Set<string>>();
  for (const row of rows) {
    const text = normalize(row.content);
    if (!text) continue;
    const texts = textsByStudy.get(row.study_id) ?? new Set<string>();
    texts.add(text);
    textsByStudy.set(row.study_id, texts);
  }

  const own = textsByStudy.get(studyId) ?? new Set<string>();
  const matches = [...textsByStudy]
    .filter(([otherId]) => otherId !== studyId)
    .map(([otherId, texts]) => ({
      study_id: otherId,
      shared: [...own].filter((text) => texts.has(text)).length,
    }))
    .filter((match) => own.size > 0 && match.shared / own.size >= RERUN_SHARE)
    .sort((left, right) => left.study_id - right.study_id);

  return { caption_count: own.size, matches };
};

// Returns null if the comparison can't be loaded, so the report still works.
export const loadStudyReruns = async (
  supabase: SupabaseClient<Database>,
  studyId: number,
): Promise<StudyReruns | null> => {
  const rows: StudyCaptionText[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("study_caption_mappings")
      .select("study_id, captions!study_caption_mappings_caption_id_fkey(content)")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      console.error("Unable to compare study captions", error.message);
      return null;
    }

    const page = data as unknown as { study_id: number; captions: { content: string | null } | null }[];
    rows.push(...page.map((row) => ({ study_id: row.study_id, content: row.captions?.content ?? null })));
    if (page.length < PAGE_SIZE) return findStudyReruns(studyId, rows);
  }
};
