import { render } from "@testing-library/react";
import App from "./App";

// The default Create React App boilerplate test ("renders learn react
// link") was written for the CRA starter page and no longer applies to
// this app. Replaced with a basic smoke test confirming the app renders
// without throwing (App already wraps everything in its own
// BrowserRouter, so no extra wrapper is needed here).
test("renders without crashing", () => {
  render(<App />);
});
