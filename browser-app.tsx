import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./main";

export function mountApp(root: HTMLElement, requestedMenu = false) {
  const { heroDesktop, heroMobile, heroDesktopAvif, heroMobileAvif } = root.dataset;
  if (heroDesktop && heroMobile && root.firstElementChild) {
    hydrateRoot(root, <App requestedMenu={requestedMenu} heroImages={{
      desktop: heroDesktop,
      mobile: heroMobile,
      desktopAvif: heroDesktopAvif,
      mobileAvif: heroMobileAvif,
    }} />);
  } else {
    createRoot(root).render(<App />);
  }
}
