// Silhouettes and palette for the crop registry. Each drawing fits a 96-unit square.
const designs: Record<string, [string, string, string?]> = {
  arrowroot: ["rhizome", "e8c18a"],
  atis: ["scaled", "91bb5b"],
  avocado: ["avocado", "54793a"],
  bamboo_shoots: ["shoot", "d19a50"],
  banana: ["banana", "ffcc37"],
  banana_blossom: ["shoot", "af3456"],
  basil: ["leaf", "489b48"],
  bell_pepper: ["lobes", "ea4432"],
  bitter_gourd: ["ridge", "63a73a"],
  bottle_gourd: ["bottle", "a3cf62"],
  broccoli: ["floret", "318447"],
  cabbage: ["cabbage", "9fc956"],
  calamansi: ["citrus", "649630", "ffac31"],
  camansi: ["scaled", "8f9e32"],
  camote_tops: ["heart", "588340"],
  carrot: ["tap", "f28226"],
  cassava: ["tuber", "996038", "fff4cd"],
  cauliflower: ["floret", "fff2cc"],
  celery: ["stalk", "8fc34e"],
  chayote: ["pear", "9bcb51"],
  chico: ["oval", "ad7139"],
  chili_leaves: ["leaf", "42834b"],
  chili_pepper: ["chili", "e33c23"],
  chinese_cabbage: ["head", "b5cf63"],
  cowpea: ["bean", "f9e5b7", "582d26"],
  cucumber: ["long", "38874a"],
  dragon_fruit: ["dragon", "e83978"],
  duhat: ["cluster", "543568"],
  eggplant: ["aubergine", "703881"],
  garlic: ["lobes", "fff0d6"],
  ginger: ["rhizome", "dba34f"],
  green_papaya: ["pear", "6ba23f"],
  guava: ["cut", "8eb84c", "ff8877"],
  habichuelas: ["pods", "6eb537"],
  jackfruit: ["scaled", "b8bc35"],
  jackfruit_young: ["scaled", "669434"],
  jicama: ["bulb", "e4b677"],
  kamias: ["cluster", "aacc42"],
  kangkong: ["heart", "3e9346"],
  kidney_bean: ["bean", "a3322e"],
  lanzones: ["cluster", "f2c659"],
  lemon: ["citrus", "f6ce25", "ffe976"],
  lemongrass: ["grass", "75a545"],
  lepote: ["cluster", "a85036"],
  lettuce: ["head", "90bf36"],
  lima_bean: ["bean", "aacf71"],
  malunggay_leaves: ["sprig", "47943e"],
  mandarin: ["citrus", "f18c13", "ffaf23"],
  mango: ["mango", "ffc225"],
  mangosteen: ["round", "643463"],
  melon: ["cut", "9aaf54", "ffb44b"],
  mung_bean: ["peas", "7fa437"],
  mustard_greens: ["head", "53993b"],
  okra: ["ridge", "4b8c38"],
  onion: ["bulb", "b04a72"],
  orange: ["citrus", "f87717", "ffae28"],
  oregano: ["leaf", "7caf51"],
  paco: ["fern", "368550"],
  pao_galiang: ["tuber", "82563d", "ffedbf"],
  papaya: ["cut", "efae2d", "ff7619"],
  passion_fruit: ["cut", "794667", "ffbf28"],
  patola: ["ridge", "77b24d"],
  peanut: ["nut", "db9c4f"],
  pechay: ["head", "40884a"],
  pigeon_pea: ["peas", "b5884c"],
  pili_nut: ["nut", "77412b"],
  pineapple: ["pine", "edac28"],
  pomelo: ["citrus", "bfca49", "f59887"],
  purple_yam: ["tuber", "744373", "9a64c2"],
  radish: ["tap", "fff8e1"],
  rambutan: ["hair", "e43e25"],
  santol: ["round", "dc9733"],
  sineguelas: ["cluster", "ba4228"],
  soursop: ["scaled", "679342"],
  squash: ["lobes", "f69821"],
  squash_tops: ["heart", "70a340"],
  star_apple: ["cut", "805181", "fff4ed"],
  strawberry: ["berry", "ed3836"],
  string_bean: ["pods", "338453"],
  sweet_peas: ["peas", "82bc36"],
  sweet_potato: ["tuber", "b54851", "ffb03b"],
  tamarind: ["pods", "a56832"],
  taro: ["tuber", "88583c", "ecdaee"],
  taro_leaves: ["heart", "366b43"],
  tomato: ["round", "ee4633"],
  tugue: ["tuber", "b68553", "fff0c1"],
  turmeric: ["rhizome", "ed871d"],
  watermelon: ["cut", "288149", "f84144"],
  white_potato: ["oval", "d8a85b"],
  winged_bean: ["ridge", "4baf50"],
};

const paths: Record<string, string> = {
  round: "M48 26C7 10 5 79 42 82C85 90 95 12 48 26Z",
  oval: "M54 15C18 9 1 72 33 80S91 21 54 15Z",
  pear: "M46 13C26 13 31 34 19 48S14 84 45 84S86 63 70 44S64 13 46 13Z",
  bottle: "M40 11Q24 12 33 39C35 50 5 59 25 78S89 78 63 51Q52 43 56 30T40 11",
  mango: "M66 15C20 2 39 53 12 62C4 69 41 94 67 68C84 51 86 21 66 15Z",
  aubergine: "M65 17C46 14 56 32 27 40S11 91 41 82Q76 74 76 25Z",
  long: "M70 11Q82 10 84 24Q80 64 35 82C12 92 4 63 24 56Q45 48 55 23Q60 11 70 11",
  ridge: "M69 12Q89 23 65 53Q40 80 11 82Q12 62 38 33Q57 9 69 12",
  chili: "M64 15C40 9 53 66 10 73Q5 79 20 79C64 76 96 27 64 15Z",
  bulb: "M46 11C47 29 16 29 16 54A32 28 0 0 0 80 54C80 29 52 30 50 11Z",
  tap: "M38 26Q54 16 69 38Q70 50 18 87Q12 84 38 26",
  berry: "M49 23C3 9 8 54 42 84Q48 90 55 83C94 42 87 11 49 23",
  shoot: "M50 6Q-16 84 47 84Q108 84 50 6",
  scaled: "M53 13C22 7 5 60 29 78S81 70 78 37Q76 17 53 13",
  dragon:
    "M48 23L37 9L33 28L16 19L21 41L10 40C14 95 84 101 85 37L72 46L78 17L59 28L58 7Z",
  pine: "M47 28C12 23 9 85 47 86S85 22 47 28",
};
function drawing(id: string, kind: string, inside: string) {
  const green = "#337345";
  const crown = (
    <path
      fill={green}
      d="M47 26L30 19L41 31L31 39L49 33L65 41L58 31L72 22L52 25L55 13L49 12Z"
    />
  );
  const stem = <path fill={green} d="M48 21Q55 0 79 9Q73 23 51 17L50 23Z" />;
  const shine = (
    <ellipse
      fill="#fff"
      opacity=".36"
      cx="33"
      cy="38"
      rx="5"
      ry="10"
      transform="rotate(30 33 38)"
    />
  );
  const lines = (n: number, step: number, d: string) =>
    Array.from({ length: n }, (_, i) => (
      <path
        key={i}
        d={d}
        transform={"translate(0 " + i * step + ")"}
        fill="none"
        stroke="#45280e"
        strokeOpacity=".29"
        strokeWidth="2.5"
      />
    ));
  switch (kind) {
    case "avocado":
      return (
        <>
          {stem}
          <path d={paths.pear} />
          <path
            d={paths.pear}
            transform="translate(7 6) scale(.85)"
            fill="#dcef87"
          />
          <circle cx="46" cy="59" r="17" fill="#92431d" />
          <circle cx="40" cy="53" r="5" fill="#da8746" />
        </>
      );
    case "banana":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d="M15 32Q9 84 65 76Q87 71 86 60Q36 72 21 29Z"
              transform={"rotate(" + -i * 14 + " 18 33)"}
              stroke="#bb7511"
              strokeWidth="2"
            />
          ))}
          <path d="M14 36L8 21L17 17L24 32Z" fill="#6a5924" />
        </>
      );
    case "citrus":
    case "cut":
      return (
        <>
          {stem}
          <ellipse cx="39" cy="47" rx="31" ry="32" />
          {shine}
          <g transform="translate(59 59)">
            <circle r="28" />
            <circle r="24" fill="#fff4cf" />
            <circle r="21" fill={inside} />
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + i * 45 + ")"}
                d={kind === "citrus" ? "M0 0V21" : "M0 6Q4 13 0 14Q-4 13 0 6"}
                fill="#532e1d"
                stroke={kind === "citrus" ? "#fff4cf" : "none"}
                strokeWidth="2"
              />
            ))}
          </g>
        </>
      );
    case "lobes":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={[34, 62, 48][i]}
              cy="53"
              rx="21"
              ry={i === 2 ? 32 : 28}
              stroke="#54220d"
              strokeOpacity=".25"
              strokeWidth="2"
            />
          ))}
          <path
            fill={id === "garlic" ? "#cbb68c" : green}
            d="M33 30L44 22L40 8L50 6L54 22L65 30Z"
          />
          {shine}
        </>
      );
    case "cabbage":
      return (
        <>
          <circle cx="48" cy="47" r="37" />
          <path
            d="M14 31Q52 37 59 82Q9 89 14 31M81 29Q58 32 44 82Q83 93 81 29"
            fill="#508f43"
          />
          <path
            d="M20 41L48 77L75 40M34 17Q66 26 53 43"
            stroke="#d6eaa4"
            strokeWidth="4"
            fill="none"
          />
        </>
      );
    case "floret":
      return (
        <>
          <path
            fill="#75a44c"
            d="M39 84L37 61L12 43L40 49L47 23L56 49L81 38L57 64L59 84Z"
          />
          {[
            [27, 42],
            [67, 42],
            [35, 29],
            [59, 28],
            [47, 39],
            [47, 22],
          ].map(([x, y]) => (
            <circle
              key={x + "-" + y}
              cx={x}
              cy={y}
              r="16"
              stroke="#314b22"
              strokeOpacity=".2"
              strokeWidth="2"
            />
          ))}
        </>
      );
    case "grass":
    case "stalk":
    case "leaf":
    case "heart":
    case "head":
    case "sprig":
    case "fern":
      return (
        <>
          {[-40, -19, 37, 19, 0].map((angle, i) => (
            <g
              key={angle}
              transform={
                "rotate(" +
                angle +
                " 48 80) translate(0 " +
                (i === 4 ? 0 : 11) +
                ")"
              }
            >
              {kind === "sprig" || kind === "fern" ? (
                Array.from({ length: 5 }, (_, n) => (
                  <ellipse
                    key={n}
                    cy={13 + n * 9}
                    cx={n % 2 ? 43 : 53}
                    rx="8"
                    ry="5"
                  />
                ))
              ) : (
                <path
                  d={
                    kind === "heart"
                      ? "M48 63Q9 2 48 18Q86 2 48 63"
                      : kind === "head" || kind === "stalk"
                        ? "M48 72Q16 20 35 16Q37 5 48 10Q63 5 65 23Q64 45 48 72"
                        : kind === "grass"
                          ? "M48 75Q28 31 44 0Q42 41 52 70"
                          : "M48 6Q15 32 48 59Q80 34 48 6"
                  }
                  stroke="#215d32"
                  strokeWidth="1.5"
                />
              )}
              <path
                d="M48 75V25"
                stroke={
                  id === "pechay" || id === "chinese_cabbage"
                    ? "#fffee1"
                    : "#b5d473"
                }
                strokeWidth={kind === "head" || kind === "stalk" ? 9 : 3}
                strokeLinecap="round"
              />
            </g>
          ))}
        </>
      );
    case "cluster":
    case "peas":
    case "bean":
      return (
        <>
          {kind === "cluster" && stem}
          {[
            [28, 35],
            [52, 28],
            [67, 47],
            [26, 60],
            [50, 68],
            [46, 49],
          ].map(([x, y], i) => (
            <g
              key={i}
              transform={
                "translate(" + x + " " + y + ") rotate(" + i * 49 + ")"
              }
              stroke="#45280e"
              strokeOpacity=".25"
              strokeWidth="1.5"
            >
              {kind === "bean" ? (
                <path d="M-13 -7C-22 7 -7 18 0 10Q2 6 10 7C20 6 18 -21 -13 -7" />
              ) : (
                <ellipse
                  rx={kind === "peas" ? 10 : 14}
                  ry={kind === "peas" ? 10 : 16}
                />
              )}
              <ellipse
                cx="-4"
                cy="-5"
                rx="3"
                ry="4"
                fill={inside || "#fff"}
                opacity=".5"
              />
            </g>
          ))}
        </>
      );
    case "pods":
    case "nut":
      return (
        <>
          {[-1, 0, 1].map((i) => (
            <g key={i} transform={"rotate(" + (i * 21 + 28) + " 48 9)"}>
              <path
                d={
                  kind === "nut"
                    ? "M50 14C24 9 39 38 36 49Q46 76 60 49C64 38 54 36 58 26Q60 16 50 14"
                    : "M46 9Q61 49 40 84Q86 59 55 11Z"
                }
                stroke="#493019"
                strokeOpacity=".4"
                strokeWidth="2"
              />
              {lines(4, 9, "M46 20L55 24")}
            </g>
          ))}
        </>
      );
    case "rhizome":
      return (
        <>
          <path
            d="M19 66L54 49L69 23M34 57L28 28M51 49L73 64M54 41L43 25"
            fill="none"
            stroke="currentColor"
            strokeWidth="21"
            strokeLinecap="round"
          />
          {lines(3, 7, "M21 31L37 28M52 29L67 39")}
        </>
      );
    case "tuber":
      return (
        <>
          <path d={paths.long} />
          {lines(4, 10, "M41 36l7 3M30 49l3 4")}
          <ellipse cx="66" cy="65" rx="22" ry="19" />
          <ellipse cx="65" cy="63" rx="18" ry="15" fill={inside} />
        </>
      );
    case "hair":
      return (
        <>
          {Array.from({ length: 20 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 18 + " 48 48)"}
              d="M44 23Q38 11 51 4L51 25Z"
            />
          ))}
          <circle cx="48" cy="48" r="32" />
          {shine}
        </>
      );
    default:
      return (
        <>
          {kind === "pine" && (
            <path fill={green} d="M44 41L18 9L39 21L47 1L56 22L76 6L56 44Z" />
          )}
          {kind === "tap" && (
            <path fill={green} d="M52 36L43 6L56 16L73 3L68 21L87 21L60 39Z" />
          )}
          <path d={paths[kind]} />
          {["round", "berry"].includes(kind) && crown}
          {["mango", "pear", "scaled", "oval", "bottle"].includes(kind) && stem}
          {["long", "ridge", "chili", "aubergine"].includes(kind) && (
            <path
              fill={green}
              d="M52 21Q56 10 68 15L76 5L82 10L74 18L78 35L65 24L54 31Z"
            />
          )}
          {["pine", "scaled", "berry"].includes(kind) &&
            Array.from({ length: 4 }, (_, i) => (
              <g key={i} transform={"translate(0 " + i * 10 + ")"}>
                {[0, 1, 2, 3].map((j) => (
                  <circle
                    key={j}
                    cx={32 + j * 10 + (i % 2) * 4}
                    cy="38"
                    r={kind === "berry" ? 2 : 4}
                    fill={kind === "berry" ? "#fff3ae" : "#32430a"}
                    opacity={kind === "berry" ? 1 : 0.32}
                  />
                ))}
              </g>
            ))}
          {kind === "ridge" && (
            <path
              d="M19 75L62 20M23 78L70 26"
              stroke="#c3de76"
              strokeWidth="3"
            />
          )}
          {kind === "shoot" && lines(3, 13, "M27 36Q44 52 68 34")}
          {kind === "bulb" && (
            <path
              d="M48 25Q20 55 48 81Q70 56 48 25"
              fill="none"
              stroke="#fff"
              strokeOpacity=".4"
              strokeWidth="3"
            />
          )}
          {["round", "long", "mango", "oval", "aubergine", "pear"].includes(
            kind,
          ) && shine}
        </>
      );
  }
}
export default function CropArt({ id }: { id: string }) {
  const [kind, color, inside] = designs[id] ?? ["leaf", "458c4d"];
  return (
    <svg
      className="crop-art"
      aria-hidden="true"
      viewBox="0 0 96 96"
      width="72"
      height="72"
      color={"#" + color}
      fill="currentColor"
    >
      <ellipse cx="48" cy="85" rx="30" ry="5" fill="#143c30" opacity=".12" />
      {drawing(id, kind, inside ? "#" + inside : "")}
    </svg>
  );
}
