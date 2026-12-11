"use client";

import { useFormStatus } from "react-dom";

import { setRaterNamesHidden } from "@/app/actions/rater-names";

function ToggleButton({ hidden }: { hidden: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="app-button inline-flex rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Updating…" : hidden ? "Show rater names" : "Hide rater names"}
    </button>
  );
}

// Lets someone share their screen or record a demo without showing who the
// raters are. The form sends the state to switch to, so a double click is safe.
export function RaterNamesToggle({ hidden, returnTo }: { hidden: boolean; returnTo: string }) {
  return (
    <form action={setRaterNamesHidden}>
      <input type="hidden" name="hide" value={hidden ? "0" : "1"} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <ToggleButton hidden={hidden} />
    </form>
  );
}

export function RaterNamesHiddenNote() {
  return (
    <p className="app-muted text-sm">
      Rater names and emails are hidden on this page and in its downloads. Each rater shows as
      &quot;User&quot; and a short ID.
    </p>
  );
}
