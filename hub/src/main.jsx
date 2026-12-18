import React from "react";
import { createRoot } from "react-dom/client";
import "@radix-ui/themes/styles.css";
import "../../core/design-system/motion.css";
import "./hub.css";
import { App } from "./App.jsx";

// The root <Theme> uses appearance="inherit", so light or dark follows the system setting.
const media = window.matchMedia("(prefers-color-scheme: dark)");
const syncAppearance = () => {
  document.documentElement.classList.toggle("dark", media.matches);
  document.documentElement.classList.toggle("light", !media.matches);
};
syncAppearance();
media.addEventListener("change", syncAppearance);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
