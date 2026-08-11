export function getUserTimezone(): string {
  // If we have a user object in state/context, we could read it from there.
  // For now, fallback to browser timezone.
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
