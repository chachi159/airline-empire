# Airline Empire

A mobile-first airline tycoon game that runs as a single HTML file. Open `airline-empire.html` in a phone browser - no install, no server, no network needed.

## What it is

- 1,170 real airports with real demand figures (ACI 2025 passenger totals where published, runway-based estimates elsewhere, flagged "est." in game).
- A demand-led route economy: an airframe earns what the market can fill, capped by how many rotations it can fly in a day. A jumbo on a thin market cannot fill its seats; a regional jet on a trunk route runs out of rotations.
- 18 fictional airliner types across four manufacturers (Vantex, Aeron, Stratos, Novair), with side-profile artwork.
- Scheduled routes plus a separate private-charter economy for Novair cabins.
- Six AI competitor airlines with deterministic route networks visible on the map.
- Loans, ranks, reputation, a finance chart and a global leaderboard.

## Controls

- Tap two airports to open a route, or search by city or IATA code.
- One finger pans, two fingers pinch to zoom, double-tap zooms, buttons for zoom and reset.
- Bottom tabs: Network, Fleet, Routes, Charter, Finance, Company, Rivals.

## Map data

Coastlines and borders are from Natural Earth: 1:50m land for the continents, 1:10m land filtered to minor islands so places like Cape Verde, the Azores and the Maldives have real land under their airports. Airport data is derived from OurAirports. The map renders to canvas with a cached layer; gestures move that layer by transform instead of redrawing it.

## Build

`airline-empire.html` is the built game. It is generated from the project sources (`data/app.js`, `data/geo.json`, `build.py`) with `python3 build.py`.

## Status

Built as a phone/tablet game. Desktop layouts are intentionally not supported.

## Play

https://chachi159.github.io/airline-empire/airline-empire.html

## Contributing

Ideas, bug reports and pull requests are welcome. Open an issue to start.

## License

MIT, see LICENSE.
