import "@testing-library/jest-dom";
if (typeof window !== "undefined" && window.HTMLElement) {
  Object.defineProperty(window.HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: jest.fn(),
  });
}

// Mock fetch globally so frontend tests don’t blow up
global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({ reply: "mocked response" }),
  })
);