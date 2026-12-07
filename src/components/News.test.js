import { render, screen } from "@testing-library/react";
import News from "./News";

jest.mock("react-infinite-scroll-component", () => ({ children }) => children);

describe("News", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    if (originalFetch) {
      global.fetch = originalFetch;
    } else {
      delete global.fetch;
    }
  });

  it("shows API errors instead of crashing when a response has no articles", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 426,
      json: async () => ({
        status: "error",
        message: "Requests from this domain are not allowed",
      }),
    });

    render(
      <News
        apiKey="test-key"
        category="general"
        country="us"
        mode={{ background: "white", color: "black" }}
        pageSize={6}
        setProgress={jest.fn()}
      />
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Requests from this domain are not allowed (HTTP 426)"
    );
  });
});
