/**
 * Convert epoch milliseconds to date and time strings in Pacific time.
 */
export function epochToDateTimePacific(epochMs: number): {
  date: string;
  time: string;
} {
  const d = new Date(epochMs);
  const dateFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Vancouver",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const timeFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Vancouver",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  let time = timeFmt.format(d).replace(/\u202f/g, "");
  // Intl outputs "24:00" for midnight — normalize to "00:00"
  if (time === "24:00") time = "00:00";

  return {
    date: dateFmt.format(d), // YYYY-MM-DD
    time,
  };
}

/**
 * Parse BCCSL date strings like "Sun Mar 1" into YYYY-MM-DD.
 * Uses registration year + season logic: Sep-Dec = regYear-1, Jan-Aug = regYear.
 */
export function parseBccslDate(str: string, regYear: number): string {
  const months: Record<string, number> = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };

  // Match patterns like "Sun Mar 1" or "Mar 1"
  const match = str.match(
    /(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat)?\s*([A-Z][a-z]{2})\s+(\d{1,2})/
  );
  if (!match) return "";

  const monthIdx = months[match[1]];
  if (monthIdx === undefined) return "";
  const day = parseInt(match[2], 10);

  // Sep-Dec belongs to the year before the registration year
  const year = monthIdx >= 8 ? regYear - 1 : regYear;

  const mm = String(monthIdx + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/**
 * Normalize time strings to HH:mm 24-hour format.
 * Handles: "9:00 AM PST", "8:30", "13:00", "1:30 PM", "08:30"
 */
export function normalizeTime(str: string): string {
  const cleaned = str.replace(/\s*(PST|PDT|PT)\s*/gi, "").trim();
  const match = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return "";

  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const ampm = match[3]?.toUpperCase();

  if (ampm === "PM" && hours < 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

/**
 * Parse age/gender strings like "Boys U15" or "Girls U13".
 */
export function parseAgeGender(str: string): {
  gender: string;
  ageBracket: string;
} {
  const match = str.match(/(Boys?|Girls?|Men|Women|Co-?ed)\s*(U\d+)?/i);
  if (!match) return { gender: "", ageBracket: "" };

  const genderRaw = match[1].toLowerCase();
  let gender = genderRaw;
  if (genderRaw === "boy" || genderRaw === "boys") gender = "boys";
  if (genderRaw === "girl" || genderRaw === "girls") gender = "girls";
  if (genderRaw === "men") gender = "men";
  if (genderRaw === "women") gender = "women";

  return {
    gender,
    ageBracket: match[2] ? match[2].toUpperCase() : "",
  };
}

/**
 * Parse BCCSL division strings like "Division 1a Girls" or "Div 2 Boys".
 */
export function parseBccslDivision(str: string): {
  division: string;
  gender: string;
} {
  const match = str.match(
    /(?:Division|Div)\s*(\d+[a-z]?)\s*(Boys?|Girls?|Men|Women)?/i
  );
  if (!match) return { division: str.trim(), gender: "" };

  const division = `Div ${match[1]}`;
  const genderRaw = (match[2] || "").toLowerCase();
  let gender = genderRaw;
  if (genderRaw === "boy" || genderRaw === "boys") gender = "boys";
  if (genderRaw === "girl" || genderRaw === "girls") gender = "girls";

  return { division, gender };
}
