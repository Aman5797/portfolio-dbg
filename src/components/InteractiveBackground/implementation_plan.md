# GPU Fluid Simulation — Implementation Plan

## Architecture
```
src/components/InteractiveBackground/
  InteractiveBackground.tsx   ← React component (thin wrapper over canvas)
  shaders/index.ts            ← All GLSL shader source strings
  hooks/useFluidSim.ts        ← WebGL init + simulation loop
  constants/config.ts         ← Tunable parameters + color palette
```

## Pipeline (per frame)
1. Curl → 2. Vorticity → 3. Divergence → 4. Pressure (20x Jacobi) →
5. Gradient-Subtract → 6. Advect velocity → 7. Advect dye → 8. Display

## FBOs needed
- velocity   : DoubleFBO @ SIM_RESOLUTION (128)
- dye        : DoubleFBO @ DYE_RESOLUTION (1440 long axis)
- divergence : FBO @ SIM_RESOLUTION
- curl       : FBO @ SIM_RESOLUTION
- pressure   : DoubleFBO @ SIM_RESOLUTION

## Key visual parameters
- DENSITY_DISSIPATION  = 1.0  → colors fade ~4 sec after cursor stops
- VELOCITY_DISSIPATION = 0.2  → fluid keeps flowing after cursor stops
- CURL = 30                   → strong vorticity / swirling
- SPLAT_RADIUS = 0.25         → brush size (~75px at 1440px wide)
- SPLAT_FORCE = 6000          → velocity injection strength
