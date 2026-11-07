# Accessibility

## What we do well

- **Semantic HTML.** The page language is set (`<html lang="en">`), the main navigation is a `<nav>` with a label, and related form controls are grouped. For example, the page count filter uses a `<fieldset>` with a `<legend>`. This gives screen readers a structure to navigate by.

- **Accessible components.** Our UI components are built on Base UI (through shadcn/ui), which handles keyboard navigation, focus and ARIA attributes for components like dialogs, comboboxes, selects and sliders. Buttons and inputs show a visible focus ring when they are reached with the keyboard.

- **Forms.** Every field has a label connected to its input, invalid fields are marked with `aria-invalid`, and help text (such as the minimum password length) is connected with `aria-describedby`. Error messages are shown with `role="alert"`, so screen readers read them out as they appear. We also set `autoComplete` on the fields, so browsers and password managers can fill them in, and the error messages tell the user what went wrong, for example that the email is already in use.

- **Images and icons.** Book covers have an alternative text (`Book cover of ...`), and books without a cover show a text instead. Decorative icons, such as the heart on the favorite button and loading spinners, are hidden from screen readers. The star rating is hidden as well, and replaced by text that reads, for example, "Rated 4.12 out of 5, 1234 ratings".

- **Names for icon buttons and links.** Buttons and links that only show an icon or a short text have a descriptive label, for example "Filter books", "Search for books", "View details for ..." and "Go to previous book". The filter button also tells how many filters are active.

- **Communicating state.** The favorite button uses `aria-pressed`, the "Read more" button on the book page uses `aria-expanded`, and disabled pagination links use `aria-disabled` and are skipped when tabbing. Loading and empty search results are announced with `role="status"`.

- **Responsive layout.** The book grid goes from four columns to one as the screen gets narrower, and the book page stacks vertically on small screens, so the app can be used on phones.

## Automatic testing using Playwright

We use [Playwright](https://playwright.dev/) to perform automatic accessibility checks.

We're glad to share that we pass the automatic Playwright checks for all of the following levels:

- WCAG 2 Level A
- WCAG 2 Level AA
- WCAG 2 Level AAA
  - It is very difficult to test for all requirements in Level AAA automatically. We conform to those requirements that can be checked automatically, such as 7:1 color contrast.
- WCAG 2.1 Level A
- WCAG 2.1 Level AA
- WCAG 2.2 Level AA
- General best practices

**We do not claim conforming to all of these levels, especially AAA.**

Testing all of the WCAG requirements is difficult, and Playwright only tests for a subset of these.
We have rectified multiple issues highlighted by Playwright.

## Limitations/Future work

This section is meant as an overview of potential improvements with regard to accessibility, and also shows that we are aware of the downsides of our implementation. The table has a column for the status at delivery 3, and the same table will be used to show what work has been done from delivery 3 to 4.

| Limitation                                                                                                                                                                                                                                                              | Possible improvement                                                                                                                                                                                                      | Delivery 3 | Delivery 4                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The heading structure is inconsistent. The login, sign-up, profile and settings pages have two `<h1>` headings (the site name in the header and the page's own heading), the home page has no heading of its own, and the book title on the book page is not a heading. | Show the site name in the header as a link without a heading, and give each page one `<h1>` that describes it, for example the book title on the book page and a heading for the search page (it can be visually hidden). | Not done   | Done. The site name in the header is no longer a heading, the book title is the `<h1>` on the book page, and the search page has a visually hidden `<h1>`. The automatic Playwright checks now also check that each page has exactly one `<h1>`. |
| The favorite button changes its label ("Add ..." / "Remove ...") and also uses `aria-pressed`, so screen readers may read conflicting states. It is also disabled while saving, which can move the keyboard focus away from it.                                             | Use a fixed label together with `aria-pressed`, and use `aria-disabled` instead of `disabled` while saving.                                                                                                               | Not done   | Done. The button is always labelled "Favorite ...", and `aria-pressed` tells whether the book is a favorite. While saving, it is marked with `aria-disabled` and keeps the keyboard focus.                                                       |
| An error when loading books is announced with `role="status"`, which screen readers may read later or not at all.                                                                                                                                                       | Use `role="alert"` for errors, and keep `role="status"` for loading and empty results.                                                                                                                                    | Not done   | Done. Errors when loading books, genres and favorites now use `role="alert"`.                                                                                                                                                                    |
| There is no "Skip to main content" link, so keyboard users have to tab through the header on every page.                                                                                                                                                                | Add a skip link as the first focusable element.                                                                                                                                                                           | Not done   |                                                                                                                                                                                                                                                  |
| Animations, such as the cover zooming in on hover, don't respect the user's setting for reduced motion.                                                                                                                                                                 | Turn off these animations with Tailwind's `motion-reduce:` variant.                                                                                                                                                       | Not done   |                                                                                                                                                                                                                                                  |
| We have not tested the app with automatic tools, and color contrast has not been measured.                                                                                                                                                                              | Run Lighthouse and axe on all pages.                                                                                                                                                                                      | Not done   | Done. Lighthouse, which uses axe for its accessibility checks, gives 100 on all pages after we made `--muted-foreground` darker (the breadcrumb links were 4.29:1). See the [Lighthouse results](/docs/sustainability.md#lighthouse).            |
| We have not tested the main flows with only a keyboard or with a screen reader.                                                                                                                                                                                         | Test the main flows with only a keyboard and with a screen reader (VoiceOver or NVDA).                                                                                                                                    | Not done   |                                                                                                                                                                                                                                                  |
