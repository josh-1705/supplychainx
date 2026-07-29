// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";

// react-router v7 relies on TextEncoder/TextDecoder, which Node exposes
// globally but jsdom's test environment does not. Without this polyfill,
// any test that imports a component using react-router-dom fails with
// "ReferenceError: TextEncoder is not defined".
import { TextEncoder, TextDecoder } from "util";

if (typeof global.TextEncoder === "undefined") {
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}
