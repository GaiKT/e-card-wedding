// Moments of the wedding day, shown in the "Wedding Day" recap timeline.
// `album` must match a Drive album folder title (without its "01 " prefix).
// When that album exists, its first photo becomes the card's cover and the card
// links to it in the gallery. Text lives in LanguageContext under recap.*.
export type RecapMoment = {
  time: string;
  key: string; // translation key suffix: recap.<key> / recap.<key>Desc
  icon: string;
  album?: string;
  highlight?: boolean;
};

export const recapMoments: RecapMoment[] = [
  { time: "06:30", key: "arrival", icon: "🌅", album: "แห่ขันหมาก" },
  { time: "07:09", key: "monks", icon: "🪷", album: "พิธีสงฆ์" },
  { time: "08:09", key: "ceremony", icon: "👰🏻🤵🏻", album: "พิธีแต่งงาน", highlight: true },
  { time: "09:09", key: "waterBlessing", icon: "🐚", album: "รดน้ำสังข์", highlight: true },
  { time: "10:00", key: "lunch", icon: "📸", album: "ถ่ายรูปกับแขก" },
];

export const VENUE = {
  th: "ศาลาประชาคมอำเภอหนองฉาง จังหวัดอุทัยธานี",
  en: "Nong Chang District Community Hall, Uthai Thani",
};
