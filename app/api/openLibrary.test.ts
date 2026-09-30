import { describe, expect, it, vi } from "vitest";
import {
  searchBooks,
  toBook,
  fetchWork,
  toDescription,
} from "~/api/openLibrary";
import type { OpenLibraryDoc, OpenLibraryWork } from "~/api/types";
import searchResponse from "~/test/fixtures/searchResponse.json";
import workResponse from "~/test/fixtures/workResponse.json";

describe("toBook", () => {
  it("maps an Open Library doc to our Book type", () => {
    const doc: OpenLibraryDoc = {
      key: "/works/OL8400950W",
      title: "The Blade Itself",
      author_name: ["Joe Abercrombie"],
      first_publish_year: 2001,
      cover_i: 14543422,
    };

    expect(toBook(doc)).toEqual({
      id: "/works/OL8400950W",
      title: "The Blade Itself",
      author: ["Joe Abercrombie"],
      publishedYear: 2001,
      coverImage:
        "https://covers.openlibrary.org/b/id/14543422-M.jpg?default=false",
    });
  });

  it("uses fallbacks when author, year and cover are missing", () => {
    const doc: OpenLibraryDoc = { key: "/works/OL1W", title: "No extras" };

    const book = toBook(doc);

    expect(book.author).toEqual(["Unknown author"]);
    expect(book.publishedYear).toBeUndefined();
    expect(book.coverImage).toBeUndefined();
  });
});

describe("toDescription", () => {
  it("returns the description when it is a value property", () => {
    const work: OpenLibraryWork = {
      key: "/works/OL8400950W",
      title: "The Blade Itself",
      description: {
        type: "/type/text",
        value: "This is a description from a value property",
      },
    };
    expect(toDescription(work)).toBe(
      "This is a description from a value property",
    );
  });

  it("returns the description when it is a string", () => {
    const work: OpenLibraryWork = {
      key: "/works/OL8400950W",
      title: "The Blade Itself",
      description: "This is a description from a string",
    };
    expect(toDescription(work)).toBe("This is a description from a string");
  });

  it("returns undefined when the description is missing", () => {
    const work: OpenLibraryWork = {
      key: "/works/OL8400950W",
      title: "The Blade Itself",
    };
    expect(toDescription(work)).toBeUndefined();
  });
});

describe("searchBooks", () => {
  it("requests the search endpoint with query, limit and fields", async () => {
    // Replace the real fetch so nothing is sent to openlibrary.org.
    // The mock answers with a response we saved earlier as a fixture.
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json(searchResponse));

    const data = await searchBooks({ query: "subject:fantasy" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.origin + url.pathname).toBe(
      "https://openlibrary.org/search.json",
    );
    expect(url.searchParams.get("q")).toBe("subject:fantasy");
    expect(url.searchParams.get("limit")).toBe("12");
    expect(url.searchParams.get("fields")).toBe(
      "key,title,author_name,first_publish_year,cover_i",
    );
    expect(data.docs).toHaveLength(5);
  });

  it("adds lang and page defaults, and sort and limit only when given", async () => {
    // A Response body can only be read once, so create a new one per call.
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolve(Response.json(searchResponse));
        }),
    );

    await searchBooks({ query: "subject:fantasy" });
    const defaults = fetchMock.mock.calls[0][0] as URL;
    expect(defaults.searchParams.get("lang")).toBe("en");
    expect(defaults.searchParams.get("page")).toBe("1");
    expect(defaults.searchParams.has("sort")).toBe(false);

    await searchBooks({
      query: "subject:fantasy",
      page: 3,
      limit: 5,
      sort: "new",
    });
    const custom = fetchMock.mock.calls[1][0] as URL;
    expect(custom.searchParams.get("page")).toBe("3");
    expect(custom.searchParams.get("limit")).toBe("5");
    expect(custom.searchParams.get("sort")).toBe("new");
  });

  it("throws when the API answers with an error status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 429 }),
    );

    await expect(searchBooks({ query: "subject:fantasy" })).rejects.toThrow(
      "Open Library search failed with status 429",
    );
  });
});

describe("fetchWork", () => {
  it("requests the work endpoint with the given key", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json(workResponse));

    const data = await fetchWork("/works/OL8400950W");
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.toString()).toBe(
      "https://openlibrary.org/works/OL8400950W.json",
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(data).toEqual(workResponse);
  });

  it("throws when the API answers with an error status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 429 }),
    );

    await expect(fetchWork("/works/OL8400950W")).rejects.toThrow(
      "Failed to fetch work /works/OL8400950W with status 429",
    );
  });
});
