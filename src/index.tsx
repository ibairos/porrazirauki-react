import React, {Suspense} from "react";
import ReactDOM from "react-dom";
import "index.css";
import App from "App";
import "@awsui/global-styles/index.css";
// Initialize i18next before rendering so the first paint has translations
// resolved from either localStorage or the browser language.
import "i18n";


// Render Application
ReactDOM.render(
  <React.StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </React.StrictMode>,
  document.getElementById("root")
);

