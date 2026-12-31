// The landing page. Everything on it is there before this runs, and what follows only answers the reader.
import {header} from "../design/components/header/header.client.mjs";
import {theme} from "../design/components/theme/theme.client.mjs";
import {buttons} from "../design/components/button/button.client.mjs";
import {copies} from "../design/components/copy/copy.client.mjs";
import {near} from "../design/components/box/near.client.mjs";
import {tabs} from "../design/components/tabs/tabs.client.mjs";
import {viewport} from "../design/components/viewport/viewport.client.mjs";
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
const flying = flight(view);
near();
sections();

// The frame wakes: its cables go in and light brings the picture. An address that names a world skips that.
if (flying) view.cables.settle(); else view.cables.wake();
