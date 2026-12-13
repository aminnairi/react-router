import { describe, expect, it, vi } from "vitest";
import { getNavigationDirection, resolveTransition, slideLeftTransition, slideRightTransition, type Transition } from "./index";

const forwardTransition: Transition = (direction, next) => next();
const backwardTransition: Transition = (direction, next) => next();

describe("resolveTransition", () => {
  it("uses a plain transition function for both directions", () => {
    expect(resolveTransition(forwardTransition, "forward")).toBe(forwardTransition);
    expect(resolveTransition(forwardTransition, "backward")).toBe(forwardTransition);
  });

  it("selects the directional transition matching the direction", () => {
    const directional = { forward: forwardTransition, backward: backwardTransition };
    expect(resolveTransition(directional, "forward")).toBe(forwardTransition);
    expect(resolveTransition(directional, "backward")).toBe(backwardTransition);
  });

  it("falls back to the other direction, then to an instant transition", () => {
    const next = vi.fn();
    resolveTransition(undefined, "forward")("forward", next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe("slide transitions", () => {
  it("exports slideLeftTransition and slideRightTransition as transitions", () => {
    expect(typeof slideLeftTransition).toBe("function");
    expect(typeof slideRightTransition).toBe("function");
  });
});

describe("getNavigationDirection", () => {
  it("treats a push as forward and truncates the forward entries", () => {
    expect(getNavigationDirection(["a", "b"], 1, "/c", "push")).toEqual({ direction: "forward", stack: ["a", "b", "c"], index: 2 });
    expect(getNavigationDirection(["a", "b", "c"], 1, "/d", "push")).toEqual({ direction: "forward", stack: ["a", "b", "d"], index: 2 });
    expect(getNavigationDirection(["a", "b"], 1, "/b", "push")).toEqual({ direction: "forward", stack: ["a", "b"], index: 1 });
  });

  it("treats a popstate to the previous entry as backward (back button)", () => {
    expect(getNavigationDirection(["a", "b"], 1, "/a", "popstate")).toEqual({ direction: "backward", stack: ["a", "b"], index: 0 });
  });

  it("treats a popstate to the next entry as forward (forward button)", () => {
    expect(getNavigationDirection(["a", "b"], 0, "/b", "popstate")).toEqual({ direction: "forward", stack: ["a", "b"], index: 1 });
  });

  it("does not wrap around at the start of the stack on popstate", () => {
    expect(getNavigationDirection(["a", "b"], 0, "/a", "popstate")).toEqual({ direction: "backward", stack: ["a", "b"], index: 0 });
  });

  it("defaults an unknown popstate target to backward and replaces the current entry", () => {
    expect(getNavigationDirection(["a", "b"], 1, "/external", "popstate")).toEqual({ direction: "backward", stack: ["a", "external"], index: 1 });
  });
});
