// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";
import {configure} from "@testing-library/react";

// Working out whether every element is hidden takes half of the time of the
// tests that open a whole page, and none of them depends on it.
configure({defaultHidden: true});
// GitHub's machines are a few times slower than a laptop.
jest.setTimeout(20000);

// jsdom has no matchMedia, and usePrefs calls it on import.
window.matchMedia = (query: string) => ({matches: false, media: query} as MediaQueryList);
