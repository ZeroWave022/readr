import { render } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import type { MockLink } from "@apollo/client/testing";
import { createRoutesStub } from "react-router";

type Routes = Parameters<typeof createRoutesStub>[0];

interface RenderRoutesOptions {
  initialEntries?: string[];
  // GraphQL responses for the queries the routes send. A request without a
  // matching mock (same query and variables) fails, so tests also check that
  // components ask the API for the right data.
  mocks?: MockLink.MockedResponse[];
}

// Renders routes inside an in-memory router and a mocked Apollo Client,
// so no real requests are sent to the backend.
function renderRoutes(
  routes: Routes,
  { initialEntries = ["/"], mocks = [] }: RenderRoutesOptions = {},
) {
  const Stub = createRoutesStub(routes);

  return render(
    <MockedProvider mocks={mocks}>
      <Stub initialEntries={initialEntries} />
    </MockedProvider>,
  );
}

export { renderRoutes };
