// Letters to our future selves. Import this ONLY from server code (app/page.tsx):
// the page strips `body` from letters that are still locked, so their text never
// reaches the browser before `unlockAt`. The page re-renders hourly (revalidate).
//
// Note: this hides letters from the website, not from anyone who can read this
// git repository.

export type CapsuleLetter = {
  id: string;
  from: string;
  to: string;
  title: string;
  /** ISO time with +07:00, e.g. "2027-11-19T00:00:00+07:00" */
  unlockAt: string;
  body: string;
};

export const capsuleLetters: CapsuleLetter[] = [
  {
    id: "2027-gai",
    from: "ไก่",
    to: "โดนัท",
    title: "ถึงเธอ ในวันครบรอบ 2 ปี",
    unlockAt: "2027-11-19T00:00:00+07:00",
    body: "TODO: เขียนจดหมายถึงโดนัทตรงนี้",
  },
  {
    id: "2027-donut",
    from: "โดนัท",
    to: "ไก่",
    title: "ถึงเธอ ในวันครบรอบ 2 ปี",
    unlockAt: "2027-11-19T00:00:00+07:00",
    body: "TODO: เขียนจดหมายถึงไก่ตรงนี้",
  },
  {
    id: "2030-us",
    from: "ไก่ & โดนัท",
    to: "เราสองคนในอีก 5 ปี",
    title: "ครบรอบ 5 ปี",
    unlockAt: "2030-11-19T00:00:00+07:00",
    body: "TODO: เขียนถึงตัวเราในอีก 5 ปีข้างหน้า",
  },
];

export type PublicCapsuleLetter = Omit<CapsuleLetter, "body"> & {
  body: string | null;
};

/** Removes the body of every letter that is still locked at `nowMs`. */
export function toPublicLetters(nowMs: number): PublicCapsuleLetter[] {
  return capsuleLetters
    .map((l) => ({
      ...l,
      body: nowMs >= Date.parse(l.unlockAt) ? l.body : null,
    }))
    .sort((a, b) => a.unlockAt.localeCompare(b.unlockAt));
}
