function yearFromPublishDate(publishDate?: string | null): number | null {
  if (!publishDate) {
    return null;
  }

  const match = RegExp(/\d{4}/).exec(publishDate);
  return match ? Number(match[0]) : null;
}

export { yearFromPublishDate };
