# SwarmBudyn
*A fast, local-first 2D roguelite built with Expo + React Native + Skia.*

**Brand home:** `budynio.com/swarmbudyn`  
**Repo slug suggestion:** `budynio/swarmbudyn`

> SwarmBudyn focuses on elegant 2D action with hundreds of entities on screen, quick runs, and on-device saves. No servers, no logins, no trackers.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on device/emulator
# Press 'a' for Android
# Press 'i' for iOS
# Scan QR with Expo Go app
```

---

## ✅ Implementation Status

### Phase 1: Core Foundation (MVP) ✅
- [x] Project setup with Expo + TypeScript
- [x] ECS architecture with bitecs
- [x] Game loop (60 FPS target)
- [x] Skia rendering pipeline

### Phase 2: Gameplay Basics ✅
- [x] Player movement (drag controls)
- [x] Basic weapon system (auto-fire)
- [x] Enemy spawning & AI
- [x] Collision detection (spatial hash + circle hitboxes)

### Phase 3: Progression & Polish ✅
- [x] XP system & level-ups
- [x] Upgrade selection screen
- [x] Particle effects
- [x] Audio system (ready for assets)

### Phase 4: Meta & Persistence ✅
- [x] MMKV save system
- [x] Meta-progression (unlocks)
- [x] Daily seed mode
- [x] Run summary exports (JSON)

**Status:** MVP Complete and ready for testing!

---

## ✨ Features (MVP)

- Smooth twin-stick or drag movement with on-device virtual controls  
- Auto-firing weapons with cooldowns and upgrade paths  
- Scaling enemy waves, elites, pickups, and temporary power-ups  
- Deterministic runs (seeded RNG) and "daily seed" mode  
- Spatial hashing + circle hitboxes for efficient collisions  
- Particles, screen shake, and 60 FPS target using Skia  
- Local meta-progression (unlocks) via fast key-value storage  
- Exportable **Run Summary** (JSON/PNG) for sharing  
- 100% offline, privacy-first

---

## 🧱 Tech Stack (all free / open source)

- **Renderer:** [`@shopify/react-native-skia`](https://github.com/Shopify/react-native-skia)
- **ECS (Entity Component System):** [`bitecs`](https://github.com/NateTheGreatt/bitecs)
- **Runtime:** Expo (TypeScript template)
- **Audio:** `expo-av`
- **Input/UI:** `react-native-gesture-handler`, `expo-router`
- **Persistence:** `react-native-mmkv` (+ `expo-file-system` for exports)
- **Utilities:** `seedrandom`, `simplex-noise`
- **Optional polish:** `expo-haptics`

> All dependencies are MIT/BSD/Apache-style licenses.

---

## 📁 Project Structure
```
swarmbudyn.ui/
├─ app/
│  ├─ _layout.tsx          # expo-router layout (no headers)
│  ├─ index.tsx            # main menu
│  └─ game.tsx             # game screen (Skia canvas + loop)
├─ game/
│  ├─ ecs/
│  │  ├─ components.ts     # Position, Velocity, Health, Hitbox, Sprite, etc.
│  │  ├─ world.ts          # world creation + entity factories
│  │  └─ systems/
│  │     ├─ movement.ts
│  │     ├─ spawns.ts
│  │     ├─ weapons.ts
│  │     ├─ collisions.ts  # circle vs circle + spatial hash
│  │     ├─ xp.ts          # pickups, level-ups
│  │     ├─ render.ts      # Skia drawing (reused Paint/Images)
│  │     └─ cleanup.ts     # remove dead/off-screen entities
│  ├─ loop/
│  │  └─ useGameLoop.ts    # rAF-based hook
│  ├─ math/
│  │  └─ spatialHash.ts    # grid buckets for collisions
│  ├─ saves/
│  │  ├─ storage.ts        # MMKV wrapper
│  │  └─ export.ts         # run summary exports
│  ├─ controls/
│  │  └─ VirtualJoystick.tsx
│  ├─ ui/
│  │  ├─ HUD.tsx           # health, XP, time
│  │  └─ UpgradeModal.tsx  # level-up choices
│  ├─ audio/
│  │  └─ soundManager.ts
│  ├─ types/
│  │  └─ index.ts          # shared types
│  └─ constants/
│     └─ config.ts         # game balance values
├─ assets/
│  ├─ adaptive-icon.png
│  ├─ icon.png
│  └─ splash-icon.png
├─ package.json
└─ README.md
```

---

## 🏗️ Architecture

**ECS-first.** Game state lives in components (typed arrays); systems are pure functions that read/write those arrays; rendering reads state and draws via Skia. React handles menus/HUD only.

### Core Components (bitECS)

| Component | Fields | Purpose |
|-----------|--------|---------|
| `Position` | `x, y` | World coordinates |
| `Velocity` | `vx, vy` | Movement vector |
| `Hitbox` | `radius` | Collision circle |
| `Health` | `current, max` | HP tracking |
| `Sprite` | `colorR, colorG, colorB, radius` | Visual representation |
| `WeaponCooldown` | `current, max` | Fire rate limiter |
| `Experience` | `value` | XP drop amount |
| `Lifetime` | `current, max` | Auto-destroy timer |
| `Damage` | `value` | Projectile damage |
| `Tag` | `isPlayer, isEnemy, isProjectile, isPickup` | Entity type flags |

### Core Systems (execution order)

1. **Movement** - integrates velocity → position (dt), clamps speed
2. **Spawns** - schedules enemy waves; inserts entities based on time/difficulty
3. **Weapons** - cooldown timers, emits projectiles from player
4. **Collisions** - circle vs circle within spatial buckets
   - Player vs Enemies (damage player)
   - Projectiles vs Enemies (damage/kill)
   - Player vs Pickups (collect XP)
5. **XP/Pickups** - magnet radius, level-up queue
6. **Cleanup** - removes entities by Lifetime or off-screen bounds
7. **Render** - clears canvas, draws sprites/particles, updates HUD hooks

---

## 🎮 How to Play

### Controls
- **Drag anywhere** on screen to move your character
- **Release** to stop moving
- Weapons **auto-fire** at nearby enemies

### Objective
- Survive as long as possible
- Kill enemies to gain XP and level up
- Choose powerful upgrades on level-up
- Aim for the highest score!

### Game Modes
- **New Run** - Random seed, fresh start
- **Daily Challenge** - Same seed for all players each day

### Tips
- Keep moving to avoid getting surrounded
- Collect cyan XP pickups automatically
- Purple enemies are elites (tougher, better rewards)
- Choose upgrades that match your playstyle

---

## 🎯 Game Balance (Current Settings)

| Setting | Value |
|---------|-------|
| Player Speed | 200 |
| Player Health | 100 |
| Enemy Speed | 80 |
| Enemy Health | 30 |
| Elite Multiplier | 3x |
| Weapon Cooldown | 0.3s |
| Projectile Speed | 400 |
| Projectile Damage | 10 |
| XP per Enemy | 10 |
| XP Magnet Radius | 80 |
| Spawn Interval | 2s |
| Difficulty Ramp | 5% per minute |

**Adjust these values in `game/constants/config.ts`**

---

## 🛠️ Development Guide

### Adding New Features

#### New Weapon Type
1. Add component in `game/ecs/components.ts`
2. Create factory in `game/ecs/world.ts`
3. Update weapon system in `game/ecs/systems/weapons.ts`
4. Add upgrade option in `app/game.tsx`

#### New Enemy Type
1. Add variant to `createEnemy()` factory
2. Update AI behavior in `game/ecs/systems/ai.ts`
3. Adjust spawn logic in `game/ecs/systems/spawns.ts`
4. Add visual representation (color, size)

#### New Power-Up
1. Define component in `components.ts`
2. Create factory in `world.ts`
3. Add collision handler in `collisions.ts`
4. Create visual effect in render data

### System Execution Order

Systems run in this order each frame:
1. AI System - enemies target player
2. Movement System - integrate velocity → position
3. Spawn System - generate enemy waves
4. Weapon System - auto-fire projectiles
5. XP System - magnet pickups to player
6. Collision System - handle all collisions
7. Cleanup System - remove dead/off-screen entities

### Performance Notes

- **Spatial hashing** - O(n) collision detection instead of O(n²)
- **Circular hitboxes** - fast distance checks
- **Reusable Paint objects** - avoid per-frame allocations
- **Delta time clamping** - prevents physics explosions
- **Typed arrays** - cache-efficient data structures
- **Simple sprites** - colored circles for MVP performance

---

## 🐛 Troubleshooting

### App won't start?
```bash
npm run reset
```

### Need to reinstall?
```bash
rm -rf node_modules
npm install
```

### Metro bundler issues?
```bash
npx expo start --clear
```

### Linter errors?
Check files with:
```bash
npx tsc --noEmit
```

---

## 💾 Saves & Exports

**Meta-progression:** `react-native-mmkv` (key/value storage)

**Run exports:**
- `run-summary.json` (seed, duration, stats, build)
- `run-summary.png` (Skia share card - planned)

**Storage path:** `FileSystem.documentDirectory + "runs/"`

---

## 📊 Implemented Systems

### Core Systems (8 total)
- ✅ AI System - enemy pathfinding
- ✅ Movement System - physics integration
- ✅ Spawn System - wave-based generation
- ✅ Weapon System - auto-targeting & firing
- ✅ XP System - magnet effect
- ✅ Collision System - spatial hash optimization
- ✅ Cleanup System - entity removal
- ✅ Render System - Skia drawing prep

### Components (13 total)
- Position, Velocity, Speed
- Hitbox, Health, Damage
- Sprite, WeaponCooldown
- Experience, Lifetime, Magnetic
- Tag, EnemyAI, Particle

### Entity Factories (6 total)
- Player, Enemy, Elite Enemy
- Projectile, XP Pickup, Particle

---

## 🎨 Next Steps (Post-MVP)

### Content Expansion
- [ ] More weapon types (spread, laser, melee)
- [ ] More enemy types (fast, tank, ranged)
- [ ] Boss enemies every 5 minutes
- [ ] More upgrades (damage, range, crit)
- [ ] Temporary power-ups (shield, speed burst)

### Visual Polish
- [ ] Sprite graphics (replace circles)
- [ ] Better particle effects
- [ ] Screen shake on hits
- [ ] Trail effects
- [ ] Background parallax layers

### Audio
- [ ] Create/source SFX
- [ ] Background music
- [ ] Dynamic music system
- [ ] Volume controls

### Meta Progression
- [ ] Unlock system
- [ ] Achievement system
- [ ] Statistics screen
- [ ] Leaderboard (local/global)

### Polish & Export
- [ ] Run summary PNG generation
- [ ] Share functionality
- [ ] Tutorial/onboarding
- [ ] Settings screen
- [ ] Accessibility options

---

## 📝 License

See LICENSE file for details.

---

**Built with ❤️ for budynio.com/swarmbudyn**