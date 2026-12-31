// The landing page. Everything on it is there before this runs, and what follows only answers the reader.
import {header} from "../design/components/header/header.client.mjs";
import {theme} from "../design/components/theme/theme.client.mjs";
import {buttons} from "../design/components/button/button.client.mjs";
import {copies} from "../design/components/copy/copy.client.mjs";
import {near} from "../design/components/box/near.client.mjs";
import {tabs} from "../design/components/tabs/tabs.client.mjs";
import {canPreview, viewport} from "../design/components/viewport/viewport.client.mjs";
import {flight} from "../design/components/flight/flight.client.mjs";
import {sections} from "../design/pages/home.sections.client.mjs";

// The stylesheet lets things wait for their light only when this class is there.
document.documentElement.classList.add("js");
header();
theme();
buttons();
copies();
tabs();

const view = viewport({busy: () => Boolean(document.querySelector("#film[open],#flight[open]"))});
const {hero} = view;
const flying = flight(view);
near();
sections();

// A visual for the first screen mounts in .hero-light and gets view: view.frame is the box it can send light to,
// view.light({point: [x, y]}) lights it for the first time, and the hero sends "world" when another world is chosen.
// Whatever happens there, the frame is lit soon after the page opens.
setTimeout(() => view.light({at: 0}), 260);

// Start the turns only where motion and data are welcome.
if (!flying && canPreview()) { hero.classList.add("touring"); view.hold(); }
