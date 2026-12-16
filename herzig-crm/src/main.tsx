import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import App from "./App";
import { AppStoreProvider } from "./store/AppStore";
import "./index.css";

// Im eingebetteten Vorschau-Modus (Artifact) ohne URL-Routing
const Router = import.meta.env.VITE_ARTIFACT ? MemoryRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Router>
      <AppStoreProvider>
        <App />
      </AppStoreProvider>
    </Router>
  </React.StrictMode>,
);
