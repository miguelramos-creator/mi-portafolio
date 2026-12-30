---
title: "Double-Reduction Gear Train Design"
group: "engineering"
order: 4
dates: "December 2026"
role: "Individual design project"
org: "EGR 3323 Machine Design, Baylor University"
summary: "Gears, shafts and bearings sized to take 20 hp from 1125 rpm down to exactly 294 rpm."
tags: ["Machine design","Gears","Shafts and bearings"]
cover: ../../../assets/fotos/proyectos/gear-train/portada.jpg
coverAlt: "Illustrative 3D render of the gear train: four steel spur gears on three parallel shafts with ball bearings, arranged as two reduction stages."
model: "/models/gear-train.glb"
modelAlt: "Interactive 3D model of the double-reduction gear train. Drag to rotate it and scroll to zoom."
report:
  href: "/docs/gear-train/Ramos_GearTrainReport.pdf"
  pages: 24
galleryFigures: true
gallery:
  - image: ../../../assets/fotos/proyectos/gear-train/foto-01.jpg
    alt: "Schematic of three parallel shafts, a at the bottom and c at the top. Gears C and E mesh near the left bearings, gears B and D near the right ones, with force arrows on shafts b and c."
    caption: "Layout: two stages at opposite ends of the shafts, and the forces the gears put on shafts b and c."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-02.jpg
    alt: "Free-body diagrams of gear B, 84 teeth, and gear D, 150 teeth, showing a tangential force of 266.8 lb, a radial force of 97.1 lb and the shaft torques."
    caption: "Stage 1 free-body diagrams: gears B and D."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-03.jpg
    alt: "Free-body diagrams of gear C, 70 teeth, and gear E, 150 teeth, showing a tangential force of 571.7 lb, a radial force of 208.1 lb and the shaft torques."
    caption: "Stage 2 free-body diagrams: gears C and E, where the loads are highest."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-04.jpg
    alt: "Free-body diagrams of shaft b in the horizontal and vertical planes, with gear forces at 2.1 in and 7.9 in and reactions at bearings C and D."
    caption: "Shaft b: gear forces and bearing reactions in both planes."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-05.jpg
    alt: "Free-body diagrams of shaft c in the horizontal and vertical planes, with the gear E forces at 2.1 in and reactions at bearings E and F."
    caption: "Shaft c: gear forces and bearing reactions in both planes."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-06.jpg
    alt: "Shear and bending-moment diagrams of shaft b. The resultant moment peaks at gear C at 1,108.1 in·lbf."
    caption: "Shaft b shear and moment: the peak is at gear C."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-07.jpg
    alt: "Shear and bending-moment diagrams of shaft c. The resultant moment peaks at gear E at 1,009.2 in·lbf."
    caption: "Shaft c shear and moment: the peak is at gear E."
  - image: ../../../assets/fotos/proyectos/gear-train/foto-08.jpg
    alt: "Goodman diagram for shafts b and c. Both operating points sit well inside the safe region, with factors of safety of 6.52 for shaft b and 3.26 for shaft c."
    caption: "Goodman diagram: both shafts have a comfortable strength margin."
---

## The assignment

Design a double-reduction spur gear train that takes 20 hp in at 1125 rpm and delivers it at 294 rpm. I was responsible for the four gears, the intermediate and output shafts (b and c) and their four bearings. It was an individual course project: design and calculations only, nothing was built.

## Key decisions

- **Stage order.** I put the 84-tooth pinion in the first stage (84/150, then 70/150). That lowers the first-stage tangential force from about 320 lb to 266.8 lb, which means less load and slope on shaft b.
- **Face width: 1.3 in.** It is the narrowest 0.1 in step that works. At 1.2 in, the factor of safety of the most loaded gear would drop to about 1.42, below my target of 1.5.
- **Shaft b: 40 mm.** A 35 mm shaft passed every check, but with only about 1% margin on the slope limit at one bearing. I did not trust a margin that small given my modeling assumptions.
- **Shaft material: 1045 hot-rolled steel.** Stiffness controls these shafts, and all steels have about the same modulus, so a stronger alloy would not have allowed a smaller shaft.

## Results

The output is exactly 294 rpm and every requirement is met: strength, gear separation, shaft slope, bearing life, critical speed and spacing. The lowest gear factor of safety is 1.54.
