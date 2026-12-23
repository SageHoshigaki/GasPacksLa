// One header for the static campaigns and both React entry points.
// Shadow DOM keeps the same typography and spacing under all three stylesheets.
class PackHausNavigation extends HTMLElement {
  static observedAttributes = ["route"];

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    const brands = [
      ["Pack Haus", "/pack-haus/index.html"],
      ["LAF", "/pack-haus/laf.html"],
      ["Members Only", "/pack-haus/members-only.html"],
      ["GasPacks", "/gaspacks"],
    ];
    const family = [
      ["Shop", "/pack-haus/apparel.html"],
      ["Browse strains", "/strains"],
      ["Retailers", "/retailers"],
      ["Sign in", "/retailers/sign-in"],
      ["Create retailer account", "/retailers/sign-up"],
    ];
    const gas = [
      ["Gallery", "/gaspacks"],
      ["GasPacks store", "/shop"],
      ["Find stores", "/locator"],
      ["My account", "/account"],
    ];
    const links = (items) =>
      items.map(([name, path]) => `<a href="${path}">${name}</a>`).join("");
    root.innerHTML = `
      <style>
        :host {display:block;position:sticky;top:0;z-index:50;background:#090909;color:#fafafa;font:12px/1.4 Arial,sans-serif;letter-spacing:normal;text-align:left}
        * {box-sizing:border-box}
        a,button {color:inherit;text-decoration:none;font:inherit;letter-spacing:inherit;text-transform:inherit}
        button {appearance:none;background:none;padding:0;border:none;cursor:pointer}
        :focus-visible {outline:2px solid white;outline-offset:3px}
        .top, .menu-head {display:flex;align-items:center;justify-content:space-between;padding:0 4%;min-height:68px;border-bottom:1px solid #ffffff26}
        .logo {font:24px Georgia,serif;letter-spacing:.04em;white-space:nowrap}
        .logo span {margin-left:15px;font:9px Arial,sans-serif;letter-spacing:.14em}
        .actions,.menu-head {font-size:11px;letter-spacing:.1em;text-transform:uppercase}
        .actions {display:flex;align-items:center;gap:25px}
        .actions a,.actions button,.menu-head button {display:flex;align-items:center;min-height:44px}
        .actions a:hover,.actions button:hover,.actions [aria-current],.menu-head button:hover {text-decoration:underline;text-underline-offset:5px}
        .brands {display:flex;justify-content:center;gap:6vw;border-bottom:1px solid #ffffff21;font:600 12px Arial;letter-spacing:.08em;text-transform:uppercase}
        .brands a {display:flex;align-items:center;min-height:44px;padding-top:3px;border-bottom:3px solid transparent}
        .brands a:hover,.brands [aria-current] {border-color:currentColor}
        .brands a[href*="laf.html"][aria-current] {color:#c0ff00}
        .brands a[href*="members-only"][aria-current] {color:#d0acff}
        dialog {position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;margin:0;background:#090909;color:white;overscroll-behavior:contain;overflow:auto}
        dialog::backdrop {background:#090909}
        .columns {display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:4vw;padding:9vh 5% 60px}
        .columns nav {display:flex;flex-direction:column;align-items:flex-start}
        .columns h2 {width:100%;font:11px Arial;letter-spacing:.17em;color:#b5b5b5;text-transform:uppercase;border-bottom:1px solid #ffffff38;padding-bottom:16px;margin:0 0 18px}
        .columns a {font:clamp(18px,1.8vw,34px)/1.25 Arial;padding:10px 0}
        .columns nav:first-child a {font:clamp(32px,4.65vw,94px)/1.04 Georgia;letter-spacing:-.045em}
        .columns a:hover,.columns [aria-current=page] {text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.16em}
        @media(max-width:960px){.logo span {display:none}}
        @media(max-width:760px){
          .top,.menu-head {min-height:58px}
          .logo {font-size:19px}
          .actions {gap:14px;font-size:10px;letter-spacing:.05em}
          .actions a[href="/strains"] {display:none}
          .brands {gap:4vw;font-size:clamp(9px,2.6vw,12px);letter-spacing:.015em}
          .columns {grid-template-columns:1fr 1fr;padding-top:28px;gap:32px 5vw}
          .columns nav:first-child {grid-column:1/-1}
          .columns nav:first-child a {font-size:clamp(32px,9vw,52px);padding:6px 0}
          .columns a {font-size:16px;min-height:44px}
          .columns h2 {margin-bottom:8px}
        }
        @media(max-width:380px){.actions {gap:9px}.logo{font-size:16px}}
      </style>
      <header>
        <div class="top">
          <a class="logo" href="/pack-haus/index.html">PACK HAUS<span>A HOUSE OF INDEPENDENT BRANDS</span></a>
          <nav class="actions" aria-label="Main navigation">
            ${links([family[0], family[1], family[3]])}
            <slot name="cart"></slot>
            <button aria-expanded="false" aria-haspopup="dialog" aria-controls="site-menu">Menu +</button>
          </nav>
        </div>
        <nav class="brands" aria-label="Our brands">${links(brands)}</nav>
      </header>
      <dialog id="site-menu" aria-label="Site menu">
        <div class="menu-head">The Pack Haus family<form method="dialog"><button autofocus>Close ×</button></form></div>
        <div class="columns">
          <nav aria-label="Brands"><h2>Brands</h2>${links(brands)}</nav>
          <nav aria-label="Pack Haus"><h2>Pack Haus</h2>${links(family)}</nav>
          <nav aria-label="GasPacks"><h2>GasPacks</h2>${links(gas)}</nav>
        </div>
      </dialog>`;
    const dialog = root.querySelector("dialog");
    const trigger = root.querySelector(".actions button");
    trigger.onclick = () => {
      dialog.showModal();
      dialog.scrollTop = 0;
      trigger.setAttribute("aria-expanded", "true");
    };
    dialog.onclose = () => {
      trigger.setAttribute("aria-expanded", "false");
      trigger.focus({ preventScroll: true });
    };
    dialog.addEventListener("click", (event) => {
      if (event.target.closest("a")) dialog.close();
    });
  }

  connectedCallback() {
    this.updateLinks();
  }
  attributeChangedCallback() {
    this.updateLinks();
  }
  updateLinks() {
    const path = this.getAttribute("route") || location.pathname;
    for (const link of this.shadowRoot.querySelectorAll("a")) {
      link.removeAttribute("aria-current");
      if (link.pathname === path) link.setAttribute("aria-current", "page");
      else if (
        this.hasAttribute("gas") &&
        link.matches('.brands a[href="/gaspacks"]')
      )
        link.setAttribute("aria-current", "location");
    }
  }
}
customElements.define("pack-haus-nav", PackHausNavigation);
