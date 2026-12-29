import React, {Suspense} from "react";
import {createRoot} from "react-dom/client";
import "index.css";
import App from "App";
// index.css has the same styles plus 8 fonts, and everybody would download
// all of them. These are files, and the browser only asks for what it uses.
import "@cloudscape-design/global-styles/index-base.css";
import "@fontsource/open-sans/400.css";
import "@fontsource/open-sans/400-italic.css";
import "@fontsource/open-sans/700.css";
// Initialize i18next before rendering so the first paint has translations
// resolved from either localStorage or the browser language.
import "i18n";


// Render Application. index.html always has a #root.
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </React.StrictMode>
);

