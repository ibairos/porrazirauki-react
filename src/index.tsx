import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter } from 'react-router-dom';
import "./index.css";
import App from "./App";
import Amplify from "aws-amplify";
import awsExports from "./aws-exports";
import { AmplifyProvider } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css'; // default theme

Amplify.configure(awsExports);


ReactDOM.render(
  <React.StrictMode>
    <BrowserRouter>
        <AmplifyProvider>
            <App />
        </AmplifyProvider>
    </BrowserRouter>
  </React.StrictMode>,
  document.getElementById("root")
);
