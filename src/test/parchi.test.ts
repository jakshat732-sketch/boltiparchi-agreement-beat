import { describe, expect, it } from "vitest";
import { extractAgreement, extractAmount, parseDecision } from "@/lib/parchi/parse";
import { jobSummary, seedState } from "@/lib/parchi/store";

describe("agreement extraction", () => {
  it("extracts work and ₹350 from the Hinglish example", () => {
    expect(extractAgreement("Fan repair karna hai, labour 350 rupees.")).toMatchObject({ description: "Fan repair", amount: 350, material: null });
  });
  it("handles the other test phrases", () => {
    expect(extractAgreement("Switchboard checking ke 200 rupaye lagenge.")).toMatchObject({ description: "Switchboard checking", amount: 200 });
    expect(extractAgreement("Extra wire ke 80 rupees lagenge.")).toMatchObject({ description: "Extra wire", amount: 80 });
    expect(extractAgreement("आप fan repair के लिए ₹350 labor charge confirm करना चाहते हैं?").amount).toBe(350);
  });
  it("never invents a missing price or material", () => {
    expect(extractAgreement("Fan repair karna hai")).toMatchObject({ amount: null, material: null });
  });
  it("splits explicit material from labour", () => {
    expect(extractAgreement("Geyser fitting labour 600 rupees, material 250 rupees")).toMatchObject({ amount: 600, material: 250 });
  });
  it("reads Hindi number words and Devanagari digits", () => {
    expect(extractAmount("teen sau pachas rupaye")).toBe(350);
    expect(extractAmount("मज़दूरी ३५० रुपये")).toBe(350);
  });
});

describe("customer decisions", () => {
  it("treats nahi as reject and haan as approve", () => {
    expect(parseDecision("nahi chahiye")).toBe("reject");
    expect(parseDecision("haan theek hai")).toBe("approve");
    expect(parseDecision("hmm")).toBeNull();
  });
});

describe("receipt total", () => {
  it("counts only approved items", () => {
    const job = seedState().jobs[0]!;
    expect(jobSummary(job).total).toBe(2200 + 450);
  });
});
