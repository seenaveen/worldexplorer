import { feature } from 'topojson-client';
import { geoPath, geoMercator } from 'd3-geo';
import fs from 'fs';

function toPaths(topologyPath, keyProp='ADM0_A3', nameProp='NAME') {
  const topo = JSON.parse(fs.readFileSync(topologyPath, 'utf-8'));
  const fc = feature(topo, Object.values(topo.objects)[0]);
  const proj = geoMercator().fitSize([120,120], fc);
  const path = geoPath(proj);
  const out = {};
  for (const f of fc.features) {
    const iso = f.properties[keyProp];
    out[iso] = path(f);
  }
  return out;
}

const [,, input, outJson] = process.argv;
if (!input || !outJson) {
  console.error('Usage: node topo2svg.js <input.topo.json> <output.json>');
  process.exit(1);
}

const result = toPaths(input);
fs.writeFileSync(outJson, JSON.stringify(result, null, 2));
console.log('Wrote', outJson);
