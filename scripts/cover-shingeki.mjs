// Génère covers/shingeki.svg à partir des contours de la carte (aucune donnée de voyage).
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const context = vm.createContext({});
vm.runInContext("var window = globalThis, self = globalThis;", context);
for (const lib of ["d3.min.js", "topojson-client.min.js", "world-110m.js"]) {
  vm.runInContext(readFileSync(new URL("sites/shingeki/lib/" + lib, root), "utf8"), context);
}
const world = Object.keys(context).map((k) => context[k]).find((v) => v?.type === "Topology");
const { d3, topojson } = context;
const land = topojson.feature(world, world.objects.countries);
land.features = land.features.filter((f) => f.properties.name !== "Antarctica");
const path = d3.geoPath(d3.geoNaturalEarth1().fitExtent([[20, 30], [620, 330]], land)).digits(1);
writeFileSync(new URL("covers/shingeki.svg", root),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#16324a"/>` +
  `<path d="${path(land)}" fill="#4cc38a" stroke="#16324a" stroke-width=".7"/></svg>\n`);
