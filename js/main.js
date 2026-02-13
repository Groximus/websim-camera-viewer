import { fetchWebcams } from "app/api";
import { createAppRoot, renderLoading, renderError, renderWebcams } from "app/ui";

const app = document.getElementById("app");
createAppRoot(app);
renderLoading(app);

(async () => {
  try {
    const payload = await fetchWebcams({ countryCode: "FI", perPage: 3 });
    renderWebcams(app, payload);
  } catch (err) {
    renderError(app, err);
  }
})();