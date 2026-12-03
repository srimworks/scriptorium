---
inclusion: fileMatch
fileMatchPattern: "src/**/*.tsx"
---
# Gothic UI & 8-Viewport Responsive Rendering Standards

- **Obsidian Reliquary Palette**: Abyss `#07080C`, Crypt `#0E1118`, Reliquary `#151A24`, Altar `#1E2533`, Sanctified Brass `#D4AF37`, Spectral Emerald `#2AF598`, Arcane Violet `#9D4EDD`, Hellfire Amber `#FF9E00`, Blood Crimson `#FF3366`.
- **Zero-Overlap 3-Row Grid Shell**: Always render the active arena inside `grid h-[100dvh] w-screen grid-rows-[auto_1fr_auto]` (`TacticalTopBar` -> `CryptRaidArena` -> `TacticalBottomDock`) so HUD chrome never collides with the playable canvas across `2560x1440`, `1920x1080`, `1440x820`, `1280x680`, `980x900`, `1024x768`, `768x1024`, and `390x844`.
- **No Browser Native Popups**: Never call `alert()`, `confirm()`, or `prompt()`.
- **High-DPI 2.5D Arena (`CryptRaidArena.tsx`)**: Scale canvas cleanly via `devicePixelRatio` with transparent WebP sprites (`corner_alphas=[0,0,0,0]`) and expanded touch hit-radius on `pointerType === 'touch'`.
