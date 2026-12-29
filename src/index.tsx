import React, {Suspense} from "react";
import {createRoot} from "react-dom/client";
import "index.css";
import App from "App";
import "@awsui/global-styles/index.css";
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

