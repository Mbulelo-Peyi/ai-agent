import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "../App.jsx";

// Mock scrollIntoView
beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

// Mock fetch globally
beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.clearAllMocks();
});

describe("App.jsx", () => {
  test("renders header and input", () => {
    render(<App />);
    expect(screen.getByText(/AI Multi-Source Agent/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Type a message/i)).toBeInTheDocument();
  });

  test("sends user message and displays AI reply", async () => {
    // Mock to match App.jsx
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ answer: "Hello, I am AI" }),
    });

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Type a message/i), {
      target: { value: "Hi AI" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send/i }));

    await waitFor(() => {
      expect(screen.getByText(/Hello, I am AI/i)).toBeInTheDocument();
    });
  });

  test("displays error if fetch fails", async () => {
    global.fetch.mockRejectedValueOnce(new Error("Network error"));

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Type a message/i), {
      target: { value: "Will this fail?" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send/i }));

    await waitFor(() => {
      expect(
        screen.getByText("Error: Could not fetch response.")
      ).toBeInTheDocument();
    });
  });

  test("shows loading bubble during fetch", async () => {
    let resolveFetch;
    global.fetch.mockReturnValue(
      new Promise(resolve => {
        resolveFetch = resolve;
      })
    );

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Type a message/i), {
      target: { value: "loading test" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send/i }));

    // Look for bouncing dot spans (loading animation)
    await waitFor(() => {
      expect(
        document.querySelectorAll(
          ".w-2.h-2.bg-gray-500.rounded-full.animate-bounce"
        ).length
      ).toBe(3);
    });

    // Mock to match App.jsx
    resolveFetch({ ok: true, json: async () => ({ answer: "done" }) });

    await waitFor(() => {
      expect(screen.getByText("done")).toBeInTheDocument();
    });
  });
});
