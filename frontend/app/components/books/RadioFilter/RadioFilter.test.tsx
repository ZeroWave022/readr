import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useSearchParams } from "react-router";
import { RadioFilter } from "~/components/books/RadioFilter/RadioFilter";

// Sorted by book count, like the API returns them
const LANGUAGES = [
  "English",
  "Arabic",
  "Spanish",
  "French",
  "German",
  "Indonesian",
  "Portuguese",
];

// Shows the search params so tests can assert what was written to the URL.
function SearchParamProbe() {
  const [searchParams] = useSearchParams();
  return <p data-testid="params">{searchParams.toString()}</p>;
}

// The labels of the shown options, in order
function shownOptions() {
  return screen
    .getAllByText(/./, { selector: "label" })
    .map((label) => label.textContent);
}

function renderFilter(url: string, options = LANGUAGES) {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <>
          <RadioFilter
            legend="Language"
            param="language"
            options={options}
            pluralName="languages"
          />
          <SearchParamProbe />
        </>
      ),
    },
  ]);
  render(<Stub initialEntries={[url]} />);
}

describe("RadioFilter", () => {
  it("shows any and the 5 most common options, with any checked", () => {
    renderFilter("/");

    expect(shownOptions()).toEqual(["Any", ...LANGUAGES.slice(0, 5)]);
    expect(screen.getByRole("radio", { name: "Any" })).toBeChecked();
  });

  it("sets the chosen option in the URL and goes back to page 1", async () => {
    const user = userEvent.setup();
    renderFilter("/?page=3");

    await user.click(screen.getByRole("radio", { name: "Spanish" }));

    await waitFor(() =>
      expect(screen.getByTestId("params")).toHaveTextContent(
        /^language=Spanish$/,
      ),
    );
  });

  it("removes the filter when choosing any", async () => {
    const user = userEvent.setup();
    renderFilter("/?language=French");

    expect(screen.getByRole("radio", { name: "French" })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: "Any" }));

    await waitFor(() =>
      expect(screen.getByTestId("params")).toBeEmptyDOMElement(),
    );
  });

  it("shows a chosen option that is not among the most common", () => {
    renderFilter("/?language=Portuguese");

    expect(screen.getByRole("radio", { name: "Portuguese" })).toBeChecked();
  });

  it("searches all options after clicking show all", async () => {
    const user = userEvent.setup();
    renderFilter("/");

    await user.click(
      screen.getByRole("button", { name: "Show all 7 languages" }),
    );
    await user.type(
      screen.getByRole("searchbox", { name: "Search languages" }),
      "an",
    );

    expect(shownOptions()).toEqual(["Any", "Spanish", "German", "Indonesian"]);
  });

  it("has no show all button when all options fit", () => {
    renderFilter("/", ["English", "French"]);

    expect(
      screen.queryByRole("button", { name: /Show all/ }),
    ).not.toBeInTheDocument();
  });
});
