export const FILMS = [
  { id: "film", label: "Film", chip: ["#12283d", "#4f7da3", "#f4f9ff"] },
  { id: "bone", label: "Bone", chip: ["#2e2c29", "#7d7972", "#fbf8f1"] },
  { id: "negative", label: "Negative", chip: ["#f3f1ec", "#7f7e7b", "#0a0a0a"] },
  { id: "heat", label: "Heat", chip: ["#3b0f70", "#b63679", "#fcfdbf"] },
  { id: "material", label: "By material", chip: ["#ff9a3c", "#4cd964", "#4a9bff"] },
  { id: "riso", label: "Riso", chip: ["#f4ede4", "#2c47a6", "#ee5bab"] },
] as const;

export type FilmId = (typeof FILMS)[number]["id"];

const KEY = "xray-palette", EVENT = "xray-film";
const known = (id: string | undefined | null): id is FilmId => FILMS.some((f) => f.id === id);

export const FILM_BOOT = `(function(){var f=null;try{f=localStorage.getItem("${KEY}")}catch(e){}if(${JSON.stringify(FILMS.map((f) => f.id))}.indexOf(f)<0)f=matchMedia("(prefers-color-scheme: light)").matches?"negative":"film";document.documentElement.dataset.film=f})()`;

export function currentFilm(): FilmId {
  const id = document.documentElement.dataset.film;
  return known(id) ? id : "film";
}

export function chooseFilm(id: FilmId) {
  document.documentElement.dataset.film = id;
  try { localStorage.setItem(KEY, id); } catch {}
  dispatchEvent(new Event(EVENT));
}

export function onFilm(run: () => void) {
  addEventListener(EVENT, run);
  return () => removeEventListener(EVENT, run);
}
