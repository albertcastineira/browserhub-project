import { describe, expect, it } from "vitest";
import { parseBrowserData } from "./browserData";
import { normalizeExternalUrl } from "../utils/helpers";

describe("BrowserHub backups", () => {
  it("preserves supported custom icons and falls back to automatic for unknown or missing choices", () => {
    const data = parseBrowserData({
      categories: [],
      websites: [
        { id: "1", categoryId: "0", name: "Custom", url: "https://example.com", icon: "star" },
        { id: "2", categoryId: "0", name: "Unknown", url: "https://example.org", icon: "unknown" },
        { id: "3", categoryId: "0", name: "Legacy", url: "https://example.net" },
      ],
    });

    expect(data.websites.map(({ icon }) => icon)).toEqual(["star", undefined, undefined]);
    expect(parseBrowserData(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });

  it("rejects malformed entries before a library can be replaced", () => {
    expect(() => parseBrowserData({ categories: [], websites: [null] })).toThrow();
    expect(() => parseBrowserData({
      categories: [{ id: "1", name: "One" }, { id: " 1 ", name: "Two" }],
      websites: [],
    })).toThrow();
  });

  it("keeps explicitly uncategorized websites unassigned after adding a category and reloading", () => {
    const data = parseBrowserData({
      categories: [{ id: "1", name: "Reading" }],
      websites: [
        { id: "3", categoryId: "0", name: "Unsorted", url: "https://example.com" },
      ],
    });

    expect(data.websites[0].categoryId).toBe("0");
    expect(parseBrowserData(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });

  it("restores the all-websites view and keeps valid IDs in legacy backups", () => {
    const data = parseBrowserData({
      categories: [{ id: "1", name: "Reading" }],
      websites: [
        { id: "0", categoryId: "unknown", name: "First", url: "first.example" },
        { id: "2", categoryId: "1", name: "Second", url: "https://second.example" },
      ],
    });

    expect(data.categories.map(({ id }) => id)).toEqual(["0", "1"]);
    expect(data.websites.map(({ id, categoryId }) => [id, categoryId])).toEqual([["3", "1"], ["2", "1"]]);
    expect(parseBrowserData(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });
});

describe("website addresses", () => {
  it("accepts existing HTTP links and adds HTTPS when omitted", () => {
    expect(normalizeExternalUrl(" http://example.com/a ")).toBe("http://example.com/a");
    expect(normalizeExternalUrl("example.com:8443/path")).toBe("https://example.com:8443/path");
  });

  it("rejects unsafe schemes and malformed addresses", () => {
    for (const address of ["javascript:alert(1)", "file:///site", "bad address", "https://", "//example.com"]) {
      expect(normalizeExternalUrl(address)).toBeNull();
    }
  });
});
