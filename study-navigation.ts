import { domains, lessons } from "./lessons";
import type { MouseEvent } from "react";

export const pagePaths = {
  "Study desk": "",
  Syllabus: "/syllabus",
  Flashcards: "/flashcards",
  Practice: "/practice",
  "Cheat sheet": "/cheat-sheet",
  Resources: "/resources",
  Account: "/account",
} as const;

export type Page = keyof typeof pagePaths;
const destinations = Object.keys(pagePaths) as Page[];
export const pages = destinations.filter((page) => page !== "Account");

export type StudyLocation =
  | { page: "Syllabus"; lesson?: number; domain?: number }
  | { page: "Practice"; run?: number }
  | { page: "Resources"; domain?: number }
  | { page: "Account"; mode?: "sign-in" | "sign-up" }
  | { page: "Study desk" | "Flashcards" | "Cheat sheet" };

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lessonSlugs = lessons.map((lesson) => slug(lesson.title));
const domainSlugs = domains.map(slug);

export function destination(route: StudyLocation) {
  if (route.page === "Account" && route.mode) return `#/${route.mode}`;
  if (route.page === "Syllabus") {
    if (route.lesson !== undefined) return `#/lesson/${lessonSlugs[route.lesson]}`;
    if (route.domain !== undefined && route.domain >= 0) return `#/syllabus/${domainSlugs[route.domain]}`;
  }
  if (route.page === "Resources" && route.domain !== undefined && route.domain >= 0) {
    return `#/resources/${domainSlugs[route.domain]}`;
  }
  return `#${pagePaths[route.page] || "/"}`;
}

export function historyRun(state: unknown) {
  const value = (state as { fieldnotesRun?: unknown } | null)?.fieldnotesRun;
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

export function followStudyLink(event: MouseEvent<HTMLAnchorElement>, navigate: () => void) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate();
}

export function parseLocation(hash: string, state: unknown): StudyLocation {
  if (hash === "#/sign-in" || hash === "#/sign-up") {
    return { page: "Account", mode: hash === "#/sign-in" ? "sign-in" : "sign-up" };
  }
  if (hash.startsWith("#/lesson/")) {
    const lesson = lessonSlugs.indexOf(hash.slice("#/lesson/".length));
    return lesson < 0 ? { page: "Syllabus" } : { page: "Syllabus", lesson };
  }
  if (hash.startsWith("#/syllabus/")) {
    const domain = domainSlugs.indexOf(hash.slice("#/syllabus/".length));
    return domain < 0 ? { page: "Syllabus" } : { page: "Syllabus", domain };
  }
  if (hash.startsWith("#/resources/")) {
    const domain = domainSlugs.indexOf(hash.slice("#/resources/".length));
    return domain < 0 ? { page: "Resources" } : { page: "Resources", domain };
  }
  const page = destinations.find((name) => destination({ page: name }) === hash);
  if (page === "Practice") return { page, run: historyRun(state) };
  return { page: page ?? "Study desk" };
}
