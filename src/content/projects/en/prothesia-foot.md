---
title: "Low-cost K3 Prosthetic Foot"
group: "professional"
order: 1
dates: "Aug 2026 – Present"
role: "Biomedical Design Engineer and Project Lead"
summary: "A monolithic, 3D-printed energy-storage-and-return foot with K3-level performance at a K1 price ($200–250)."
tags: ["Prosthetics","Blender + Python","MJF 3D printing (PA11)"]
cover: ../../../assets/fotos/proyectos/prothesia-foot/portada.jpg
coverAlt: "Photo of the prosthetic foot project."
model: "/models/prothesia-foot.glb"
---

## The problem

Energy-storage-and-return feet are out of reach in low-resource settings, and the affordable designs (Jaipur, SACH) don't store and return energy.

## What I did

I benchmarked energy-storage-and-return architectures and scoped the design to K3 through a trade study (build height, PA11 fatigue). I then generated a dual-rail keel parametrically in Blender with Python, as one continuous loft with no joints or fasteners in the load path. A curvature-constrained centerline solver guards against fatigue cracks, and I verify that every model is a watertight manifold before printing.
