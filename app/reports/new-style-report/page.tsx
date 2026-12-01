import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { getDefaultStudyId } from "@/utils/study-defaults";

const NEW_STYLE_MIN_STUDY_ID = 7;

type LegacyNewStyleReportPageProps = {
  searchParams: Promise<{
    studyId?: string;
    minUserNavigationEvents?: string;
  }>;
};

const parseStudyIdParam = (rawValue: string | undefined) => {
  if (!rawValue) {
    return null;
  }

  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isInteger(parsed) || parsed < NEW_STYLE_MIN_STUDY_ID) {
    return null;
  }

  return parsed;
};

const buildDestination = (studyId: number, minUserNavigationEvents: string | undefined) => {
  const trimmedMinUserNavigationEvents = minUserNavigationEvents?.trim();
  const searchParams = new URLSearchParams();
  if (trimmedMinUserNavigationEvents) {
    searchParams.set("minUserNavigationEvents", trimmedMinUserNavigationEvents);
  }

  const query = searchParams.toString();
  const pathname = `/study/${studyId}/new-style-report`;

  return query ? `${pathname}?${query}` : pathname;
};

export const dynamic = "force-dynamic";

export default async function LegacyNewStyleReportPage({
  searchParams,
}: LegacyNewStyleReportPageProps) {
  const params = await searchParams;
  const requestedStudyId = parseStudyIdParam(params.studyId);

  if (requestedStudyId !== null) {
    redirect(buildDestination(requestedStudyId, params.minUserNavigationEvents));
  }

  const supabase = await createClient();
  const defaultStudyId = await getDefaultStudyId(supabase, NEW_STYLE_MIN_STUDY_ID);
  if (defaultStudyId === null) {
    redirect("/");
  }

  redirect(buildDestination(defaultStudyId, params.minUserNavigationEvents));
}
