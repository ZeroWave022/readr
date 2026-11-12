// The dataset is from 2021, so two-digit years above 21 are from the 1900s
const TWO_DIGIT_YEAR_CUTOFF = 21;

// publishDate is free text, e.g. "May 21st 2009", "December 2005", or "01/07/08".
// These rules should match the SQL in the publish_year migration.
function parsePublishYear(publishDate: string | null): number | null {
  if (!publishDate) {
    return null;
  }

  const fullYear = /\b(\d{4})\b/.exec(publishDate);
  if (fullYear) {
    return Number(fullYear[1]);
  }

  const shortDate = /^\d{2}\/\d{2}\/(\d{2})$/.exec(publishDate);
  if (shortDate) {
    const year = Number(shortDate[1]);
    return year > TWO_DIGIT_YEAR_CUTOFF ? 1900 + year : 2000 + year;
  }

  return null;
}

export { parsePublishYear };
