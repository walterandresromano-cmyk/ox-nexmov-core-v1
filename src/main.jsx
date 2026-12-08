import React from "react";
import ReactDOM from "react-dom/client";
import { captureError, initSentry, initWebVitals } from "./lib/sentry.js";
import App from "./app/App.jsx";
import PreviewGate from "./components/PreviewGate.jsx";

initSentry(); // fire-and-forget: async pero no bloquea el render
initWebVitals(); // registra LCP, CLS, INP, FCP, TTFB — dynamic import, cero peso en main bundle

// Cuando el service worker actualiza a una versión nueva, recargar la página
// para que todos los usuarios reciban el deploy sin intervención manual.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    window.location.reload();
  });

  if (import.meta.env.PROD) {
    window.addEventListener("load", async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      } catch (error) {
        // El renderizador de Google expone la API, pero rechaza el registro.
        if (error?.message === "Rejected" && error.stack?.includes("wrsParams.serviceWorkers")) {
          return;
        }

        console.warn("No se pudo registrar el service worker.", error);
        captureError(error, { context: "service-worker-registration" });
      }
    }, { once: true });
  }
}

import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/responsive.css";
import "./styles/pwa.css";
import "./styles/clay.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PreviewGate>
      <App />
    </PreviewGate>
  </React.StrictMode>
);
