import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "../src/i18n";
import type { ProjectStep, Unit } from "../src/content/types";

// Final projects (out/project-work/PLAN.md, v1): one per track for the upper stage, last in the course, not graded; the
// student explains it in their own words and declares any AI use. University teachers given access read the results.
const m = vi.hoisted(() => ({
  auth: { user: { uid: "s1", displayName: "Sara" } as { uid: string; displayName: string } | null, profile: { name: "Sara" }, orgId: null as string | null, role: "learner" },
  addDoc: vi.fn(async () => ({ id: "x" })),
  storage: {
    ref: vi.fn((_: unknown, path: string) => ({ bucket: "b", fullPath: path })),
    uploadBytes: vi.fn(async (_ref: { fullPath: string }, _body: unknown, _meta?: unknown) => ({})),
    deleteObject: vi.fn(async (_ref: unknown) => {}),
  },
  call: vi.fn(async (_: unknown) => ({ id: "c1", queue: "staff", checks: [{ id: "repo", ok: true, en: "Repository found", ar: "وُجد المستودع" }], aiReview: null })),
  // The courseResults callable's answer (functions/src/access.ts): a field a row doesn't have comes as null.
  courseResults: vi.fn(async (_: unknown): Promise<unknown> => ({ more: false,
    results: [{ uid: "s1", lessonId: "ai-s3-1", accuracy: 0.8, completedAt: null }, { uid: "s2", lessonId: "ai-s3-1", accuracy: 0.5, completedAt: null }],
    work: [{ id: "w1", uid: "s1", lessonId: "ai-s3-cap", stepId: null, text: "My leaf model", final: true, explain: "It looks at the nearest leaves", aiUse: "none", name: "Sara", fileUrl: null, fileName: null, files: [], createdAt: null }] })),
  // courseAccess/{uid}, the teacher's own grant: the one thing /results still reads from Firestore itself.
  grant: { units: ["ai-s3"] } as Record<string, unknown> | null,
}));
vi.mock("../src/auth/AuthProvider", () => ({ useAuth: () => m.auth }));
vi.mock("../src/fb", () => ({ loadFirebase: async () => ({ db: {}, storage: () => ({}) }), call: (name: string) => (name === "courseResults" ? m.courseResults : m.call) }));
vi.mock("../src/firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({
  addDoc: m.addDoc, collection: (...p: unknown[]) => p, serverTimestamp: () => "now",
  doc: (...p: unknown[]) => p, getDoc: async () => ({ exists: () => !!m.grant, data: () => m.grant }), getDocs: async () => ({ docs: [] }),
}));
vi.mock("firebase/storage", () => m.storage);

const { ProjectView } = await import("../src/lesson/ProjectView");
const { CourseResults } = await import("../src/results/CourseResults");

const CONTENT = {
  loadCatalog: async () => ({ version: 1, units: [{ id: "ai-s3", title: { en: "Train your own model" } }] }) as never,
  loadUnit: async () => JSON.parse(readFileSync(join(__dirname, "../../../content/units/ai-s3.json"), "utf8")) as Unit,
};
const TRACKS = ["agents", "ai", "aisec", "code", "cyber", "data", "ds", "iot", "opt", "robotics"];
const unit = (t: string) => JSON.parse(readFileSync(join(__dirname, `../../../content/units/${t}-s3.json`), "utf8")) as Unit;

const capstone = (t: string) => JSON.parse(readFileSync(join(__dirname, `../../../content/units/${t}-capstone.json`), "utf8")) as Unit;

describe("final projects in the content", () => {
  it.each(TRACKS)("%s-s3 keeps its lessons but no longer has a final project (the capstone replaced it)", (t) => {
    const u = unit(t);
    expect(u.lessons.some((l) => l.id === `${t}-s3-cap`)).toBe(false);
    expect(JSON.stringify(u)).not.toContain('"final":true');
    expect(u.lessons.slice(0, 4).every((l) => l.steps.some((s) => s.type === "project"))).toBe(true); // the milestones
  });
  it.each(TRACKS)("%s-capstone has three stages (description, starter, submission), no questions and no score", (t) => {
    const u = capstone(t);
    expect(u.kind).toBe("capstone");
    expect(u.level).toBe(3);
    expect(u.lessons.map((l) => l.id)).toEqual([`${t}-capstone-description`, `${t}-capstone-starter`, `${t}-capstone-submission`]);
    const GRADED_TYPES = new Set(["mcq", "multi", "truefalse", "order", "match", "fill", "short", "numeric", "categorize", "hotspot"]);
    for (const l of u.lessons) expect(l.steps.some((s) => GRADED_TYPES.has(s.type)), `${l.id}: no questions`).toBe(false);
    for (const l of u.lessons.slice(0, 2)) expect(JSON.stringify(l)).not.toContain('"final":true');
    const last = u.lessons[2];
    const projects = last.steps.filter((s) => s.type === "project") as ProjectStep[];
    expect(projects.length).toBeGreaterThan(0);
    const p = projects[projects.length - 1];
    expect(p.final).toBe(true);
    expect(p.evidence?.some((e) => e.kind === "repo")).toBe(true);
    expect(p.starterRepo).toBeTruthy();
    expect(p.rubric.length).toBeGreaterThanOrEqual(3);
    for (const s of last.steps) expect(JSON.stringify(s)).toContain('"ar"');
  });
});
/** The ai capstone's final milestone without its capstone fields: a plain final project. */
const capStep = () => capstone("ai").lessons.at(-1)!.steps.find((s) => s.type === "project") as ProjectStep;
const step = (): ProjectStep => ({ type: "project", id: "final", final: true, prompt: { en: "Your final project", ar: "مشروعك النهائي" }, task: { en: "Build it", ar: "ابنيه" }, deliverable: { en: "A short write-up", ar: "وصف قصير" }, rubric: [{ criterion: { en: "Works", ar: "يشتغل" } }, { criterion: { en: "Explained", ar: "مشروح" } }, { criterion: { en: "Honest about AI", ar: "صادق" } }] }) as unknown as ProjectStep;
const view = () => render(<I18nProvider lang="en"><ProjectView step={step()} lessonId="ai-s3-cap" unitId="ai-s3" onReady={() => {}} /></I18nProvider>);

describe("a final project", () => {
  beforeEach(() => { localStorage.clear(); m.addDoc.mockClear(); Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true }); });

  it("needs the work, an own-words explanation and an AI-use answer before it can be sent", async () => {
    view();
    const send = screen.getByRole("button", { name: "Send my final project" }) as HTMLButtonElement;
    fireEvent.change(screen.getByLabelText("Your evidence"), { target: { value: "My leaf model" } });
    expect(send.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Explain how it works, in your own words"), { target: { value: "Nearest leaves vote" } });
    expect(send.disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Yes, I used AI for part of it" }));
    expect(send.disabled).toBe(true); // say how
    fireEvent.change(screen.getByLabelText("Which tool, what for, and what you changed yourself"), { target: { value: "A chatbot fixed my spelling" } });
    expect(send.disabled).toBe(false);
    fireEvent.click(send);
    // No organization: no teacher sees it, Darsi's team does.
    expect(await screen.findByText("Sent. The Darsi team can see your final project now, and any reply shows here and in My projects.")).toBeTruthy();
    expect(m.addDoc).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      unitId: "ai-s3", lessonId: "ai-s3-cap", final: true, explain: "Nearest leaves vote", aiUse: "A chatbot fixed my spelling", status: "submitted", name: "Sara",
    }));
    expect(localStorage.getItem("darsi-project-draft:ai-s3-cap:final")).toBeNull();
    expect(screen.queryByRole("spinbutton")).toBeNull(); // nothing to score
  });

  it("keeps the writing on the phone, and offline it says so instead of sending", () => {
    const { unmount } = view();
    fireEvent.change(screen.getByLabelText("Your evidence"), { target: { value: "Draft text" } });
    unmount();
    view();
    expect((screen.getByLabelText("Your evidence") as HTMLTextAreaElement).value).toBe("Draft text");
    Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
    fireEvent.change(screen.getByLabelText("Explain how it works, in your own words"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("radio", { name: "No, I did it without AI" }));
    fireEvent.click(screen.getByRole("button", { name: "Send my final project" }));
    expect(screen.getByText(/You're offline/)).toBeTruthy();
    expect(m.addDoc).not.toHaveBeenCalled();
  });

  it("is written in Arabic too, with no middle dot", () => {
    const ar = JSON.parse(readFileSync(join(__dirname, "../src/i18n/ar.json"), "utf8")) as Record<string, string>;
    const en = JSON.parse(readFileSync(join(__dirname, "../src/i18n/en.json"), "utf8")) as Record<string, string>;
    for (const k of Object.keys(en).filter((k) => /^(project\.|results\.|access\.)/.test(k))) {
      expect(ar[k], k).toBeTruthy();
      expect(ar[k]).not.toContain("·");
    }
  });
});

describe("course results for a university teacher", () => {
  it("shows each student's scores and final projects, read only", async () => {
    m.auth = { ...m.auth, user: { uid: "t1", displayName: "Dr Amal" }, role: "learner" };
    render(<I18nProvider lang="en"><MemoryRouter><CourseResults content={CONTENT} /></MemoryRouter></I18nProvider>);
    expect(await screen.findByText("Scores per lesson")).toBeTruthy();
    expect(screen.getAllByText("Sara").length).toBeGreaterThan(0);
    expect(screen.getByText("Student 2")).toBeTruthy();
    // On a phone the row is a card: the student across its top, then each lesson's score under the lesson's title.
    const card = Array.from(screen.getByText("Student 2").closest("tr")!.querySelectorAll("td")).map((c) => c.getAttribute("data-cell"));
    expect(card[0]).toBe("main");
    expect(card.length).toBeGreaterThan(1);
    expect(card.slice(1).every((x) => x === null)).toBe(true);
    expect(screen.getAllByText("80%").length).toBeGreaterThan(0);
    expect(screen.getByText("It looks at the nearest leaves")).toBeTruthy();
    expect(screen.getByText("No AI used")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /approve|revise|save/i })).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    // Read through the audited callable (which keeps the grant's organizations), never with the phone's own queries.
    expect(m.courseResults).toHaveBeenCalledWith({ unitId: "ai-s3" });
    expect(screen.queryByText(/more results than one page/)).toBeNull();
  });

  it("says so when the server reached its cap, and words a refusal (the grant ended) in the teacher's language", async () => {
    m.auth = { ...m.auth, user: { uid: "t1", displayName: "Dr Amal" }, role: "learner" };
    m.courseResults.mockImplementationOnce(async () => ({ results: [], work: [], more: true }));
    const first = render(<I18nProvider lang="en"><MemoryRouter><CourseResults content={CONTENT} /></MemoryRouter></I18nProvider>);
    expect(await screen.findByText(/more results than one page/)).toBeTruthy();
    first.unmount();
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    m.courseResults.mockImplementationOnce(async () => { throw Object.assign(new Error("You have no access to this course's results."), { code: "functions/permission-denied", details: { reason: "no-grant" } }); });
    render(<I18nProvider lang="ar"><MemoryRouter><CourseResults content={CONTENT} /></MemoryRouter></I18nProvider>);
    expect((await screen.findByRole("alert")).textContent).toContain("ليست لك صلاحية رؤية نتائج هذه الدورة");
    expect(screen.queryByText(/You have no access/)).toBeNull();
    logged.mockRestore();
  });
});

describe("a capstone milestone", () => {
  beforeEach(() => { localStorage.clear(); m.call.mockClear(); m.addDoc.mockClear(); Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true }); });
  const capView = () => render(<I18nProvider lang="en"><ProjectView step={capStep()} lessonId="ai-capstone-5" unitId="ai-capstone" onReady={() => {}} /></I18nProvider>);

  it("needs a GitHub repository and a readable darsi-check.json, then sends through checkCapstone, not straight to Firestore", async () => {
    capView();
    expect(screen.getByRole("link", { name: /darsi-org\/ai-capstone/ })).toBeTruthy();
    const send = screen.getByRole("button", { name: "Check and send" }) as HTMLButtonElement;
    fireEvent.change(screen.getByLabelText("Your evidence"), { target: { value: "My classifier" } });
    fireEvent.change(screen.getByLabelText("Explain how it works, in your own words"), { target: { value: "It counts words" } });
    fireEvent.click(screen.getByRole("radio", { name: "No, I did it without AI" }));
    fireEvent.change(screen.getByLabelText("Your GitHub repository"), { target: { value: "https://gitlab.com/me/x" } });
    expect(send.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Your GitHub repository"), { target: { value: "https://github.com/sara/ai-capstone" } });
    expect(send.disabled).toBe(true); // the demo link (url evidence) and the check file are still missing
    fireEvent.change(screen.getByLabelText(/Links to your work/), { target: { value: "https://huggingface.co/spaces/sara/demo" } });
    expect(send.disabled).toBe(true);
    const file = new File(['{"darsi":1,"track":"ai","milestones":{}}'], "darsi-check.json", { type: "application/json" });
    fireEvent.change(document.querySelector('input[accept="application/json,.json"]')!, { target: { files: [file] } });
    await vi.waitFor(() => expect(send.disabled).toBe(false));
    fireEvent.click(send);
    expect(await screen.findByText(/The Darsi team reviews it/)).toBeTruthy();
    expect(screen.getByText("Repository found")).toBeTruthy();
    expect(m.call).toHaveBeenCalledWith(expect.objectContaining({ unitId: "ai-capstone", lessonId: "ai-capstone-5", repo: "https://github.com/sara/ai-capstone", links: ["https://huggingface.co/spaces/sara/demo"], aiUse: "none" }));
    expect(m.addDoc).not.toHaveBeenCalled();
  });

  it("says why when checkCapstone refuses a send (the day's sends used up), not 'check your connection', and keeps the work", async () => {
    m.call.mockImplementationOnce(async () => { throw Object.assign(new Error("capstone-limit"), { code: "functions/resource-exhausted" }); });
    capView();
    fireEvent.change(screen.getByLabelText("Your evidence"), { target: { value: "My classifier" } });
    fireEvent.change(screen.getByLabelText("Explain how it works, in your own words"), { target: { value: "It counts words" } });
    fireEvent.click(screen.getByRole("radio", { name: "No, I did it without AI" }));
    fireEvent.change(screen.getByLabelText("Your GitHub repository"), { target: { value: "https://github.com/sara/ai-capstone" } });
    fireEvent.change(screen.getByLabelText(/Links to your work/), { target: { value: "https://huggingface.co/spaces/sara/demo" } });
    fireEvent.change(document.querySelector('input[accept="application/json,.json"]')!, { target: { files: [new File(['{"darsi":1,"track":"ai","milestones":{}}'], "darsi-check.json", { type: "application/json" })] } });
    const send = screen.getByRole("button", { name: "Check and send" }) as HTMLButtonElement;
    await vi.waitFor(() => expect(send.disabled).toBe(false));
    fireEvent.click(send);
    expect(await screen.findByText(/sent as many milestones as you can today/)).toBeTruthy();
    expect(screen.queryByText(/Check your connection/)).toBeNull();
    expect((screen.getByLabelText("Your evidence") as HTMLTextAreaElement).value).toBe("My classifier");
    expect((screen.getByRole("button", { name: "Check and send" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("deletes the files a refused send put up (nothing was written), and keeps them when the send went through", async () => {
    const send = async () => {
      fireEvent.change(screen.getByLabelText("Your evidence"), { target: { value: "My classifier" } });
      fireEvent.change(screen.getByLabelText("Explain how it works, in your own words"), { target: { value: "It counts words" } });
      fireEvent.click(screen.getByRole("radio", { name: "No, I did it without AI" }));
      fireEvent.change(screen.getByLabelText("Your GitHub repository"), { target: { value: "https://github.com/sara/ai-capstone" } });
      fireEvent.change(screen.getByLabelText(/Links to your work/), { target: { value: "https://huggingface.co/spaces/sara/demo" } });
      fireEvent.change(document.querySelector('input[accept="application/json,.json"]')!, { target: { files: [new File(['{"darsi":1,"track":"ai","milestones":{}}'], "darsi-check.json", { type: "application/json" })] } });
      fireEvent.change(document.querySelector('input[accept^="image/"]')!, { target: { files: [new File(["%PDF"], "report.pdf", { type: "application/pdf" })] } });
      const button = screen.getByRole("button", { name: "Check and send" }) as HTMLButtonElement;
      await vi.waitFor(() => expect(button.disabled).toBe(false));
      fireEvent.click(button);
    };
    m.storage.uploadBytes.mockClear(); m.storage.deleteObject.mockClear();
    m.call.mockImplementationOnce(async () => { throw Object.assign(new Error("bad:files"), { code: "functions/invalid-argument" }); });
    const first = capView();
    await send();
    expect(await screen.findByText(/Something you sent wasn't accepted/)).toBeTruthy();
    const up = m.storage.uploadBytes.mock.calls[0][0];
    // The address checkCapstone checks: the uploaded object's, in the app's bucket, without a download token.
    expect((m.call.mock.calls[0][0] as { files: { url: string }[] }).files[0].url).toBe(`https://firebasestorage.googleapis.com/v0/b/b/o/${encodeURIComponent(up.fullPath)}`);
    await vi.waitFor(() => expect(m.storage.deleteObject).toHaveBeenCalledWith(up));
    first.unmount(); localStorage.clear(); m.call.mockClear(); m.storage.deleteObject.mockClear();
    capView();
    await send();
    expect(await screen.findByText(/The Darsi team reviews it/)).toBeTruthy();
    expect(m.storage.deleteObject).not.toHaveBeenCalled();
  });
});
