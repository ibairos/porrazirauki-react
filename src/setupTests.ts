// jest-dom adds custom matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom/vitest";
import {toBeDisabled, toBeEnabled} from "@testing-library/jest-dom/matchers";
import {configure} from "@testing-library/react";

// A Cloudscape button that says why it's disabled only has aria-disabled, so
// that its reason can be read with the keyboard. Without this, it would pass
// for enabled in every test.
const saysWhy = (element: HTMLElement) => element?.getAttribute?.("aria-disabled") === "true";
expect.extend({
    toBeDisabled(element: HTMLElement) {
        return saysWhy(element)
            ? {pass: true, message: () => "It's disabled, and says why."}
            : toBeDisabled.call(this as never, element);
    },
    toBeEnabled(element: HTMLElement) {
        return saysWhy(element)
            ? {pass: false, message: () => "It's disabled, and says why."}
            : toBeEnabled.call(this as never, element);
    }
});

// Working out whether every element is hidden takes half of the time of the
// tests that open a whole page, and none of them depends on it. A busy machine
// can also take longer than the usual second to draw one for the first time.
configure({defaultHidden: true, asyncUtilTimeout: 5000});

// Testing Library only knows how to wait with Jest's fake timers. This is all it
// asks of them.
Object.assign(globalThis, {jest: {advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms)}});

// jsdom has no matchMedia, and usePrefs calls it on import.
window.matchMedia = (query: string) => ({matches: false, media: query} as MediaQueryList);
