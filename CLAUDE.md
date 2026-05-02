# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the project

No build step or package manager — open `index.html` directly in a browser. Because `app.js` uses ES modules (`type="module"`), it must be served over HTTP (not `file://`). The quickest way:

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Architecture

Single-page vanilla JS app with no dependencies or framework.

- `js/datosTalleres.js` — exports the `talleres` array (static seed data). Each object has `id`, `nombre`, `instructor`, `categoria`, `cupo`, `inscritos`, and `descripcion`.
- `js/app.js` — all application logic. Imports `talleres` and manages in-memory state: `inscritos[]` (registered students) and `tallerSeleccionado` (currently picked workshop). There is no persistence; state resets on page reload.
- `css/styles.css` — standalone stylesheet, no preprocessor.

### Data flow

1. `mostrarTalleres(lista?)` renders workshop cards from the `talleres` array into `#lista-talleres`. Available cupo is computed as `taller.cupo - taller.inscritos`.
2. Clicking "Seleccionar taller" sets `tallerSeleccionado` and populates the read-only `#taller-seleccionar` field.
3. Form submission validates name, institutional email (`/^[0-9]{8,11}@ues\.mx$/i`), duplicate check, and remaining cupo, then pushes to `inscritos[]` and increments `taller.inscritos` in place.
4. The search input filters `talleres` by name on every `input` event and re-renders the grid.

### Key constraint

Email validation enforces the format `<8-11 digits>@ues.mx`. Any change to the regex or domain must be coordinated with the institutional rules.
