import React from "react";
import { createRoot } from "react-dom/client";
import "@radix-ui/themes/styles.css";
import "../../core/design-system/motion.css";
import "./hub.css";
import { App } from "./App.jsx";

import { applyAppearance } from "./lib.js";

applyAppearance();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
