// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";

// jsdom has no matchMedia, and usePrefs calls it on import.
window.matchMedia = (query: string) => ({matches: false, media: query} as MediaQueryList);
