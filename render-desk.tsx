import { renderToString } from "react-dom/server";
import App from "./main";
import type { HeroImages } from "./hero-images";

export function renderDesk(heroImages: HeroImages) {
  return renderToString(<App heroImages={heroImages} />);
}
