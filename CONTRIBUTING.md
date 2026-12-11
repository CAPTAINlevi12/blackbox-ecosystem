# Contributing to BLACKBOX Ecosystem

Welcome to the hackathon team! Follow this lightweight workflow so everyone can build in parallel without overwriting each other's work on `main`.

## Branching Strategy

Never push work directly to `main` once feature development starts. Create a branch for your module or task:

- `feat/investigate-<topic>` — Module 01: Investigate
- `feat/explore-<topic>` — Module 02: Explore
- `feat/lab-<topic>` — Module 03: Lab
- `feat/construct-<topic>` — Module 04: Construct
- `feat/what-if-<topic>` — Module 05: What If?
- `feat/core-<topic>` — Shared state, routing, UI shell, or cross-module integration
- `fix/<topic>` — Bug fixes

### Daily Sync Commands
```bash
# Always pull the latest main before starting a new branch
git checkout main
git pull origin main

# Create your feature branch
git checkout -b feat/lab-circuit-sim

# Commit small, clear changes
git add .
git commit -m "feat(lab): add interactive resistor slider"

# Push your branch and open a Pull Request on GitHub
git push -u origin feat/lab-circuit-sim
```

## Avoiding Merge Conflicts
1. **Keep module code isolated** in its own directory once the app framework is initialized.
2. **Coordinate shared files** (`package.json`, global styles, shared types/state) in team chat before editing.
3. **Pull `main` frequently** and merge/rebase into your branch before opening a PR.
4. **Never commit secrets** (`.env`, API keys, tokens) — `.gitignore` excludes `.env*` files automatically.
