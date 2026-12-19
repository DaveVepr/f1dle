// Ultimate Team only. Each kit is an original tribute to one era of a driver's
// career. The selected constructor is independent of the last team in the database.
window.F1Kits = (() => {
  const article = "https://www.formula1.com/en/latest/article/";
  const hall = "https://www.formula1.com/en/information/drivers-hall-of-fame-";
  const radio = article + "sweary-outbursts-emotional-celebrations-and-cheeky-jokes-12-of-the-most.1dNv0yv1Dx6C1jX3gYPjCS";
  const archive = {
    senna: {
      code: "SEN", number: "12", team: "McLaren", track: "interlagos",
      suit: ["#ff261e", "#ffffff", "#172339", "chevron"],
      shell: ["#ffdc19", "#009456", "#153cab", "bands"],
      quote: "If you no longer go for a gap that exists, you are no longer a racing driver.",
      ctx: "Interview · 1990", source: "https://f1experiences.com/blog/10-iconic-quotes-from-history-of-formula-1",
    },
    max_verstappen: {
      code: "VER", number: "33", team: "Red Bull", track: "zandvoort",
      suit: ["#21315a", "#ff383d", "#ffbe28", "wings"],
      shell: ["#ffffff", "#ff591c", "#182955", "peak"],
      quote: "Simply lovely.", ctx: "Team radio",
      source: article + "norris-explains-why-he-used-verstappens-simply-lovely-catchphrase-after.6JxjswjSlIWGeJC2KY6pCH",
    },
    hamilton: {
      code: "HAM", number: "44", team: "Mercedes", track: "silverstone",
      suit: ["#272938", "#2cf3ce", "#f2fbff", "split"],
      shell: ["#cf62ff", "#231341", "#faff45", "bolt"],
      quote: "That’s for all the kids who dream the impossible.",
      ctx: "Istanbul · 2020", source: article + "must-see-thats-for-all-the-kids-who-dream-the-impossible-the-moment-hamilton.UM0CWpMepPSRs00YMwdiu",
    },
    michael_schumacher: {
      code: "MSC", number: "1", team: "Ferrari", track: "suzuka",
      suit: ["#ff181e", "#fffdf1", "#ffda24", "yoke"],
      shell: ["#ff2922", "#fcdb32", "#11131c", "stars"],
      quote: "You are great, Ross! All of you guys! We did it, we did it!",
      ctx: "Suzuka · 2000", source: "https://www.autosport.com/f1/news/special-schumachers-radio-reaction-upon-win-5055504/5055504/",
    },
    prost: {
      code: "PRO", number: "2", team: "Williams", track: "paulricard",
      suit: ["#2360d3", "#ffffff", "#ffdc31", "yoke"],
      shell: ["#ffffff", "#2351de", "#f3203b", "peak"],
      quote: "I was always trying to drive below 100%.",
      ctx: "Motor Sport · Interview", source: "https://www.motorsportmagazine.com/articles/single-seaters/f1/the-reason-for-alain-prosts-smooth-driving-style-i-couldnt-afford-a-mechanic/",
    },
    fangio: {
      code: "FAN", number: "18", team: "Mercedes", track: "nurburgring",
      suit: ["#f5f2e7", "#7ac5ff", "#183c62", "stripe"],
      shell: ["#a9d8f2", "#ffffff", "#dfb455", "classic"],
      quote: "I had never driven as I drove then, but I also knew I'd never be able to go so fast again – ever.",
      ctx: "Nürburgring · 1957", source: article + "from-sennas-suzuka-stunner-to-buttons-montreal-magic-10-of-the-best-comeback.417iM6PaL80pL8qMltliGA",
    },
    vettel: {
      code: "VET", number: "5", team: "Ferrari", track: "monza",
      suit: ["#ff3137", "#ffffff", "#178456", "split"],
      shell: ["#ffffff", "#10121c", "#ef222f", "stripe"],
      quote: "We have to remember these days, because there's no guarantee that they'll last forever.",
      ctx: "Austin · 2013", source: article + "from-monza-magic-to-press-conference-laughs-our-writers-pick-their-favourite.48ma3K4l1NfzA2GssS5Wuz",
    },
    alonso: {
      code: "ALO", number: "14", team: "Renault", track: "barcelona",
      suit: ["#2bbaff", "#ffeb23", "#153f9a", "wings"],
      shell: ["#47c4ff", "#ffe32b", "#fc3037", "bands"],
      quote: "All the time you have to leave a space!", ctx: "Bahrain · 2012", source: radio,
    },
    lauda: {
      code: "LAU", number: "12", team: "Ferrari", track: "redbullring",
      suit: ["#ff4120", "#f5f2df", "#232130", "stripe"],
      shell: ["#ff2b21", "#ffffff", "#1a1b22", "classic"],
      quote: "I only worried if I didn’t deliver.", ctx: "Racing archive", source: "https://nikilauda.org/quotes/",
    },
    clark: {
      code: "CLA", number: "5", team: "Lotus", track: "silverstone",
      suit: ["#056044", "#ffdb22", "#ffffff", "stripe"],
      shell: ["#1b2e55", "#ffffff", "#e7c04e", "classic"],
      quote: "For I consider motor racing an art.",
      ctx: "At the Wheel", source: article + "jim-clark-what-made-him-so-good.6DXkoAanL2yMIyYE8AsauQ",
    },
    stewart: {
      code: "STE", number: "5", team: "Tyrrell", track: "nurburgring",
      suit: ["#1247af", "#ffffff", "#ee3546", "stripe"],
      shell: ["#ffffff", "#287462", "#e53235", "tartan"],
      quote: "I removed emotion completely when I drove racing cars – I had to…",
      ctx: "Beyond the Grid", source: "https://www.formula1.com/en/video/jackie-stewart-i-removed-emotion-completely-when-i-drove-racing-cars-i-had-to.6060945222001",
    },
    piquet: {
      code: "PIQ", number: "6", team: "Williams", track: "hungaroring",
      suit: ["#f8faff", "#184eb9", "#ffde32", "chevron"],
      shell: ["#ffffff", "#fd273b", "#153995", "bolt"],
      quote: "Winning is a feeling which you cannot imagine.",
      ctx: "Hall of Fame", source: hall + "nelson-piquet.7EkDuZAxJN03b0kgFksCzf",
    },
    mansell: {
      code: "MAN", number: "5", team: "Williams", track: "silverstone",
      suit: ["#f2f3ff", "#224dc9", "#fb2335", "wings"],
      shell: ["#2337b3", "#ffffff", "#ff2237", "peak"],
      quote: "I only ever drove as hard as I knew how.",
      ctx: "Hall of Fame", source: hall + "nigel-mansell.3mLYxotFMTyLgIRxilGObS",
    },
    hakkinen: {
      code: "HAK", number: "1", team: "McLaren", track: "spa",
      suit: ["#d9e3f5", "#202430", "#fe4a2d", "split"],
      shell: ["#f6fbff", "#3453ce", "#44c0fc", "bands"],
      quote: "You can only get over your fears if you attack them head on.",
      ctx: "Hall of Fame", source: hall + "mika-hakkinen.7ptiWW1foQkbFQSp2boc9d",
    },
    raikkonen: {
      code: "RAI", number: "7", team: "Lotus", track: "yasmarina",
      suit: ["#252331", "#f7c472", "#e72538", "yoke"],
      shell: ["#fc3745", "#ffffff", "#15203c", "bolt"],
      quote: "Just leave me alone, I know what to do!", ctx: "Abu Dhabi · 2012", source: radio,
    },
    jack_brabham: {
      code: "BRA", number: "12", team: "Brabham", track: "kyalami",
      suit: ["#306052", "#ffe04e", "#ffffff", "split"],
      shell: ["#14151e", "#efd276", "#15704c", "classic"],
      quote: "It was our own car, and we did well with it.",
      ctx: "Motor Sport · Interview", source: "https://www.motorsportmagazine.com/articles/single-seaters/f1/world-according-jack/",
    },
    rosberg: {
      code: "ROS", number: "6", team: "Mercedes", track: "yasmarina",
      suit: ["#fafcff", "#0ee1bc", "#141726", "split"],
      shell: ["#202332", "#0be4c4", "#ffffff", "stripe"],
      quote: "Through the hard work, the pain, the sacrifices, this has been my target. And now I’ve made it.",
      ctx: "Champion · 2016", source: article + "rosberg-announces-his-retirement-from-f1-racing.5ZWcPPPCsc3kpreN6tKdqs",
    },
    emerson_fittipaldi: {
      code: "FIT", number: "6", team: "Lotus", track: "interlagos",
      suit: ["#222331", "#ffc546", "#ef3d22", "stripe"],
      shell: ["#ff402e", "#181923", "#ffda43", "peak"],
      quote: "I always wanted to race cars.",
      ctx: "Lights to Flag", source: article + "lights-to-flag-emerson-fittipaldi-on-f1-title-glory-with-lotus-and-mclaren.3M9gKcppVYnrzd61ipWuKc",
    },
    hill: {
      code: "GHI", number: "10", team: "Lotus", track: "monaco",
      suit: ["#ff3022", "#fff7e6", "#d9b046", "yoke"],
      shell: ["#1b2233", "#ffffff", "#e4ecee", "oars"],
      quote: "I am an artist. The track is my canvas and my car is my brush.",
      ctx: "Racing archive", source: "https://f1experiences.com/blog/10-iconic-quotes-from-history-of-formula-1",
    },
    damon_hill: {
      code: "DHI", number: "5", team: "Williams", track: "suzuka",
      suit: ["#e6eeff", "#274e9d", "#f4ce14", "yoke"],
      shell: ["#21273e", "#ffffff", "#536cfc", "oars"],
      quote: "I had to get myself together.",
      ctx: "Beyond the Grid", source: article + "i-had-to-get-myself-together-hill-opens-up-on-psychological-battle-to-beat-schumacher.4UF1qBPhoUim61JYLLP6ul",
    },
    norris: {
      code: "NOR", number: "4", team: "McLaren", track: "miami",
      suit: ["#ff850e", "#232533", "#7cdefe", "wings"],
      shell: ["#dfef14", "#182633", "#2676c5", "bolt"],
      quote: "I’m so happy for my whole team, I finally delivered for them.",
      ctx: "Miami · 2024", source: article + "i-finally-delivered-for-them-norris-pays-tribute-to-mclaren-after-about-time.QlzcX52vUknih3rWRdDaB",
    },
  };

  const get = c => archive[c.id] || {
    code: c.code || c.n.split(" ").pop().normalize("NFD").replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase(),
    number: "", team: c.lastTeam,
    suit: ["#303644", c.color, "#f5f7fb", "yoke"],
    shell: [c.color, "#fafbff", "#111722", "peak"],
  };

  // Visors are drawn at both card and suit scale. All paint is local SVG, with
  // unique paint server ids so two copies of a driver can share the same screen.
  let serial = 0;
  function helmet(kit) {
    const [paint, a, b, design] = kit.shell;
    const id = "visor" + ++serial;
    const stripe = (y, height, color) => `<path d="M0 ${y} Q90 ${y + 22} 184 ${y} v${height} q-92 22 -184 0Z" fill="${color}"/>`;
    let pattern;
    switch (design) {
      case "bands":
        pattern = stripe(29, 13, a) + stripe(47, 10, b) + stripe(159, 7, b);
        break;
      case "stars":
        pattern = [51, 91, 131].map(x => `<path transform="translate(${x} 40)" d="M0 -12 3 -4 13 -4 5 2 8 11 0 6 -8 11 -5 2 -13 -4 -3 -4Z" fill="${a}"/>`).join("") + stripe(147, 6, b);
        break;
      case "stripe":
        pattern = `<path fill="${a}" d="M60 0h15v204H60z"/><path fill="${b}" d="M75 0h15v204H75z"/><path fill="#ffce28" d="M90 0h15v204H90z"/>`;
        break;
      case "tartan":
        pattern = stripe(28, 29, a) + stripe(39, 6, b) + stripe(49, 2, "#f3ca52") +
          `<path d="M25 35V61 M51 37V65 M78 39V67 M105 39V67 M132 37V65 M158 34V62" stroke="${b}" stroke-width="7" opacity=".8"/>`;
        break;
      case "bolt":
        pattern = `<path d="M0 4 89 34 58 34 160 66 92 32 135 37 74 0ZM0 110 67 178 17 158 85 214H0ZM184 104 126 169 162 152 94 204H190" fill="${a}"/><path fill="${b}" d="M0 24 126 68 18 51ZM183 128 103 190 185 157Z"/>`;
        break;
      case "oars":
        pattern = `<path d="M6 48 86 62 47 7 28 18 63 48 14 29ZM178 48 98 62 137 7 156 18 121 48 170 29Z" fill="${a}"/>` + stripe(154, 4, b);
        break;
      case "classic":
        pattern = stripe(49, 6, a) + stripe(57, 3, b) + stripe(162, 5, a);
        break;
      default:
        pattern = `<path d="M0 0 92 59 184 0V47L92 78 0 47ZM0 118 92 171 184 118V155L92 180 0 155Z" fill="${a}"/><path d="M0 16 92 67 184 16M0 135 92 176 184 135" fill="none" stroke="${b}" stroke-width="8"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 184 204" class="fut-kit-helmet" aria-hidden="true">
      <defs>
        <clipPath id="${id}s"><path d="M92 3C32 3 12 39 8 93Q4 129 25 159L48 188Q92 210 136 188L159 159Q180 129 176 93C172 39 152 3 92 3Z"/></clipPath>
        <radialGradient id="${id}p" cx=".49" cy=".35" r=".65">
          <stop stop-color="#fff" stop-opacity=".16"/><stop offset=".52" stop-opacity="0"/>
          <stop offset=".84" stop-color="#0b0c1a" stop-opacity=".67"/><stop offset=".9" stop-color="#fff" stop-opacity=".12"/>
          <stop offset="1" stop-opacity=".94"/>
        </radialGradient>
        <linearGradient id="${id}v" x2="1" y2=".23">
          <stop stop-color="#080b15"/><stop offset=".18" stop-color="${b}"/><stop offset=".28" stop-color="#111829"/>
          <stop offset=".57" stop-color="#070b0e"/><stop offset=".73" stop-color="${a}"/><stop offset=".8" stop-color="#e2f8ff"/><stop offset=".83" stop-color="#364964"/><stop offset="1" stop-color="#030718"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#${id}s)">
        <path fill="${paint}" d="M0 0h184v204H0z"/>${pattern}
        <path d="M3 62Q92 54 181 62L176 83Q92 78 8 83Z" fill="#121522"/>
        <text x="92" y="75" fill="white" text-anchor="middle" font-family="Arial,sans-serif" font-style="italic" font-weight="900" font-size="13" letter-spacing="3">${kit.code}</text>
        <path d="M14 83Q92 77 170 83L164 121Q92 146 20 121Z" fill="url(#${id}v)" stroke="#12151d" stroke-width="5"/>
        <path d="M22 86Q92 81 163 86L160 102Q90 90 23 105Z" fill="#f3faff" opacity=".21"/>
        <path d="M24 121Q92 142 160 121 M24 88Q92 82 160 88" fill="none" stroke="#fff" stroke-opacity=".48" stroke-width="1.5"/>
        <path d="M44 140 78 144 81 150 51 149ZM140 140 106 144 103 150 133 149ZM56 188Q92 196 128 188L138 204H46Z" fill="#121724"/>
        <path fill="url(#${id}p)" d="M0 0h184v204H0z"/>
        <path d="M23 52Q40 13 83 11L67 29Q39 34 23 52M92 11Q143 13 157 52L144 39Q121 18 92 11" fill="white" opacity=".47"/>
        <path d="M10 128 47 159M174 128 137 159" stroke="white" stroke-width="2" opacity=".45"/>
      </g>
    </svg>`;
  }

  function suit(c, className) {
    const kit = get(c);
    const [paint, trim, accent, cut] = kit.suit;
    const fronts = {
      chevron: "M0 164H413V400L206 292 0 400Z",
      yoke: "M0 161H413V293L307 259 245 280H167L106 259 0 293Z",
      stripe: "M125 182H166V468H125ZM125 505H166L160 894H137Z",
      wings: "M0 206L206 344 413 206V252L206 385 0 252ZM99 350L171 463H99ZM314 350L242 463H314Z",
      split: "M0 194H107L134 476 105 840H0ZM413 194H306L279 476 308 840H413Z",
    };
    // Match the seams on driver_icon.png in the original 413 × 1102 space.
    // Keep the mask in the same SVG. Browsers block CSS image masks on file://.
    const id = "fabric" + ++serial;
    return `<span aria-hidden="true" class="fut-kit ${className}">
      <svg viewBox="0 0 413 1102" class="fut-kit-body">
        <defs>
          <image id="${id}" href="assets/driver_icon.png" width="413" height="1102"/>
          <mask id="${id}Cut" mask-type="alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="413" height="1102">
            <use href="#${id}"/>
          </mask>
        </defs>
        <use href="#${id}"/>
        <g mask="url(#${id}Cut)" class="fut-kit-paint">
          <path fill="${paint}" d="M0 0H413V1102H0Z"/>
          <path fill="${trim}" d="${fronts[cut]}" stroke="${accent}" stroke-width="5"/>
          <path fill="${trim}" d="M0 223L77 225 15 485H0ZM413 223L335 225 397 485H413ZM0 512H131L149 926 0 910ZM413 513H276L257 977H413Z"/>
          <path fill="${accent}" d="M65 225H76L14 484H1ZM346 225H335L397 484H410ZM0 450L75 465V481L0 467ZM413 450L338 465V481L413 467ZM118 510H125L140 915H134ZM282 510H289L278 965H271Z"/>
          <path fill="#171c2a" d="M97 469Q211 477 310 469V501H97ZM0 534L83 545 98 661H0ZM413 535L330 546 320 669H413ZM90 912L181 924V1096H90ZM202 977L304 986V1102H202Z"/>
          <path fill="${trim}" d="M110 958H191V977H110ZM205 1010H306V1028H205Z"/>
        </g>
        <g mask="url(#${id}Cut)" class="fut-kit-stitch">
          <path fill="${accent}" d="M41 265L73 225 126 210 137 218 79 242 52 280ZM372 265L340 225 287 210 276 218 334 242 361 280Z"/>
          <path d="M20 411L88 425M325 425L393 411M15 418L82 432M331 432L398 418" stroke="${trim}" stroke-width="4"/>
          <path d="M164 220L201 242H213L249 220M202 244V325M208 244V325" stroke="#151722" stroke-opacity=".48" stroke-width="2" fill="none"/>
          <path d="M115 541L129 734M298 541L284 734" stroke="${accent}" stroke-width="4"/>
          <path d="M112 302 133 449M302 302 281 449M141 525 150 896M270 525 266 957" fill="none" stroke="#fff" opacity=".55" stroke-dasharray="3 4" stroke-width="2"/>
          <g transform="skewX(-11)" fill="#121622">
            <path d="M188 283h52v30h-52zM282 283h50v30h-50zM243 475h110v22H243z"/>
            <path fill="${accent}" d="M193 288h7v20h-7zM205 288h7v20h-7zM217 288h17v20h-17z"/>
            <text x="307" y="306" text-anchor="middle" fill="#ffffff" font-size="21">${kit.code}</text>
            <text x="299" y="492" text-anchor="middle" fill="#ffffff" font-size="17" letter-spacing="3">${kit.code} ${kit.number}</text>
          </g>
          <text x="203" y="414" text-anchor="middle" font-size="86" font-style="italic" fill="${c.id === "mansell" ? accent : "#ffffff"}" stroke="#121727" stroke-width="9" paint-order="stroke">${kit.number}</text>
          <path d="M154 429H259L253 436H148Z" fill="${accent}"/>
        </g>
      </svg>
      ${helmet(kit)}
    </span>`;
  }

  // Emoji flags don't render on many Windows installations.
  function flag(nat) {
    const bands = {
      Austrian: ["#e62638", "white", "#e62638"], Dutch: ["#d12637", "white", "#2152a3"],
      German: ["#131622", "#e62930", "#ffcb28"], Argentine: ["#72bfff", "white", "#72bfff"],
      French: ["#143d96", "white", "#ee3540"], Italian: ["#009b62", "white", "#dc343f"],
      Belgian: ["black", "#ffdc21", "#df2838"], Spanish: ["#d61833", "#ffcd25", "#d61833"],
    };
    const union = '<path fill="#15377c" d="M0 0H36V24H0Z"/><path stroke="white" stroke-width="5" d="M0 0L36 24M0 24L36 0"/><path stroke="#e21a38" stroke-width="2.2" d="M0 0L36 24M0 24L36 0"/><path stroke="#fff" stroke-width="8" d="M0 12H36M18 0V24"/><path stroke="#dc1935" stroke-width="5" d="M0 12H36M18 0V24"/>';
    const designs = {
      British: union,
      Brazilian: '<path fill="#009b51" d="M0 0H36V24H0Z"/><path fill="#ffdf24" d="M2 12 18 2 34 12 18 22Z"/><circle cx="18" cy="12" r="6" fill="#182f92"/><path d="M12 11Q18 10 23 14" stroke="white" fill="none"/>',
      Finnish: '<path fill="white" d="M0 0H36V24H0Z"/><path stroke="#143779" stroke-width="6" d="M0 12H36M12 0V24"/>',
      Australian: `<path fill="#122d78" d="M0 0H36V24H0Z"/><g transform="scale(.5)">${union}</g><path fill="white" d="M9 15 12 18 9 21 6 18ZM27 4h2v2h-2zM22 10h2v2h-2zM31 9h2v2h-2zM26 18h2v2h-2zM28 13h1v1h-1z"/>`,
    };
    let field = designs[nat];
    if (bands[nat]) {
      const [x, y, z] = bands[nat];
      field = `<path fill="${x}" d="M0 0H36V24H0Z"/>` +
        (["French", "Italian", "Belgian"].includes(nat)
          ? `<path fill="${y}" d="M12 0H24V24H12Z"/><path fill="${z}" d="M24 0H36V24H24Z"/>`
          : `<path fill="${y}" d="M0 8H36V16H0Z"/><path fill="${z}" d="M0 16H36V24H0Z"/>`);
      if (nat === "Argentine") field += '<circle cx="18" cy="12" r="2.7" fill="#f3a927"/>';
      if (nat === "Spanish") field += '<path d="M0 6H36V18H0Z" fill="#ffcd25"/><path d="M8 9H13V14L10 16 8 14Z" fill="#be3031"/>';
    }
    return field ? `<svg class="fut-kit-flag" aria-hidden="true" viewBox="0 0 36 24">${field}</svg>` : "";
  }

  return { get, suit, helmet, flag };
})();
