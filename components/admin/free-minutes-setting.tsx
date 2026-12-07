"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { friendlyError } from "@/lib/errors";
import { NEW_USER_FREE_MINUTES_MAX, NEW_USER_FREE_MINUTES_MIN, isMinutesInRange } from "@/lib/plans";

/** Admin → Users: one-time Free minutes for accounts created from now on (D-059). */
export function FreeMinutesSetting() {
  const settings = useQuery(api.settings.get, {});
  const save = useMutation(api.settings.setNewUserFreeMinutes);
  /** Null until the admin types, so the saved value shows. */
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const current = settings?.newUserFreeMinutes;
  const text = draft ?? (current === undefined ? "" : String(current));

  const minutes = Number(text);
  const valid = isMinutesInRange(minutes, NEW_USER_FREE_MINUTES_MIN, NEW_USER_FREE_MINUTES_MAX);
  const changed = current !== undefined && valid && minutes !== current;

  const submit = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await save({ minutes });
      setDraft(null);
      setMessage(`New accounts now get ${minutes} free minutes.`);
    } catch (error) {
      setMessage(friendlyError(error));
    }
    setSaving(false);
  };

  return (
    <Card className="p-5">
      <form
        className="flex flex-wrap items-center gap-3 text-sm"
        onSubmit={(event) => {
          event.preventDefault();
          if (changed) void submit();
        }}
      >
        <label htmlFor="new-user-free-minutes" className="font-semibold">
          Free minutes for new accounts
        </label>
        <input
          id="new-user-free-minutes"
          type="number"
          inputMode="numeric"
          min={NEW_USER_FREE_MINUTES_MIN}
          max={NEW_USER_FREE_MINUTES_MAX}
          step={1}
          value={text}
          disabled={current === undefined}
          onChange={(event) => setDraft(event.target.value)}
          className="w-20 rounded-lg bg-gray-100 px-3 py-2 tabular-nums outline-none focus:ring-2 focus:ring-live"
        />
        <Button type="submit" size="sm" disabled={!changed || saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
        <span className={valid || !text ? "text-gray-500" : "text-record"}>
          Up to {NEW_USER_FREE_MINUTES_MAX}. Given once, at sign-up. Existing accounts keep what they got.
        </span>
      </form>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
    </Card>
  );
}
