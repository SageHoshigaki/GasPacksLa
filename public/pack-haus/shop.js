// Viewports in the original 1536 × 1024 campaign artwork.
const pieces = [
  [
    "Monogram Shirt",
    "Apparel",
    "5 92 351 422",
    "White piping frames the collar and placket. The Haus pattern runs from shoulder to hem.",
  ],
  [
    "Signature Hoodie",
    "Apparel",
    "302 119 369 402",
    "Black pullover with patterned sleeves, a kangaroo pocket and a small chest monogram.",
  ],
  [
    "Trapper Balaclava",
    "Accessories",
    "674 202 151 275",
    "Ribbed black knit with three openings and the PH mark front and center.",
  ],
  [
    "Weekender Duffle",
    "Accessories",
    "1035 174 468 338",
    "Twin handles, a striped center band and a matching Haus luggage tag.",
  ],
  [
    "Haus Cap",
    "Accessories",
    "798 288 239 194",
    "Curved brim, patterned side panels and white Pack Haus lettering.",
  ],
  [
    "Monogram Hoodie",
    "Apparel",
    "1195 498 341 298",
    "The back view pairs an all-over repeat with oversized Pack Haus lettering.",
  ],
  [
    "Crossbody Messenger",
    "Accessories",
    "21 522 432 253",
    "A wide shoulder strap wraps around the patterned flap and contrast trim.",
  ],
  [
    "Stripe Crew Socks",
    "Apparel",
    "453 525 177 240",
    "Twin stripes at the cuff, the PH mark at the shin and solid black toes.",
  ],
  [
    "Haus Patch Set",
    "Accessories",
    "660 540 226 217",
    "Four black and white designs, including the interlocking PH and two wordmarks.",
  ],
];

const collections = [
  {
    name: "LAF",
    image: "laf",
    tagline: "Every drop is a banger.",
    products: [
      [
        "Candy Blast Tee",
        "Apparel",
        "A chrome megaphone sends candy and pastries across a washed black tee. A lime waveform runs under the LAF mark.",
      ],
      [
        "Soundcheck Zip Hoodie",
        "Apparel",
        "Speaker stacks run down both sleeves. A lime hood lining picks up the outline of the varsity letters.",
      ],
      [
        "Bassline Mesh Shorts",
        "Apparel",
        "Lime piping follows the split hem, with a flash of chrome on the thigh.",
      ],
      [
        "Front Row Sling",
        "Accessories",
        "A bright lime crossbody with a black zip pocket, silver hardware and a bungee front.",
      ],
    ],
  },
  {
    name: "Members Only",
    image: "members",
    tagline: "Top shelf only. IYKYK.",
    products: [
      [
        "Club 100 Letterman",
        "Apparel",
        "Sage green and cream with a raised varsity M. Banknote scrollwork wraps the sleeves above violet striped cuffs.",
      ],
      [
        "After Hours Camp Shirt",
        "Apparel",
        "Pale green scrollwork frames a black camp shirt with violet piping and a monogram pocket.",
      ],
      [
        "VIP Ticket Tee",
        "Apparel",
        "An oversized admission ticket sits under arched Members Only lettering on washed black.",
      ],
      [
        "Club 100 Cap",
        "Accessories",
        "A curved sage brim, cream varsity M and embroidered 100 echo the letterman jacket.",
      ],
    ],
  },
  {
    name: "Gas Packs",
    image: "racing",
    tagline: "Pure pressure.",
    products: [
      [
        "Pit Crew Bomber",
        "Apparel",
        "A checkerboard stripe cuts across the chest. Gold-edged flames climb both sleeves.",
      ],
      [
        "Twin Tank Backpack",
        "Accessories",
        "Red side canisters, gold-tone buckles and flame graphics give this black pack its racing silhouette.",
      ],
      [
        "Ignition Tee",
        "Apparel",
        "A figure in a red backpack goes up in flames under a chrome Gas Packs wordmark.",
      ],
      [
        "Finish Line Duffle",
        "Accessories",
        "A checkered shoulder strap crosses a black and red weekender with gold flame details.",
      ],
    ],
  },
  {
    name: "Pack Haus × Trapper",
    tagline: "Packed up, dripped out.",
    products: pieces,
  },
];

const grid = document.querySelector("#items");
const detail = document.querySelector("#piece");
const picker = document.querySelector("#collection-picker");
const filters = document.querySelectorAll("#filters button");

function productCard(collection, [name, category, third, fourth], index) {
  const card = document.createElement("button");
  card.dataset.category = category;
  let shot;
  if (collection.image) {
    // Each campaign sheet has four equal quadrants in reading order.
    shot = `<div class="product-shot quadrant" style="background-image:url(assets/${collection.image}-gear.jpg);background-position:${(index % 2) * 100}% ${Math.floor(index / 2) * 100}%"></div>`;
  } else {
    const [, , width, height] = third.split(" ").map(Number);
    shot = `<div class="product-shot"><svg style="width:${(92 * width) / Math.max(width, height)}%" aria-hidden="true" viewBox="${third}" overflow="hidden">
      <image href="assets/trapper.png" width="1536" height="1024" /></svg></div>`;
  }
  card.innerHTML =
    shot +
    `<span>${name} <b aria-hidden="true">↗</b></span><small>Coming soon</small>`;
  card.onclick = () => {
    detail
      .querySelector("#detail-image")
      .replaceChildren(card.firstElementChild.cloneNode(true));
    detail.querySelector(".details p").textContent = collection.name;
    detail.querySelector("#piece-name").textContent = name;
    detail.querySelector("#description").textContent = fourth || third;
    detail.showModal();
  };
  return card;
}

for (const collection of collections) {
  picker.add(new Option(collection.name, collection.name));
  const group = document.createElement("section");
  group.dataset.brand = collection.name;
  group.innerHTML = `<header><h3>${collection.name}</h3><p>${collection.tagline}</p></header><div class="piece-grid"></div>`;
  collection.products.forEach((item, i) =>
    group.lastElementChild.append(productCard(collection, item, i)),
  );
  grid.append(group);
}

function refresh() {
  const category = document.querySelector(
    '#filters [aria-pressed="true"]',
  ).textContent;
  for (const group of grid.children) {
    group.hidden = !!picker.value && group.dataset.brand !== picker.value;
    for (const card of group.lastElementChild.children) {
      card.hidden = category !== "All" && card.dataset.category !== category;
    }
  }
}
picker.onchange = refresh;
for (const filter of filters) {
  filter.onclick = () => {
    for (const button of filters)
      button.setAttribute("aria-pressed", button === filter);
    refresh();
  };
}
refresh();

// Brand pages link directly to a collection or a specific look within it.
const params = new URLSearchParams(location.search);
const requested = collections.find((c) => c.name === params.get("collection"));
if (requested) {
  picker.value = requested.name;
  refresh();
  const group = grid.children[collections.indexOf(requested)];
  const item = params.get("item");
  if (item !== null && /^\d+$/.test(item)) {
    group.querySelectorAll("button")[Number(item)]?.click();
  }
}
