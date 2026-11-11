// Empty or whitespace-only text is stored as null, otherwise it's trimmed.
function emptyToNull(value: string | null | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed;
}

export { emptyToNull };
