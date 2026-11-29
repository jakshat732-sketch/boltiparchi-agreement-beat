import { describe, expect, it } from "vitest";
import { extractAgreement, extractAmount, parseDecision } from "@/lib/parchi/parse";
import { jobSummary, seedState } from "@/lib/parchi/store";

describe("agreement extraction", () => {
  it("extracts work and ₹350 from the Hinglish example", () => {
    expect(extractAgreement("Fan repair karna hai, labour 350 rupees.")).toEqual({ description: "Fan repair", amount: 350 });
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
