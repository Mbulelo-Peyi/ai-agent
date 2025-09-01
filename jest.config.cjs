module.exports = {
  testEnvironment: "jsdom", // required for React DOM + frontend
  roots: ["<rootDir>/client", "<rootDir>/server"], // look for tests in both
  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },
  moduleFileExtensions: ["js", "jsx", "json"],
};