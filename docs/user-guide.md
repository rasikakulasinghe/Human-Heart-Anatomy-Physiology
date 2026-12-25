<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../logo/logo-dark.svg">
  <img src="../logo/logo-light.svg" alt="Interactive Human Heart logo: the heart from the front, circled by a thin ECG trace" height="80">
</picture>

# Interactive Human Heart (Anatomy, Physiology and Pathology): user guide

[README](../README.md) · [Introduction](introduction.md) · **User guide**

Developed by **Dr Rasika Kulasinghe**

- [1. The screen](#1-the-screen)
- [2. Moving the heart](#2-moving-the-heart)
- [3. Identifying structures](#3-identifying-structures)
- [4. Preset scenes](#4-preset-scenes)
- [5. Sections and imaging planes](#5-sections-and-imaging-planes)
- [6. Coronary territories and AHA segments](#6-coronary-territories-and-aha-segments)
- [7. The heartbeat](#7-the-heartbeat)
- [8. The quiz](#8-the-quiz)
- [9. Teaching exercises](#9-teaching-exercises)
- [10. Using the model in other software](#10-using-the-model-in-other-software)
- [11. Troubleshooting](#11-troubleshooting)

## 1. The screen

![The opening screen](images/overview.jpg)

| Area | Contents |
|---|---|
| Top row | Preset scenes, such as **Whole heart** and **Coronary arteries**. Scroll the row sideways to see them all. |
| Centre | The heart, with labels |
| Bottom right | Zoom, **Labels** and **Beat** |
| Bottom row | Standard viewpoints |
| Side panel | Information on the selected structure, and four tabs: **Structures**, **Sections**, **Heartbeat** and **Quiz** |

On a phone or narrow window, the side panel sits below the heart.

### Colours, light and dark

Select the half-filled circle beside the title to open the display settings.

<img src="images/display-settings.jpg" alt="Display settings: three colour profiles, and light, dark or match device" width="400">

| Colours | Character |
|---|---|
| **Clinic teal** (default) | Pale, cool panel with a teal accent that matches the colour of a selected structure |
| **Reading-room graphite** | Neutral greys, so the heart is the only strong colour. The side panel is dark in both modes. |
| **Textbook plum** | Warm ivory paper with a plum accent |

Each has a **Light** and a **Dark** mode. **Match device** follows your phone or computer, and is the setting until you choose another. Your choice is remembered in this browser only. The heart keeps its own colours in every profile, so anatomical colours always mean the same thing.

## 2. Moving the heart

| Action | Mouse | Touch | Keyboard (click the heart first) |
|---|---|---|---|
| Rotate | Drag | Drag with one finger | Arrow keys |
| Zoom | Scroll, or **+** and **−** | Pinch | `+` and `-` |
| Move sideways | Shift-drag or right-drag | Drag with two fingers | – |
| Clear the selection | Click the background | Tap the background | `Esc` |

The viewpoint buttons turn the heart to a fixed direction:

- **Anterior, Left, Posterior, Right, Inferior, Superior** are anatomical views. **Inferior** shows the diaphragmatic surface.
- **RAO 30°, LAO 45°** and **LAO cranial** (LAO 45°, cranial 25°) match common angiographic projections. The image is a solid surface view, not a simulated angiogram.

## 3. Identifying structures

Click any part of the heart. It lights up in teal, and the panel shows its name, Latin term, a description and a clinical note. With a mouse, pointing at a structure shows its name.

Labels are generated from what is visible, so they change with each view. Click a label to select its structure. The **Labels** button turns them on and off.

Three buttons act on the selected structure:

- **Isolate** hides everything else.
- **Transparent** makes it see-through.
- **Hide** removes it, exposing what lies behind.

### The Structures tab

- **Search** by English or Latin name, for example "mitral" or "interventricularis".
- **Click a name** to turn the heart to a scene and angle that show it.
- **Use the checkbox** to show or hide it.
- **See through** makes it transparent.
- **Hide** or **Show** beside a heading acts on the whole group.
- **Show all** restores the complete heart.

## 4. Preset scenes

| Scene | Shows | Useful for |
|---|---|---|
| Whole heart | All surface anatomy | Orientation and surface relations |
| Coronary arteries | Arterial tree through transparent walls | Course, branching and dominance |
| Cardiac veins | Venous tree through transparent walls | Coronary sinus and lead targets |
| Valves and chordae | Leaflets, chordae and papillary muscles | The atrioventricular valve apparatus |
| Valves from above | The base of the heart with the atria removed | Relations of the four valves |
| Blood pools | Chamber cavities as solid shapes | Chamber shape, comparison with angiography |
| Conduction system | Schematic conduction pathway | Course of the bundle branches |

![The arterial tree with the left anterior descending artery selected](images/coronary.jpg)

In **Valves from above** you look from the base towards the apex. The mitral valve is on the left of the screen, the tricuspid on the right, the aortic valve between and above them, and the pulmonary valve at the top.

![The four valves seen from the base](images/valves-from-above.jpg)

## 5. Sections and imaging planes

Open the **Sections** tab and choose a plane. Cut surfaces are drawn solid, so myocardium, cavities and vessels can be read as in a tomographic image.

| Plane | Definition in the model | Orientation on screen |
|---|---|---|
| Four-chamber | Contains the left ventricular long axis and the septal centre | Atria at the top, apex at the bottom, left ventricle on the right |
| Two-chamber | Contains the long axis, at right angles to the septal centre | Seen from the lateral side, looking towards the septum |
| Three-chamber | Contains the long axis and the centre of the aortic valve | Apex towards the left, as in a parasternal long-axis view |
| Short axis | At right angles to the long axis | Seen from the apex, right ventricle on the left |
| Coronal | Frontal plane of the body | Seen from the front |
| Transverse | Horizontal plane of the body | Seen from below, as in CT |

- **Move the plane** slides the cut by up to 60 mm either way.
- **Look from the other side** keeps the plane and shows the opposite half.
- **Remove the cut** restores the whole heart.

You can still rotate the heart, select structures and run the heartbeat while a cut is active.

![Four-chamber section](images/four-chamber.jpg)

These planes are ideal anatomical planes. Images from a patient depend on the acoustic window and probe position. Echocardiography usually displays the apical four-chamber view with the apex at the top, so this section appears upside down by comparison.

## 6. Coronary territories and AHA segments

In the **Structures** tab, use **Colour the ventricles by**.

**Coronary territory** colours each part of the ventricular wall by its nearest artery: LAD red, circumflex blue, right coronary yellow. It applies to this right-dominant heart only and does not model perfusion.

**AHA 17 segments** colours the left ventricle to match the bullseye in the panel. The anterior wall is at the top of the bullseye and the septum on the left.

| Level | Segments |
|---|---|
| Basal | 1 anterior, 2 anteroseptal, 3 inferoseptal, 4 inferior, 5 inferolateral, 6 anterolateral |
| Mid | 7 anterior, 8 anteroseptal, 9 inferoseptal, 10 inferior, 11 inferolateral, 12 anterolateral |
| Apical | 13 anterior, 14 septal, 15 inferior, 16 lateral |
| Apex | 17 |

Combine this with the **Short axis** section and move the plane from base to apex to see each ring in turn.

![Short-axis section coloured by AHA segment](images/aha-short-axis.jpg)

## 7. The heartbeat

Open the **Heartbeat** tab and press **Play**, or use the **Beat** button beside the heart.

- **Step through one beat** moves to any moment. You can also drag along the chart.
- **Heart rate** runs from 20 to 140 per minute. The whole cycle is scaled evenly; in life, diastole shortens more than systole as the rate rises.
- **Watch in…** opens a view suited to the movement you want to study.
- **Reset to rest** returns the heart to its original position.

| Phase | Mitral and tricuspid valves | Aortic and pulmonary valves | Event |
|---|---|---|---|
| Atrial contraction | Open | Closed | Final ventricular filling, after the P wave |
| Isovolumetric contraction | Closed | Closed | First heart sound, pressure rises |
| Rapid ejection | Closed | Open | Volume falls quickly |
| Reduced ejection | Closed | Open | T wave |
| Isovolumetric relaxation | Closed | Closed | Second heart sound, pressure falls |
| Rapid filling | Open | Closed | Timing of a third heart sound |
| Diastasis | Open | Closed | Little flow |

![Ejection in the four-chamber section](images/heartbeat.jpg)

The example curves show a left ventricular volume falling from 120 to 50 ml: a stroke volume of 70 ml and an ejection fraction of 58%. These are typical teaching values. The resting cavity of the model itself measures 98 ml.

Labels are hidden during playback. Pause to bring them back.

## 8. The quiz

Open the **Quiz** tab, choose a topic or **Everything**, and press **Start quiz**. There are up to ten questions of two kinds:

- **Click the structure** named in the question. You can rotate and zoom first.
- **Name the structure** that is highlighted, from up to four choices.

Labels stay off while you answer. Each answer is followed by a short explanation. At the end, structures you missed are listed as buttons for review. Scores are not saved. The blood pools and conduction system are not included.

![A quiz answer with its explanation](images/quiz.jpg)

Opening another tab ends the quiz.

## 9. Teaching exercises

Each exercise takes about five to ten minutes. Attempt the question before opening the discussion points.

### Exercise 1. Inferior infarction with hypotension

1. Open **Coronary arteries** and select the right coronary artery.
2. Follow it from the aortic root to the posterior descending artery, using **Anterior**, **Right** and **Inferior**.
3. Find the right ventricular branches, the acute marginal branches and the posterolateral branches.

*How does the level of occlusion change the clinical picture?*

<details><summary>Discussion points</summary>

- Occlusion before the right ventricular branches can add right ventricular infarction to inferior infarction. Record right-sided leads, especially V4R.
- The atrioventricular nodal artery usually arises from the right coronary artery near the crux, which explains atrioventricular block in inferior infarction. The nodal artery is not modelled.
- Posterolateral branches extend the infarct to the inferolateral wall in right-dominant hearts.

</details>

### Exercise 2. Segments and arteries

1. Choose **AHA 17 segments**, then the **Short axis** section.
2. Move the plane from base to apex and name each segment.
3. Change to **Coronary territory** without moving the plane.

*Which segments change supply around their circumference, and why might another patient differ?*

<details><summary>Discussion points</summary>

- Borders between territories cross segments rather than follow their edges.
- Dominance, the length of the LAD and the size of diagonal and marginal branches all alter supply.
- Regional wall motion abnormality therefore suggests a culprit vessel but does not prove it.

</details>

### Exercise 3. Left ventricular outflow obstruction

1. Choose the **Three-chamber** section.
2. Identify the basal septum, the anterior mitral leaflet and the aortic valve.
3. In **Heartbeat**, step slowly through ejection.
4. In **Structures**, select **Septal perforators**.

*How can the anterior mitral leaflet obstruct the outflow tract, and what does septal ablation target?*

<details><summary>Discussion points</summary>

- The outflow tract lies between the septum and the anterior mitral leaflet. Septal hypertrophy narrows it, and the leaflet can move towards the septum in systole.
- The same movement can cause mitral regurgitation.
- Alcohol septal ablation is delivered through a septal perforator supplying the basal septum.
- The animation shows normal leaflet closure. It does not simulate systolic anterior motion.

</details>

### Exercise 4. The aortic root and heart block

1. Open **Valves from above** and identify the three aortic cusps.
2. Relate the non-coronary and right cusps to the septum and the tricuspid valve.
3. Open **Conduction system** and follow the bundle of His onto the septum.

*Why can aortic valve intervention cause atrioventricular block?*

<details><summary>Discussion points</summary>

- The bundle of His passes through the region of the membranous septum, below the commissure between the right and non-coronary cusps.
- Calcium, a deep prosthesis or surgical sutures in this area can injure the conduction axis.
- The conduction pathway in Interactive Human Heart is schematic, so use it for the general relation only.

</details>

### Exercise 5. Placing a left ventricular lead

1. Open **Cardiac veins**.
2. Follow the coronary sinus from its opening to the great cardiac vein.
3. Identify the middle cardiac vein, the posterior veins of the left ventricle and the left marginal vein.
4. Compare **RAO 30°** and **LAO 45°**.

*Which tributaries reach the lateral wall, and how does each projection help?*

<details><summary>Discussion points</summary>

- The left marginal and posterior veins reach the lateral and inferolateral walls, the usual targets.
- LAO separates septal from lateral positions. RAO separates basal from apical positions.
- Venous anatomy varies widely between patients.

</details>

### Running a group session

1. Set a clinical question before showing the model.
2. Turn labels off and ask trainees to identify structures.
3. Move to the imaging plane that answers the question.
4. Compare it with anonymised echo, CT or angiographic images.
5. Finish with a quiz on the same topic.

## 10. Using the model in other software

`human-heart.glb` holds 63 named parts in eight groups, with plain colours. The ventricular walls form one part.

- **PowerPoint:** Insert › 3D Models › This Device.
- **Blender:** File › Import › glTF 2.0.
- **Unity:** use a glTF importer package.

The file has no labels, sections or animation. Keep the BodyParts3D credit when you use it, and read the licence note in the [README](../README.md#attribution-and-licence).

## 11. Troubleshooting

| Problem | What to do |
|---|---|
| "This browser could not start 3D graphics" | Update the browser and turn on hardware acceleration in its settings. |
| The page is blank | Make sure the whole folder was unzipped, so that `index.html` sits beside its other files. |
| Movement is slow | Make the window smaller, close other tabs, or connect a laptop to power. |
| A structure has disappeared | Press **Show all** in the **Structures** tab. |
| Labels are missing | Check that **Labels** is on, that playback is paused, and that no quiz is running. |
| "The graphics were interrupted" | Reload the page. |
