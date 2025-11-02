# Shape Pipeline

1) Download Natural Earth Admin-0 shapefiles and convert to TopoJSON (use mapshaper or ogr2ogr + topojson).
2) Run:
```bash
cd infra/scripts
npm i
node topo2svg.js ../data/countries-10m.topo.json ../../apps/mobile/assets/country_paths.json
```
This will regenerate `country_paths.json` used by the mobile app `CountryShape` component.
