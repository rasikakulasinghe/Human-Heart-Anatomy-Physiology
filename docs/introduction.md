<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../logo/logo-dark.svg">
  <img src="../logo/logo-light.svg" alt="Interactive Human Heart logo: the heart from the front, circled by a thin ECG trace" height="80">
</picture>

# Interactive Human Heart (Anatomy, Physiology and Pathology): introduction

[README](../README.md) · **Introduction** · [User guide](user-guide.md)

Developed by **Dr Rasika Kulasinghe**

## Why Interactive Human Heart exists

Cardiac imaging and intervention depend on mental reconstruction. The operator sees a slice, a silhouette or a lumen, and has to infer the three-dimensional heart around it. Textbook plates show structures from a few fixed directions, and rarely in the planes used in practice.

Interactive Human Heart lets the reader move between the whole heart and its imaging planes. A structure can be found on the surface, followed into a section, related to a coronary territory, and then watched through the cardiac cycle.

## Who it is for

It is written for postgraduate trainees in cardiology and related specialties, and for those who teach them. It assumes familiarity with basic cardiac anatomy, the 12-lead ECG and standard echocardiographic views. It can support private study, small-group teaching and projection during lectures.

## Learning outcomes

After working through Interactive Human Heart and the exercises in the user guide, a trainee should be able to:

1. Describe the spatial relations of the four chambers, the four valves and the great vessels.
2. Relate the four-, two- and three-chamber and short-axis planes to the whole heart.
3. Trace the major coronary arteries and explain the consequences of occlusion at different levels.
4. Assign regions of the left ventricle to AHA segments, and explain why segments and coronary territories do not match exactly in every patient.
5. Relate the coronary sinus and its tributaries to left ventricular lead placement.
6. Explain how the aortic root, membranous septum and conduction axis are related, and why this matters in valve intervention.
7. Link valve position and ventricular volume to the ECG and pressure changes of each phase of the cycle.

## What the model represents

The geometry comes from BodyParts3D, an anatomical atlas of one adult male. The heart is at rest in diastole: the mitral and tricuspid valves are open and the aortic and pulmonary valves are closed. Coronary circulation is right-dominant.

The view is always that of an observer facing the patient, unless you turn the model. In the anterior view, the patient's left is on the right of the screen.

Models of congenital and acquired disease are not included yet. For now, pathology appears only in the short clinical notes on individual structures and in the teaching exercises.

## How far to trust each element

| Element | Basis | Appropriate use |
|---|---|---|
| Chambers, valves, vessels | BodyParts3D source mesh | Shape and spatial relations |
| Volumes and wall thickness | Measured on that mesh | Describing this model only |
| AHA segments | Computed from geometry | Learning orientation and numbering |
| Coronary territories | Nearest artery in this heart | Discussing typical supply, not predicting it |
| Pressure and volume curves | Typical adult values | Learning sequence and timing |
| Wall and valve motion | Prescribed animation | Learning sequence, not mechanics |
| Conduction system | Drawn schematically | General course only |
| Clinical notes | Written for Interactive Human Heart, not independently reviewed | Prompts for study, to be checked against guidelines |

One point needs particular care. In the source model, each left ventricular papillary muscle sends chordae to a single mitral leaflet. In life, the anterolateral and posteromedial muscles each support both leaflets. Do not use the model to teach chordal distribution.

Next: [User guide](user-guide.md)
