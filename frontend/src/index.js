import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import axios from "axios";
import { api_base_url } from "./config";

// Existing relative API requests and explicit URLs both use this origin.
axios.defaults.baseURL = api_base_url;

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
      <App />
  </React.StrictMode>
);
