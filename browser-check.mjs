import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { fresh, makeRun, questions } from "./state.ts";
import { domains, guide, lessons } from "./lessons.ts";
import { recallScenarios } from "./cheat-sheet-practice.ts";
import { featuredVideos, resources } from "./resources.ts";
import { tmpdir } from "node:os";
import { join } from "node:path";
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const url = process.env.FIELDNOTES_SMOKE_URL || new URL("./dist-portable/index.html", import.meta.url).href;
  const stateKey = "fieldnotes.ccdv.v1";
  const state = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), stateKey);
  const home = () => p.getByRole("link", { name: "Fieldnotes home" }).click();
  const nav = async (name) => {
    const menu = p.getByRole("button", { name: "Open navigation" });
    if (await menu.isVisible()) await menu.click();
    await p.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name, exact: true }).click();
  };
  await p.goto(url);
  await p.getByRole("heading", { name: "Your study desk" }).waitFor();
  await p.screenshot({ path: join(tmpdir(), "fieldnotes-desk.png") });
  assert.deepEqual(await p.locator(".desk-tool [data-glyph]").evaluateAll((icons) => icons.map((icon) => icon.dataset.glyph)), ["cards", "practice", "reference"]);
  const map = p.getByRole("region", { name: "Follow the agent loop." });
  const observe = map.getByRole("button", { name: "Observe", exact: true });
  await observe.focus();
  await p.keyboard.press("Enter");
  assert.equal(await observe.getAttribute("aria-pressed"), "true");
  assert.equal(await map.locator(".terrain [data-active=true]").getAttribute("data-stage"), "Answer");
  await map.getByText("Claude reads the tool result", { exact: false }).waitFor();
  await map.getByRole("radio", { name: "Another customer" }).check();
  await map.getByText("Please provide an order from your account.").waitFor();
  assert.equal(await map.locator(".terrain [data-active=true]").getAttribute("data-stage"), "Clarify");
  assert.equal(await map.locator(".terrain [data-active=true] [data-glyph]").getAttribute("data-glyph"), "messages");
  await nav("Syllabus");
  const lessonMarks = p.locator(".chapter-lesson [data-glyph]");
  await lessonMarks.first().waitFor();
  const marks = await lessonMarks.evaluateAll((icons) => icons.map((icon) => icon.getAttribute("data-glyph")));
  assert.equal(marks.length, lessons.length);
  assert.equal(new Set(marks).size, lessons.length);
  assert.deepEqual(marks.slice(0, 3), ["architecture", "loop", "diagnose"]);
  assert.equal(await lessonMarks.first().getAttribute("aria-hidden"), "true");
  await home();
  await p
    .getByRole("button", { name: "Applications and Integration", exact: false })
    .click();
  await p.getByRole("heading", { name: "Applications and Integration", exact: true }).waitFor();
  assert.equal(await p.locator(".chapter").count(), 1);
  await home();
  await p.getByRole("link", { name: "Start lesson" }).click();
  await p.getByRole("button", { name: "A predefined workflow" }).click();
  await home();
  await p.getByRole("link", { name: "Next lesson" }).click();
  await p.getByRole("heading", { name: "The agent loop", exact: true }).waitFor();
  await p.locator(".steps button").nth(1).click();
  await p
    .getByRole("button", {
      name: "Keep retrying until the output budget is exhausted",
    })
    .click();
  await p.getByText("Incorrect", { exact: true }).waitFor();
  await home();
  await p.locator(".desk-review").getByRole("link", { name: lessons[1].title }).click();
  await p.getByRole("heading", { name: lessons[1].title }).waitFor();
  await nav("Flashcards");
  const first = await p.locator("#flash-prompt").innerText();
  await p.getByRole("button", { name: "Reveal answer" }).click();
  await p.getByRole("button", { name: "Again", exact: true }).click();
  const next = await p.locator("#flash-prompt").innerText();
  assert.notEqual(first, next);
  const queue = (await state()).review;
  const previous = p.getByRole("button", { name: "Previous card" });
  await previous.click();
  assert.equal(await p.locator("#flash-prompt").innerText(), first);
  assert.equal(await previous.count(), 0);
  await p.getByRole("button", { name: "Reveal answer" }).click();
  await p.getByRole("button", { name: "Again", exact: true }).click();
  assert.deepEqual((await state()).review, queue);
  await p.reload();
  assert.equal(await p.locator("#flash-prompt").innerText(), next);
  await home();
  await p.getByRole("link", { name: "Resume flashcards" }).click();
  await p.getByRole("button", { name: "Reveal answer" }).click();
  await p.getByRole("button", { name: "Tomorrow" }).click();
  assert.deepEqual((await state()).review, { total: queue.total, queue: queue.queue.slice(1) });
  await previous.click();
  assert.deepEqual((await state()).review, queue);
  assert.equal(await p.locator("#flash-prompt").innerText(), next);
  await p.getByRole("button", { name: "Reveal answer" }).click();
  await p.getByRole("button", { name: "In a week" }).click();
  assert.ok((await state()).due[queue.queue[0]] > Date.now() + 6 * 86400000);
  await home();
  await p.getByRole("link", { name: "Set your exam date" }).click();
  assert.equal(new URL(p.url()).hash, "#study-progress");
  const date = new Date();
  const tomorrow = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + 1)).toISOString().slice(0, 10);
  await p.locator("#exam-date").fill(tomorrow);
  await p.getByText("Your exam is tomorrow.", { exact: true }).waitFor();
  await p.reload();
  await p.getByText("Your exam is tomorrow.", { exact: true }).waitFor();
  assert.equal(await p.locator("#exam-date").inputValue(), tomorrow);
  await nav("Practice");
  await p.getByRole("button", { name: "Start challenge" }).click();
  for (let i = 0; i < 10; i++) {
    const s = await state(),
      q = questions[s.runs[0].items[i]];
    await p
      .getByText("Question " + (i + 1) + " of 10", { exact: true })
      .waitFor();
    assert.equal(
      await p.getByRole("button", { name: "Next question" }).count(),
      0,
    );
    let ans = [...q.key];
    if (i === 0) ans = [q.options.findIndex((_, idx) => !ans.includes(idx))];
    if (i === 3) ans[1] = q.options.findIndex((_, idx) => !q.key.includes(idx) && (q.mode !== "pair" || idx >= 3));
    for (const k of ans) await p.locator(".quiz .option").nth(k).click();
    await p.getByRole("button", { name: "Check answer" }).click();
    await p
      .getByRole("status")
      .getByText(
        i === 0 ? "Incorrect" : i === 3 ? "Partially correct" : "Correct",
        { exact: true },
      )
      .waitFor();
    if (i === 2) {
      await p.reload();
      await p.getByText("Question 3 of 10").waitFor();
    }
    await p
      .getByRole("button", { name: i === 9 ? "View results" : "Next question" })
      .click();
  }
  await p.getByRole("heading", { name: "Round complete" }).waitFor();
  await p.getByRole("button", { name: /^Needs review/ }).waitFor();
  await nav("Practice");
  await p.getByRole("button", { name: "Start timed mock" }).click();
  await p.getByText("Question 1 of 70").waitFor();
  const mock = (await state()).runs[1];
  const firstMock = questions[mock.items[0]];
  const advanceMock = p.getByRole("button", { name: "Save and continue" });
  assert.ok(await advanceMock.isDisabled());
  await p.getByRole("timer", { name: "Time remaining" }).waitFor();
  for (const k of firstMock.key) await p.locator(".quiz .option").nth(k).click();
  await advanceMock.click();
  await p.getByText("Question 2 of 70").waitFor();
  assert.deepEqual((await state()).runs[1].responses, [firstMock.key]);
  assert.equal(await p.getByText("Correct", { exact: true }).count(), 0);
  await p.evaluate((k) => {
    const s = JSON.parse(localStorage[k]);
    s.runs[1].end = Date.now() - 1000;
    localStorage[k] = JSON.stringify(s);
  }, stateKey);
  await p.reload();
  await p.getByRole("heading", { name: "Round complete" }).waitFor();
  await p.getByRole("button", { name: "Show all domain scores" }).click();
  assert.equal(await p.locator(".round-coverage button").count(), 8);
  await p.locator(".round-coverage button").first().click();
  await p.waitForFunction(() => document.activeElement.id === "round-answers-title");
  assert.ok(await p.locator(".round-answer").count() < 60);
  await p.getByRole("button", { name: "Clear domain filter" }).click();
  await p.getByRole("button", { name: "All answers 70" }).click();
  assert.equal(await p.locator(".round-answer").count(), 70);
  assert.equal(await p.locator(".round-answer-copy").count(), 0);
  await p.locator(".round-answer summary").first().press("Enter");
  await p.locator(".round-answer-copy").waitFor();
  assert.equal(await p.locator(".round-answer-copy").count(), 1);
  await home();
  assert.equal(await p.getByRole("link", { name: "Resume timed mock" }).count(), 0);
  assert.equal((await state()).runs[1].done, true);
  await nav("Cheat sheet");
  await p.getByRole("heading", { name: "Five-minute review" }).waitFor();
  const sheet = p.locator(".ccdv-sheet");
  assert.equal(await sheet.getByRole("link", { name: /^Review lesson on / }).count(), lessons.length);
  for (const domain of domains) await sheet.getByRole("heading", { name: domain, exact: true }).waitFor();
  assert.equal(await sheet.getByRole("link", { name: /official sample questions/ }).getAttribute("href"), `${guide}#page=9`);
  const studyVideos = sheet.getByRole("list", { name: "Recommended YouTube videos for the two-day plan" }).getByRole("link");
  assert.deepEqual(await studyVideos.evaluateAll((links) => links.map((link) => link.href)), featuredVideos.map((item) => item.url));
  const sheetIndex = sheet.getByRole("navigation", { name: "Cheat sheet sections" });
  await sheetIndex.getByRole("button", { name: "Recall practice" }).press("Enter");
  await p.waitForFunction(() => document.activeElement.id === "ccdv-recall");
  const reveal = sheet.getByRole("button", { name: /^Reveal answer for / });
  assert.equal(await reveal.count(), recallScenarios.length);
  const firstAnswer = sheet.getByText(recallScenarios[0].answer, { exact: true });
  assert.equal(await firstAnswer.isVisible(), false);
  await reveal.first().press("Enter");
  await firstAnswer.waitFor();
  await sheet.getByRole("button", { name: /^Hide answer for / }).press("Enter");
  assert.equal(await firstAnswer.isVisible(), false);
  await p.emulateMedia({ media: "print" });
  assert.equal(await firstAnswer.isVisible(), true);
  assert.equal(await sheetIndex.isVisible(), false);
  await p.emulateMedia({ media: "screen" });
  for (const width of [320, 390]) {
    await p.setViewportSize({ width, height: 844 });
    const jump = sheet.getByRole("combobox", { name: "Jump to a cheat sheet section" });
    await jump.selectOption("integration");
    await p.waitForFunction(() => document.activeElement.id === "ccdv-integration");
    assert.ok(await sheet.evaluate((element) => element.scrollWidth <= element.clientWidth));
  }
  await p.setViewportSize({ width: 1440, height: 1000 });
  const lessonLink = sheet.getByRole("link", { name: `Review lesson on ${lessons[0].title}`, exact: true });
  await lessonLink.click();
  await p.getByRole("heading", { name: lessons[0].title, exact: true }).waitFor();
  await p.getByRole("link", { name: "Manage progress", exact: true }).click();
  if (new URL(url).protocol === "file:") {
    await p.getByText("Cloud backup is available on hosted Fieldnotes.", { exact: false }).waitFor();
    assert.equal(await p.getByRole("button", { name: "Retry cloud connection" }).count(), 0);
  }
  const pre = await state();
  await p.locator("input[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await p.getByText("This backup is invalid.", { exact: false }).waitFor();
  assert.deepEqual(await state(), pre);
  const downloaded = p.waitForEvent("download");
  await p.getByRole("button", { name: "Export backup" }).click();
  const exported = await downloaded;
  assert.equal(exported.suggestedFilename(), "fieldnotes-progress.json");
  const backupPath = await exported.path();
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.getByRole("heading", { name: "File backup" }).waitFor();
  const beforeRestore = await state();
  const filePreview = p.getByRole("region", { name: "Preview backup" });
  const chooseFile = p.getByRole("button", { name: "Choose backup file" });
  await p.locator("input[type=file]").setInputFiles(backupPath);
  await filePreview.waitFor();
  await p.waitForFunction(() => document.activeElement.id === "file-preview-title");
  await filePreview.getByRole("heading", { name: "Selected backup" }).waitFor();
  assert.deepEqual(await state(), beforeRestore);
  await filePreview.getByRole("button", { name: "Cancel" }).click();
  assert.equal(await filePreview.count(), 0);
  assert.equal(await chooseFile.evaluate((button) => button === document.activeElement), true);
  assert.deepEqual(await state(), beforeRestore);
  await p.locator("input[type=file]").setInputFiles(backupPath);
  await filePreview.getByRole("button", { name: "Restore to this device" }).click();
  await p.getByText("Progress restored.", { exact: false }).waitFor();
  assert.deepEqual(await state(), pre);
  for (const [width, height] of [
    [375, 812],
    [812, 375],
    [768, 900],
    [1024, 900],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await p.setViewportSize({ width: 375, height: 812 });
  await p.screenshot({
    path: join(tmpdir(), "fieldnotes-mobile.png"),
    fullPage: true,
  });
  await p.addStyleTag({ content: "html { font-size: 21px !important; }" });
  assert.ok(await map.getByRole("button", { name: "Observe" }).isVisible());
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.setViewportSize({ width: 390, height: 844 });
  const menu = p.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await p.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  await nav("Resources");
  const resourceLinks = p.locator(".resource-list a");
  const domainPicker = p.getByRole("combobox", { name: "Exam domain" });
  const videoFilter = p.getByRole("button", { name: "YouTube", exact: true });
  assert.equal(await resourceLinks.count(), resources.length);
  assert.equal(await resourceLinks.locator("[data-glyph=reference]").count(), resources.filter((item) => !item.video).length);
  const featuredLinks = resourceLinks.filter({ has: p.locator(".resource-video-label") });
  assert.deepEqual(await featuredLinks.evaluateAll((links) => links.map((link) => link.href)), featuredVideos.map((item) => item.url));
  assert.equal(await resourceLinks.first().getAttribute("data-video-pick"), "Watch first");
  await videoFilter.click();
  assert.deepEqual(await resourceLinks.evaluateAll((links) => links.map((link) => link.href)), resources.filter((item) => item.video).map((item) => item.url));
  assert.equal(await resourceLinks.locator("[data-glyph=video]").count(), resources.filter((item) => item.video).length);
  assert.equal(await resourceLinks.first().getAttribute("href"), featuredVideos[0].url);
  await domainPicker.selectOption({ label: "Eval, Testing, and Debugging" });
  await p.getByRole("status").getByText("0 resources", { exact: true }).waitFor();
  await p.getByRole("button", { name: "See reading", exact: true }).click();
  await p.getByRole("link", { name: /Build an evaluation/ }).waitFor();
  assert.equal(await resourceLinks.count(), resources.filter((item) => item.domains.includes(3)).length);
  await nav("Syllabus");
  await p.getByRole("link", { name: "Study resources for Tools and MCP" }).click();
  assert.equal(new URL(p.url()).hash, "#/resources/tools-and-mcp");
  await p.reload();
  assert.equal(await domainPicker.inputValue(), "7");
  assert.equal(await resourceLinks.count(), resources.filter((item) => item.domains.includes(7)).length);
  const clockDate = Date.now();
  const liveMock = makeRun(fresh(), true);
  liveMock.end = clockDate + 60000;
  await p.clock.install({ time: clockDate });
  await p.evaluate(({ key, liveMock, empty }) => localStorage.setItem(key, JSON.stringify({ ...empty, runs: [liveMock] })), {
    key: stateKey, liveMock, empty: fresh(),
  });
  await p.goto(`${url}#/`);
  await p.reload();
  await p.getByRole("link", { name: "Resume timed mock" }).click();
  await p.getByRole("button", { name: "Save and continue" }).waitFor();
  await p.clock.fastForward(60000);
  await p.getByRole("heading", { name: "Round complete" }).waitFor();
  await p.waitForFunction(() => document.activeElement.id === "round-review-title");
  assert.deepEqual(errors, []);
  console.log(
    "Browser checks passed for responsive layouts, the agent loop, lesson review, flashcard order, the exam date, all ten practice questions, mock expiry, the cheat sheet, resources, and file backup.",
  );
} finally {
  await b.close();
}
