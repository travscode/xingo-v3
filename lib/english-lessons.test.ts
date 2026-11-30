import { describe, expect, test } from "vitest";
import { englishLessonPath, englishLessons, getEnglishLesson, nextEnglishLesson } from "./english-lessons";

function allText(lesson: (typeof englishLessons)[number]) {
  return [
    lesson.title,
    lesson.metaTitle,
    lesson.description,
    lesson.excerpt,
    ...lesson.keywords,
    ...lesson.goals,
    ...lesson.warmUp,
    ...lesson.phrases.flatMap((p) => [p.phrase, p.use]),
    ...lesson.words.flatMap((w) => [w.word, w.meaning]),
    lesson.dialogue.title,
    ...lesson.dialogue.lines.map((line) => line.text),
    lesson.rolePlay.setting,
    lesson.rolePlay.a.role,
    ...lesson.rolePlay.a.tasks,
    lesson.rolePlay.b.role,
    ...lesson.rolePlay.b.tasks,
    ...lesson.speaking,
    lesson.tip.title,
    lesson.tip.text,
  ];
}

describe("free English lessons", () => {
  test("slugs, titles and meta are unique", () => {
    for (const key of ["slug", "title", "metaTitle", "description"] as const) {
      expect(new Set(englishLessons.map((lesson) => lesson[key])).size).toBe(englishLessons.length);
    }
  });

  test.each(englishLessons.map((lesson) => [lesson.slug, lesson] as const))("%s is well-formed", (_slug, lesson) => {
    expect(lesson.slug).toMatch(/^[a-z0-9-]+$/);
    expect(`${lesson.metaTitle} | XINGO`.length).toBeLessThanOrEqual(60);
    expect(lesson.description.length).toBeGreaterThanOrEqual(110);
    expect(lesson.description.length).toBeLessThanOrEqual(160);
    expect(lesson.goals.length).toBeGreaterThanOrEqual(2);
    expect(lesson.phrases.length).toBeGreaterThanOrEqual(4);
    expect(lesson.dialogue.lines.length).toBeGreaterThanOrEqual(4);
    expect(lesson.rolePlay.a.tasks.length).toBeGreaterThanOrEqual(3);
    expect(lesson.rolePlay.b.tasks.length).toBeGreaterThanOrEqual(3);
    expect(lesson.speaking.length).toBeGreaterThanOrEqual(3);
  });

  test("copy never says \"module\" (D-030)", () => {
    for (const lesson of englishLessons) {
      for (const text of allText(lesson)) expect(text, lesson.slug).not.toMatch(/\bmodules?\b/i);
    }
  });

  test("lookups and next-lesson links", () => {
    const [first] = englishLessons;
    expect(getEnglishLesson(first.slug)).toBe(first);
    expect(getEnglishLesson("nope")).toBeNull();
    expect(englishLessonPath(first.slug)).toBe(`/free-english-classes/${first.slug}`);
    expect(nextEnglishLesson(englishLessons[englishLessons.length - 1].slug)).toBe(first);
  });
});
