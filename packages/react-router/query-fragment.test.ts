import { describe, expect, it } from "vitest";
import { parseFragment, parseQuery } from "./index";

describe("parseQuery", () => {
  it("parses a search string with or without the leading ?", () => {
    expect(parseQuery("?page=2&q=hello+world").get("q")).toBe("hello world");
    expect(parseQuery("page=2").get("page")).toBe("2");
  });

  it("supports repeated keys and empty input", () => {
    expect(parseQuery("?tag=a&tag=b").getAll("tag")).toEqual(["a", "b"]);
    expect([...parseQuery("")]).toEqual([]);
  });
});

describe("parseFragment", () => {
  it("strips the leading # and decodes", () => {
    expect(parseFragment("#section-2")).toBe("section-2");
    expect(parseFragment("plain")).toBe("plain");
    expect(parseFragment("#a%20b")).toBe("a b");
  });

  it("returns an empty fragment for empty input and tolerates bad encoding", () => {
    expect(parseFragment("")).toBe("");
    expect(parseFragment("#")).toBe("");
    expect(parseFragment("#%E0%A4%A")).toBe("%E0%A4%A");
  });
});
