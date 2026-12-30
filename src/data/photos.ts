/*
 * The photos at the top of the home page, in order. To add one:
 *   1. put the file in src/photos/
 *   2. add one line below
 * The build resizes and compresses it, so the original can go in as is. This repository is public:
 * export the photo without its location first ("Location Information" off in Mac Photos).
 *
 * caption  what shows under the photo. Words only, the home page carries no figures.
 * alt      what a blind visitor hears: who is in it and what is happening.
 * focus    the part that must stay in frame, as "across% down%". Frames are 5 wide by 4 tall.
 */
export type Photo = { file: string; caption: string; alt: string; focus?: string };

export const photos: Photo[] = [
  { file: "headshot.jpg", caption: "Shivam Kanodia", alt: "Portrait of Shivam in a navy suit and light blue tie", focus: "50% 20%" },
  { file: "aggies-invent.jpg", caption: "Third place, Aggies Invent", alt: "Shivam in a navy suit, holding a large third place check for $1,500 from Aggies Invent", focus: "50% 60%" },
  { file: "problems-worth-solving.jpg", caption: "Honorable mention, Problems Worth Solving", alt: "Shivam between two Meloy Program hosts, holding a large honorable mention check for $250 from Problems Worth Solving" },
  { file: "clinicalhours-finalists.jpg", caption: "Pitching ClinicalHours as finalists", alt: "Shivam and his co-founder in suits, presenting ClinicalHours to a room", focus: "50% 20%" },
];
