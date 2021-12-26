import React from "react";
import ReactDOM from "react-dom";
import "src/index.css";
import App from "src/App";
import Amplify from "aws-amplify";
import awsExports from "src/aws-exports";
import { AmplifyProvider } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css"; // default theme
import reportWebVitals from "src/reportWebVitals";

Amplify.configure(awsExports);


ReactDOM.render(
  <React.StrictMode>
    <AmplifyProvider>
      <App />
    </AmplifyProvider>
  </React.StrictMode>,
  document.getElementById("root")
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();