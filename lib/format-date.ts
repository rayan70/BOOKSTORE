const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Tunis",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** "07 nov., 14:32" in Tunisia time. */
export const formatDateTime = (d: Date | string) => dateTime.format(new Date(d));
