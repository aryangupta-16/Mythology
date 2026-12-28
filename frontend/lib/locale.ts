/** The device language tag, for example `hi-IN`. */
export function getLocales(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale ?? 'en';
  } catch {
    return 'en';
  }
}
