/* ─────────────────────────────────────────────────────────────────────
 * Highly tuned parameters for a thick, viscous oil-paint simulation.
 * ───────────────────────────────────────────────────────────────────── */

/** Low resolution for simulation math (pressure/velocity) to remain fast */
export const SIM_RESOLUTION = 128;

/** Higher resolution for the dye (color) field to keep edges sharp and solid */
export const DYE_RESOLUTION = 1024;

/**
 * Dye dissipation rate.
 * Lower value = paint stays on screen longer.
 * 0.45 makes the paint slowly dissolve over ~8-10 seconds.
 */
export const DENSITY_DISSIPATION = 0.45;

/**
 * Velocity dissipation rate (fluid friction/viscosity).
 * Higher value = paint acts heavy and stops quickly, resisting chaotic ripples.
 * 1.8 gives the paint a very heavy, viscous "acrylic/oil" flow on glass.
 */
export const VELOCITY_DISSIPATION = 1.8;

/** Number of pressure Jacobi iterations (higher = more incompressible and stable) */
export const PRESSURE_ITERATIONS = 24;

/** Curl strength (vorticity confinement). Higher = more swirling ridges. */
export const CURL = 40;

/** Size of the brush splat (percentage of viewport) */
export const SPLAT_RADIUS = 0.35;

/** Splat force injected by cursor velocity. Lower values prevent watery explosions. */
export const SPLAT_FORCE = 3000;

/** Elegant, rich oil paint color palette */
export const PALETTE = [
  { r: 0.05, g: 0.12, b: 0.85 }, // Ultramarine Blue
  { r: 0.00, g: 0.75, b: 0.90 }, // Cyan
  { r: 0.88, g: 0.05, b: 0.45 }, // Magenta
  { r: 0.98, g: 0.40, b: 0.02 }, // Orange
  { r: 0.95, g: 0.85, b: 0.05 }, // Yellow
  { r: 0.48, g: 0.05, b: 0.85 }, // Purple
];
