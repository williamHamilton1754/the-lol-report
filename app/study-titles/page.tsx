import Link from "next/link";

import { getProfilesById, getStudies, getStudyLabel } from "@/utils/study-engagement-risk";
import { formatStudyDateTime } from "@/utils/study-names";
import { MAX_STUDY_TITLE_LENGTH } from "@/utils/study-titles-data";
import { createClient } from "@/utils/supabase/server";

import { saveStudyTitle } from "./actions";

export const dynamic = "force-dynamic";

type StudyTitlesPageProps = {
  searchParams: Promise<{ saved?: string; error?: string; study?: string }>;
};

export default async function StudyTitlesPage({ searchParams }: StudyTitlesPageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const [studies, { data: titleRows }] = await Promise.all([
    getStudies(supabase),
    supabase.from("study_titles").select("study_id, updated_by, updated_datetime_utc"),
  ]);
  const editors = await getProfilesById(supabase, [
    ...new Set((titleRows ?? []).flatMap((row) => (row.updated_by ? [row.updated_by] : []))),
  ]);
  const editNotes = new Map(
    (titleRows ?? []).map((row) => [
      row.study_id,
      `Title set by ${(row.updated_by && editors.get(row.updated_by)?.email) || "unknown"} on ${formatStudyDateTime(row.updated_datetime_utc)} (Eastern)`,
    ]),
  );
  const savedStudy = studies.find((study) => String(study.id) === params.saved);

  return (
    <main className="page-shell min-h-screen p-6 text-foreground">
      <section className="app-panel mx-auto w-full max-w-5xl space-y-6 rounded-2xl p-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="app-kicker text-xs font-semibold uppercase tracking-[0.24em]">
              Humor Study Stats
            </p>
            <h1 className="text-2xl font-semibold">Study Titles</h1>
            <p className="app-muted max-w-3xl text-sm">
              Give a study a plain-language title, and it appears in every report&apos;s study
              menu and heading. Leave the box empty to go back to the automatic name. Titles only
              change how studies are labeled here; the study itself is not edited.
            </p>
          </div>
          <Link href="/" className="app-button rounded-lg px-3 py-2 text-sm font-medium transition">
            Home
          </Link>
        </header>

        {savedStudy ? (
          <p role="status" className="app-card rounded-lg px-4 py-3 text-sm">
            Saved. It now appears as <strong>{getStudyLabel(savedStudy)}</strong>.
          </p>
        ) : null}
        {params.error ? (
          <p role="alert" className="rounded-lg border border-red-500/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {params.error}
          </p>
        ) : null}

        <div className="app-card overflow-x-auto rounded-xl">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="app-muted text-xs uppercase tracking-wide">
                <th className="px-4 py-3 font-semibold">Shown in reports</th>
                <th className="px-4 py-3 font-semibold">Title</th>
              </tr>
            </thead>
            <tbody>
              {studies.map((study) => (
                <tr
                  key={study.id}
                  id={`study-${study.id}`}
                  className="border-t border-black/10 align-top dark:border-white/10"
                >
                  <td className="px-4 py-3">
                    <span className="block font-medium">{getStudyLabel(study)}</span>
                    {study.slug ? (
                      <span className="app-muted mt-1 block text-xs">Original name: {study.slug}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <form action={saveStudyTitle} className="flex min-w-72 gap-2">
                      <input type="hidden" name="studyId" value={study.id} />
                      <input
                        name="title"
                        defaultValue={study.title ?? ""}
                        maxLength={MAX_STUDY_TITLE_LENGTH}
                        placeholder="Automatic name"
                        aria-label={`Title for study ${study.id}`}
                        className="app-input h-9 w-full rounded-md px-2 text-sm outline-none"
                      />
                      <button
                        type="submit"
                        className="app-button rounded-md px-3 text-sm font-medium transition"
                      >
                        Save
                      </button>
                    </form>
                    {editNotes.has(study.id) ? (
                      <p className="app-muted mt-1 text-xs">{editNotes.get(study.id)}</p>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
