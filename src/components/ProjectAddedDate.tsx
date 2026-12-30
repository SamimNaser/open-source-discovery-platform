"use client";

import { useSyncExternalStore } from "react";
import { formatDate } from "@/lib/projects";

const dayMs = 86_400_000;

function subscribeToDayChange(onChange: () => void) {
  let timer: number;
  function scheduleMidnight() {
    timer = window.setTimeout(
      () => {
        onChange();
        scheduleMidnight();
      },
      dayMs - (Date.now() % dayMs),
    );
  }
  scheduleMidnight();
  return () => window.clearTimeout(timer);
}

export function ProjectAddedDate({
  addedOn,
  prefix = "Added ",
}: {
  addedOn: string;
  prefix?: string;
}) {
  const fullDate = formatDate(addedOn);
  // ISO date-only strings start at midnight UTC. Keep the full date through hydration.
  const today = useSyncExternalStore(
    subscribeToDayChange,
    () => Math.floor(Date.now() / dayMs),
    () => null,
  );

  let label = fullDate;
  if (today !== null) {
    const days = today - Date.parse(addedOn) / dayMs;
    if (days === 0) label = "today";
    if (days > 0) label = `${days} ${days === 1 ? "day" : "days"} ago`;
  }

  return (
    <time dateTime={addedOn} title={fullDate}>
      {prefix}
      {label}
    </time>
  );
}
