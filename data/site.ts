// Central site settings — edit here instead of hunting through components.

/** Moment we got married (Asia/Bangkok, UTC+7). The "together" counter counts up from here. */
export const WEDDING_DATE_ISO = "2025-11-19T09:09:00+07:00";

/** Thailand has no DST, so a fixed offset is exact. */
export const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Public Google Drive folder with every wedding-day photo (~2000).
 * Shown as "view all / download" in the gallery. Leave empty to hide the button.
 */
export const FULL_ALBUM_URL = "https://drive.google.com/drive/folders/1cK1p-r9_H41TEqii74SRtbUIvFqoNF4O?usp=drive_link";
