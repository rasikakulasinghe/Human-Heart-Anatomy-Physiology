# Human heart atlas

An interactive 3D human heart for teaching anatomy. It runs in the browser with no dependencies or build step (WebGL2 required).

- Click any of 65 structures for its name, Latin term, description and clinical note
- Solid cross-sections: four-, two- and three-chamber, short-axis, coronal, transverse
- Coronary territories and AHA 17 segments
- Cardiac cycle with ECG, pressure and volume curves
- Ten-question quiz

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | Contents |
|---|---|
| `index.html`, `style.css`, `app.js` | Page and interface |
| `engine.js` | WebGL2 renderer |
| `anatomy.js` | Names and teaching text |
| `heart-data.js` | Packed geometry (generated) |
| `human-heart.glb` | The model with 63 named parts, for Blender, PowerPoint or Unity |
| `tools/` | Scripts that generate the geometry |

## Rebuild the geometry

Needs Node and g++. Put `artery.lod0.glb`, `vein.lod0.glb` and `organ.lod0.glb` from the
[anatomy-atlas-data](https://huggingface.co/datasets/Inv998/anatomy-atlas-data/tree/main/chunks) dataset in `tools/source/`, then:

```bash
cd tools && mkdir -p build && g++ -O3 -march=native -pthread ao.cpp -o build/ao && node build.js && node glb.js
```

## Limits

For teaching only. Not for diagnosis or surgical planning. The teaching text has not been independently reviewed by a clinician.

- One adult male heart, at rest in diastole, right-dominant.
- The conduction system, fat colouring and wall and valve motion are schematic.
- In the source model each left ventricular papillary muscle serves one mitral leaflet. In life each serves both.
- The pericardium, nerves and lymphatics are not included.

## Credit

Geometry (`heart-data.js`, `human-heart.glb`): BodyParts3D 4.0, © The Database Center for Life Science, licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: regrouped, vessels trimmed, colours, distance fields and a schematic conduction system added.
