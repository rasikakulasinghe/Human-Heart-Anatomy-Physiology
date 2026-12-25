<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/logo-dark.svg">
  <img src="logo/logo-light.svg" alt="Interactive Human Heart logo: the heart from the front, circled by a thin ECG trace" height="110">
</picture>

# Interactive Human Heart (Anatomy, Physiology and Pathology)

**An interactive three-dimensional model of the heart for postgraduate cardiology teaching.**

Developed by **Dr Rasika Kulasinghe**

Interactive Human Heart presents one adult human heart as 65 separately identifiable structures, including individual valve leaflets with their chordae tendineae, the papillary muscles, and the coronary arterial and venous trees. It links gross morphology to the planes, projections and segment models used in echocardiography, cardiac CT and MRI, and coronary angiography. It runs in a web browser and needs no installation.

**[Open Interactive Human Heart in your browser](https://rasikakulasinghe.github.io/Interactive-Human-Heart-Anatomy-Physiology-and-Pathology/)**

![Anterior view of the heart with automatic labels](docs/images/overview.jpg)

> **Educational use only.** Interactive Human Heart is not a medical device. Do not use it for diagnosis, procedural planning or patient-specific decisions. The clinical text has not yet had independent specialist review.

## Documentation

| Document | Purpose |
|---|---|
| [Introduction](docs/introduction.md) | Aims, intended readers, learning outcomes, and how to interpret the model |
| [User guide](docs/user-guide.md) | Every control, imaging planes, teaching exercises, and troubleshooting |

## Intended readers

- Cardiology trainees and candidates for postgraduate medical examinations
- Trainees in cardiac surgery, radiology, anaesthesia and intensive care
- Cardiac physiologists and sonographers
- Faculty who teach cardiac anatomy and imaging

It assumes a working knowledge of cardiac anatomy, the ECG and basic echocardiographic views.

## Scope

| Domain | Content |
|---|---|
| Morphology | Chambers, septum, great vessels, 11 valve leaflets and cusps, 5 papillary muscles |
| Coronary circulation | 13 arterial groups to branch level and 9 venous groups |
| Sectional anatomy | Four-, two- and three-chamber, short-axis, coronal and transverse planes, each adjustable by ±60 mm |
| Angiographic orientation | RAO 30°, LAO 45° and LAO 45° with 25° cranial angulation |
| Myocardial segmentation | AHA 17-segment model with a matching bullseye plot [2] |
| Coronary territories | Nearest-artery map for the LAD, circumflex and right coronary arteries |
| Cardiac cycle | Seven phases linked to ECG, left ventricular and aortic pressure, and left ventricular volume |
| Conduction system | Schematic pathway from sinoatrial node to Purkinje fibres |
| Self-assessment | Ten-question quiz on identification and naming |
| Display | Three colour profiles (Clinic teal, Reading-room graphite, Textbook plum), each in light and dark |

| Three-chamber section | AHA segments in short axis |
|---|---|
| ![Three-chamber section](docs/images/three-chamber.jpg) | ![Short-axis section coloured by AHA segment](docs/images/aha-short-axis.jpg) |

## Reference dimensions of the model

These values were measured on the mesh. They describe this one model and are not normal ranges. For reference values, use current chamber quantification guidelines [3].

| Measurement | Value |
|---|---|
| Left ventricular cavity volume | 98 ml |
| Right ventricular cavity volume | 117 ml |
| Left atrial cavity volume | 52 ml |
| Right atrial cavity volume | 85 ml |
| Left ventricular long axis, endocardial apex to mitral annular centre | 76 mm |
| Mid-ventricular wall thickness: septal / anterior / lateral / inferior | 8–10 / 9–10 / 9 / 10–11 mm |
| Right ventricular free wall, mid level | 3 mm |
| Coronary dominance | Right |
| State represented | Diastole, with the mitral and tricuspid valves open |

## Getting started

**Online:** open the [live app](https://rasikakulasinghe.github.io/Interactive-Human-Heart-Anatomy-Physiology-and-Pathology/). The first load includes up to about 4 MB of heart geometry.

**On your own computer:**

1. Download the repository (**Code › Download ZIP**) and unzip it, or clone it.
2. Open `index.html` in a current version of Chrome, Edge, Firefox or Safari.

No server or installation is needed. WebGL2 is required. Without an internet connection the page uses standard system fonts.

`human-heart.glb` contains the same anatomy as 63 named parts, for use in Blender, PowerPoint, Unity and other 3D software.

### Releases

Numbered versions are on the [releases page](../../releases), with notes on what each one contains and its known limits. The first is v0.1.0. The live app follows `main`, so it can be newer than the latest release.

### Publishing the site

The app is a set of static files with no build step. GitHub Pages serves it from this repository, and a change merged into `main` updates the live site. To host it elsewhere, copy the repository's files to any web server. To publish a fork with GitHub Pages, follow GitHub's guide to [configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Methods

1. **Source geometry.** Surface meshes come from BodyParts3D 4.0, a whole-body model of an adult male [1], obtained in a further simplified form from the [anatomy-atlas-data](https://huggingface.co/datasets/Inv998/anatomy-atlas-data) dataset.
2. **Preparation.** Meshes were grouped into teaching structures, and long vessels were trimmed and capped.
3. **Left ventricular axis.** The long axis was fitted to the centroids of serial cavity slices. The septal centre was set midway between the LAD and posterior descending arteries.
4. **Segmentation.** AHA segments are assigned from position along the long axis and angle around it. The boundaries are geometric.
5. **Coronary territories.** Each point in the ventricular wall takes the colour of its nearest artery. Right ventricular branches of the LAD are left out of this calculation. The map does not model perfusion or collaterals.
6. **Cardiac cycle.** Wall thickening, long-axis shortening and leaflet movement are prescribed animations. Pressure and volume curves are typical adult values for 75 beats per minute.

## Limitations

- Interactive Human Heart represents a single adult male heart. It does not show normal variation, and it includes no congenital or acquired disease yet. For now, pathology appears only in the short clinical notes on individual structures and in the teaching exercises.
- The source meshes are simplified, so fine surface detail such as trabeculation is limited.
- Each left ventricular papillary muscle serves one mitral leaflet in the source model. In life, the anterolateral and posteromedial muscles each serve both leaflets.
- The conduction system, epicardial fat, wall motion and leaflet motion are schematic.
- The pericardium, cardiac nerves, lymphatics, oesophagus and airways are not included.
- Pulmonary cusp names follow the source model and differ from some textbooks.

## Repository structure

| Path | Contents |
|---|---|
| `index.html`, `style.css`, `app.js`, `theme.js` | Page and interface. Colour profiles are in `style.css`; `theme.js` stores the choice |
| `engine.js` | WebGL2 renderer |
| `anatomy.js` | Structure names, Latin terms and teaching text |
| `heart-data.js` | Packed geometry (generated) |
| `human-heart.glb` | Model for other 3D software |
| `logo/`, `manifest.webmanifest` | Logo, icons and the settings for installing the page as an app |
| `docs/` | Introduction, user guide, content licence and images |
| `LICENSE` | MIT licence for the code |
| `.github/` | Issue forms and the pull request template |
| `tools/` | Scripts that generate the geometry |

<details>
<summary>Rebuilding the geometry</summary>

This needs Node.js and g++. Place `artery.lod0.glb`, `vein.lod0.glb` and `organ.lod0.glb` from the [source dataset](https://huggingface.co/datasets/Inv998/anatomy-atlas-data/tree/main/chunks) in `tools/source/`, then run:

```bash
cd tools && mkdir -p build && g++ -O3 -march=native -pthread ao.cpp -o build/ao && node build.js && node glb.js
```

</details>

## Help, corrections and contributions

- **Using the app:** start with the [user guide](docs/user-guide.md), including its [troubleshooting](docs/user-guide.md#11-troubleshooting) section.
- **Correcting the content:** clinicians and anatomists are welcome to open a [content correction](../../issues/new?template=content-correction.yml) with a supporting reference.
- **Reporting a fault or suggesting an idea:** [choose an issue form](../../issues/new/choose).
- **Contributing:** read the [contributing guide](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).
- **Security problems:** follow the [security policy](SECURITY.md).

Issues are public, so never include patient information. This project cannot give advice about individual patients.

## How to cite

Use **Cite this repository** in the sidebar of the GitHub page, which reads [CITATION.cff](CITATION.cff). Give the version and the date you accessed the app, and credit BodyParts3D as well if you reproduce the model.

## Attribution and licence

**Developer:** Dr Rasika Kulasinghe. This credit covers the app, not the source heart geometry, which is credited separately below.

**Geometry** (`heart-data.js`, `human-heart.glb`): BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), modified as described under Methods. This is the licence and credit given on the [official BodyParts3D licence page](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) (last updated 27 February 2025), and the dataset used here states the same licence. Some older copies of BodyParts3D state CC BY-SA 2.1 Japan instead.

**Logo** (`logo/`): original artwork made for this project. The lettering is set in Alegreya and Alegreya Sans, which are under the [SIL Open Font License](https://openfontlicense.org/). The logo is not covered by the licences below, so please ask before reusing it.

**Code:** [MIT](LICENSE).

**Teaching text and documentation:** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). You may share and adapt them for non-commercial purposes, with credit and under the same licence. The [content licence page](docs/content-licence.md) sets out which licence covers which part, and gives a suggested credit.

## References

1. Mitsuhashi N, et al. BodyParts3D: 3D structure database for anatomical concepts. *Nucleic Acids Research*. 2009;37(Database issue):D782–D785.
2. Cerqueira MD, et al. Standardized myocardial segmentation and nomenclature for tomographic imaging of the heart. *Circulation*. 2002;105(4):539–542.
3. Lang RM, et al. Recommendations for cardiac chamber quantification by echocardiography in adults. *Journal of the American Society of Echocardiography*. 2015;28(1):1–39.
