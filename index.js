const { addonBuilder, serveHTTP } = require("stremio-addon-sdk");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 7000);
const DATA_URL = process.env.IMAX_DATA_URL || "";
const DATA_FILE = path.join(__dirname, "data", "movies.json");
const REFRESH_MS = Math.max(60, Number(process.env.REFRESH_MINUTES || 10)) * 60 * 1000;

const manifest = {
  id: "community.imax.discovery",
  version: "1.0.0",
  name: "IMAX Discovery",
  description: "Find movies with 1.43:1 and 1.90:1 IMAX sequences, IMAX Enhanced editions and Open Matte releases. Catalog only; use your existing addons to play titles.",
  logo: "https://www.imax.com/themes/custom/imax/logo.svg",
  resources: ["catalog"],
  types: ["movie"],
  idPrefixes: ["tt"],
  catalogs: [
    { type: "movie", id: "imax-all", name: "IMAX Discovery", extra: [{ name: "search", isRequired: false }, { name: "genre", isRequired: false }, { name: "skip", isRequired: false }, { name: "sort", isRequired: false }] },
    { type: "movie", id: "imax-143", name: "IMAX 1.43:1", extra: [{ name: "search", isRequired: false }, { name: "genre", isRequired: false }, { name: "skip", isRequired: false }, { name: "sort", isRequired: false }] },
    { type: "movie", id: "imax-190", name: "IMAX 1.90:1", extra: [{ name: "search", isRequired: false }, { name: "genre", isRequired: false }, { name: "skip", isRequired: false }, { name: "sort", isRequired: false }] },
    { type: "movie", id: "imax-enhanced", name: "IMAX Enhanced", extra: [{ name: "search", isRequired: false }, { name: "genre", isRequired: false }, { name: "skip", isRequired: false }, { name: "sort", isRequired: false }] },
    { type: "movie", id: "open-matte", name: "Open Matte", extra: [{ name: "search", isRequired: false }, { name: "genre", isRequired: false }, { name: "skip", isRequired: false }, { name: "sort", isRequired: false }] }
  ]
};

const seed = [
 {imdb:"tt15398776",title:"Oppenheimer",year:2023,ratio:"1.43:1",categories:["imax-143"],tags:["nolan","drama","biography"],genres:["Drama","History"],franchises:[],rating:8.3,description:"Christopher Nolan's historical epic, featuring sequences filmed with IMAX 65mm cameras."},
 {imdb:"tt1160419",title:"Dune: Part Two",year:2024,ratio:"1.43:1",categories:["imax-143"],tags:["sci-fi","dune","warner-bros"],genres:["Sci-Fi","Adventure"],franchises:["Dune"],rating:8.5,description:"Paul Atreides unites with the Fremen while seeking revenge against the conspirators who destroyed his family."},
 {imdb:"tt15239678",title:"Dune",year:2021,ratio:"1.43:1",categories:["imax-143"],tags:["sci-fi","dune"],genres:["Sci-Fi","Adventure"],franchises:["Dune"],rating:8.0,description:"A noble family becomes embroiled in a war for control over the galaxy's most valuable asset."},
 {imdb:"tt0816692",title:"Interstellar",year:2014,ratio:"1.43:1 sequences",categories:["imax-143"],tags:["nolan","sci-fi","drama"],genres:["Sci-Fi","Drama"],franchises:[],rating:8.7,description:"A team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars."},
 {imdb:"tt0468569",title:"The Dark Knight",year:2008,ratio:"1.43:1 sequences",categories:["imax-143"],tags:["nolan","dc","action"],genres:["Action","Crime"],franchises:["Batman","DC"],rating:9.0,description:"Batman faces the Joker, a criminal mastermind intent on plunging Gotham into anarchy."},
 {imdb:"tt1345836",title:"The Dark Knight Rises",year:2012,ratio:"1.43:1 sequences",categories:["imax-143"],tags:["nolan","dc","action"],genres:["Action","Drama"],franchises:["Batman","DC"],rating:8.4,description:"Eight years after the Joker's reign of chaos, Batman is forced from his exile."},
 {imdb:"tt4154756",title:"Avengers: Infinity War",year:2018,ratio:"1.90:1",categories:["imax-190"],tags:["marvel","mcu","action","sci-fi"],genres:["Action","Adventure"],franchises:["Marvel Cinematic Universe","Avengers"],rating:8.4,description:"The Avengers and their allies attempt to stop Thanos from collecting the Infinity Stones."},
 {imdb:"tt4154796",title:"Avengers: Endgame",year:2019,ratio:"1.90:1",categories:["imax-190"],tags:["marvel","mcu","action","sci-fi"],genres:["Action","Adventure"],franchises:["Marvel Cinematic Universe","Avengers"],rating:8.4,description:"The remaining Avengers assemble once more to reverse the damage caused by Thanos."},
 {imdb:"tt1211837",title:"Doctor Strange",year:2016,ratio:"1.90:1",categories:["imax-190"],tags:["marvel","mcu","action"],genres:["Action","Fantasy"],franchises:["Marvel Cinematic Universe"],rating:7.5,description:"A neurosurgeon discovers the hidden world of mystic arts."},
 {imdb:"tt1877830",title:"The Batman",year:2022,ratio:"1.90:1",categories:["imax-190"],tags:["dc","batman","action"],genres:["Action","Crime"],franchises:["DC","Batman"],rating:7.8,description:"Batman investigates corruption in Gotham City while pursuing the Riddler."},
 {imdb:"tt2527336",title:"Star Wars: The Last Jedi",year:2017,ratio:"1.90:1",categories:["imax-190"],tags:["star-wars","sci-fi","action"],genres:["Sci-Fi","Adventure"],franchises:["Star Wars"],rating:6.9,description:"Rey develops her newly discovered abilities with the guidance of Luke Skywalker."},
 {imdb:"tt2488496",title:"Star Wars: The Force Awakens",year:2015,ratio:"1.90:1",categories:["imax-190"],tags:["star-wars","sci-fi","action"],genres:["Sci-Fi","Adventure"],franchises:["Star Wars"],rating:7.8,description:"A new threat rises decades after the fall of the Empire."},
 {imdb:"tt1630029",title:"Avatar: The Way of Water",year:2022,ratio:"1.90:1",categories:["imax-190"],tags:["cameron","sci-fi"],genres:["Sci-Fi","Adventure"],franchises:["Avatar"],rating:7.5,description:"Jake Sully and Neytiri protect their family on Pandora."},
 {imdb:"tt0499549",title:"Avatar",year:2009,ratio:"1.90:1",categories:["imax-190"],tags:["cameron","sci-fi"],genres:["Sci-Fi","Adventure"],franchises:["Avatar"],rating:7.9,description:"A marine on an alien planet becomes torn between following orders and protecting a world he feels is home."},
 {imdb:"tt6791350",title:"Guardians of the Galaxy Vol. 3",year:2023,ratio:"1.90:1",categories:["imax-190"],tags:["marvel","mcu","action"],genres:["Action","Comedy"],franchises:["Marvel Cinematic Universe","Guardians of the Galaxy"],rating:7.9,description:"The Guardians embark on a mission to save one of their own."},
 {imdb:"tt1745960",title:"Top Gun: Maverick",year:2022,ratio:"1.90:1",categories:["imax-190"],tags:["action","drama"],genres:["Action","Drama"],franchises:["Top Gun"],rating:8.2,description:"Maverick trains a new generation of pilots for a dangerous mission."},
 {imdb:"tt5433140",title:"Fast X",year:2023,ratio:"IMAX Enhanced",categories:["imax-enhanced"],tags:["action","fast-saga"],genres:["Action","Crime"],franchises:["Fast & Furious"],rating:5.7,description:"Dom and his family face a new enemy from their past."},
 {imdb:"tt0120737",title:"The Lord of the Rings: The Fellowship of the Ring",year:2001,ratio:"Open Matte / expanded frame",categories:["open-matte"],tags:["fantasy","adventure"],genres:["Fantasy","Adventure"],franchises:["The Lord of the Rings"],rating:8.9,description:"A hobbit begins a journey to destroy a powerful ring."}
];

let movies = seed;
let lastRefresh = null;
let refreshStatus = "Using bundled starter database";

function normalizeMovie(m) {
  const imdb = String(m.imdb || m.id || "").trim();
  if (!/^tt\d+$/.test(imdb) || !m.title) return null;
  const ratio = String(m.ratio || "").trim();
  const categories = Array.isArray(m.categories) ? m.categories : [];
  const r = ratio.toLowerCase();
  if (r.includes("1.43") && !categories.includes("imax-143")) categories.push("imax-143");
  if (r.includes("1.90") && !categories.includes("imax-190")) categories.push("imax-190");
  if (r.toLowerCase().includes("enhanced") && !categories.includes("imax-enhanced")) categories.push("imax-enhanced");
  if (r.toLowerCase().includes("open matte") && !categories.includes("open-matte")) categories.push("open-matte");
  return {
    imdb, title:String(m.title), year:Number(m.year)||undefined, ratio,
    categories, tags:Array.isArray(m.tags)?m.tags:[], genres:Array.isArray(m.genres)?m.genres:[],
    franchises:Array.isArray(m.franchises)?m.franchises:[], rating:Number(m.rating)||undefined,
    description:m.description||"", poster:m.poster||undefined, background:m.background||undefined
  };
}

async function refreshDatabase() {
  if (!DATA_URL) return;
  try {
    const response = await fetch(DATA_URL, {headers:{accept:"application/json,text/csv"}});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.text();
    let incoming;
    if (DATA_URL.toLowerCase().includes(".csv") || body.trim().startsWith("imdb,")) {
      const lines = body.trim().split(/\r?\n/);
      const headers = lines.shift().split(",").map(x=>x.trim().toLowerCase());
      incoming = lines.map(line => {
        const cols = line.split(",").map(x=>x.trim());
        const row = Object.fromEntries(headers.map((h,i)=>[h,cols[i]||""]));
        return {...row, year:Number(row.year), tags:(row.tags||"").split(";").flatMap(x=>x.split(",")).filter(Boolean),
          genres:(row.genres||"").split(";").filter(Boolean), franchises:(row.franchises||"").split(";").filter(Boolean),
          categories:(row.categories||"").split(";").filter(Boolean), rating:Number(row.rating)};
      });
    } else incoming = JSON.parse(body);
    if (!Array.isArray(incoming)) throw new Error("Remote database must be a JSON array or CSV file");
    const valid = incoming.map(normalizeMovie).filter(Boolean);
    if (!valid.length) throw new Error("Remote database contained no valid IMDb movie IDs");
    movies = valid;
    fs.writeFileSync(DATA_FILE, JSON.stringify(movies,null,2));
    lastRefresh = new Date().toISOString();
    refreshStatus = `Loaded ${movies.length} titles from remote database`;
    console.log(refreshStatus);
  } catch (err) {
    refreshStatus = `Remote refresh failed; keeping last good database: ${err.message}`;
    console.error(refreshStatus);
  }
}

function includesText(movie, query) {
  const haystack = [movie.title,movie.ratio,...movie.tags,...movie.genres,...movie.franchises].join(" ").toLowerCase();
  return haystack.includes(query.toLowerCase());
}
function catalogHandler({type,id,extra={}}) {
  if (type !== "movie") return Promise.resolve({metas:[]});
  let list = movies.filter(m => id==="imax-all" || (m.categories||[]).includes(id));
  if (extra.search) list = list.filter(m=>includesText(m,extra.search));
  if (extra.genre) {
    const g=extra.genre.toLowerCase();
    list=list.filter(m=>[...m.tags,...m.genres,...m.franchises].some(t=>t.toLowerCase()===g || t.toLowerCase().replaceAll(" ","-")===g));
  }
  const sort = (extra.sort||"").toLowerCase();
  if (sort==="rating" || sort==="rating-desc") list.sort((a,b)=>(b.rating||0)-(a.rating||0));
  else if (sort==="year" || sort==="year-desc") list.sort((a,b)=>(b.year||0)-(a.year||0));
  else if (sort==="title" || sort==="title-asc") list.sort((a,b)=>a.title.localeCompare(b.title));
  else if (sort==="year-asc") list.sort((a,b)=>(a.year||0)-(b.year||0));
  const skip=Math.max(0,Number(extra.skip)||0);
  const metas=list.slice(skip,skip+100).map(m=>({
    id:m.imdb,type:"movie",name:m.title,poster:m.poster,
    background:m.background,description:[m.description,m.ratio?`Format: ${m.ratio}`:"",m.franchises.length?`Franchise: ${m.franchises.join(", ")}`:""].filter(Boolean).join("\n\n"),
    releaseInfo:m.year?String(m.year):undefined,imdbRating:m.rating?m.rating.toFixed(1):undefined,
    genres:m.genres.length?m.genres:undefined
  }));
  return Promise.resolve({metas});
}

const builder = new addonBuilder(manifest);
builder.defineCatalogHandler(catalogHandler);
const addon = builder.getInterface();
serveHTTP(addon,{port:PORT});
console.log(`IMAX Discovery running at http://localhost:${PORT}/manifest.json`);
console.log("Database refresh:", DATA_URL ? `every ${REFRESH_MS/60000} minutes` : "disabled (set IMAX_DATA_URL)");
refreshDatabase();
setInterval(refreshDatabase,REFRESH_MS).unref();
