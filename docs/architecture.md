# BLACKBOX Ecosystem Architecture Notes

## Philosophy
Students learn by doing, experimenting, making mistakes, and solving problems across five connected modes of inquiry:

1. **Investigate (Problem-solving)** — Diagnose failures in realistic scenarios (circuits, networks, systems).
2. **Explore (Observation)** — Inspect interactive 3D/visual breakdowns of real-world objects.
3. **Lab (Experimentation)** — Run structured virtual experiments and collect measurements.
4. **Construct (Creation)** — Build functional systems from components and test whether they work.
5. **What If? (Hypothesis testing)** — Perturb real-world parameters (gravity, load, bandwidth, resistance) and observe system-wide consequences.

## Cross-Module Connection (Key Differentiator)
Rather than five isolated apps, entities and simulation states can flow between modules:

```text
Explore (inspect motor) ──▶ Lab (test circuit variables) ──▶ Construct (assemble motor) ──▶ Investigate (debug fault)
                                                                      │
                                                                      ▼
                                                              What If? (stress-test limits)
```

Suggested team separation once you scaffold your tech stack:
- `core/` or `shared/` — Shared simulation state, domain models (e.g., motor/circuit/bridge presets), UI shell
- `modules/investigate/`
- `modules/explore/`
- `modules/lab/`
- `modules/construct/`
- `modules/what-if/`
