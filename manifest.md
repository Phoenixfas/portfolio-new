# Project Specification: The "Sentient" Neural Core Portfolio

## 1. Vision & Core Concept

A high-end, single-screen developer portfolio centered around a "living" 3D entity: the **Neural Core**. This entity acts as a digital brain that reacts to the user's physical presence (webcam/hand tracking) or cursor. The navigation is purely gestural, centered on a "containment and release" mechanic.

## 2. The Hero: The Icosahedron Core

- **Visuals:** A semi-transparent, crystalline icosahedron (20-sided) floating in a dark, minimalist void.
- **Internal Life:** The core is filled with hundreds of tiny, glowing "data particles" and a central light source.
- **Idle State:** A slow, breathing-like pulse. The icosahedron faces should have a subtle "refractive" or "glassy" shader.
- **Movement:** The core tilts and leans toward the user's hand (via webcam) or mouse cursor, creating a "magnetic" tracking effect.

## 3. The "Explosion" Interaction (Core Mechanic)

The transition from "Visual Mode" to "Content Mode" is triggered by a physical gesture:

- **The Trigger:** A **Pinch** or **Grab** gesture detected via webcam (or a Long-Click/Hold for mouse users).
- **The Disintegration:** Upon detection, the icosahedron faces do not just disappear; they **disintegrate/explode outward** in 3D space. The triangular faces of the icosahedron should fly away from the center with physics-based easing.
- **The Reveal:** As the outer shell "shatters," the internal data particles expand and organize themselves into structured clusters. The central light source brightens, casting a glow on the newly revealed content.

## 4. The Content Delivery (2D UI Integration)

Once the core is "exploded," the portfolio info is displayed using "Information Shards":

- **Spatial Anchoring:** 2D HTML panels (About, Skills, Projects) emerge from the center. These panels are "pinned" to the 3D shards that flew out during the explosion.
- **UI Shards:** \* **The Origin (About):** A sleek, glass-morphic panel floating above the core.
  - **The Synapses (Skills):** Small, interactive labels orbiting the core like a rings-of-Saturn arrangement.
  - **The Creations (Projects):** Large, high-contrast shards that expand further when hovered over.
- **Re-Containment:** A "Release" gesture (opening the hand) or clicking a "Close" button causes the icosahedron faces to fly back together, pulling the 2D UI back into the core and returning to the Idle State.

## 5. Aesthetics & Atmosphere

- **Palette:** Obsidian/Midnight background. Accents of Electric Cyan, Soft Violet, or "Fire" orange for the core's energy.
- **Motion:** High-end easing (Cubic Bezier). The explosion must feel energetic and fast, while the re-assembly should feel smooth and magnetic.
- **Depth:** Use a subtle "God Ray" or "Bloom" post-processing effect so the light from the core feels like it’s bleeding into the 2D UI elements.

## 6. Technical Constraints for the AI Agent

- **Performance:** Use **Instanced Meshes** for particles and **BufferGeometry** for the icosahedron to ensure it runs at 60fps on mid-range laptops.
- **File Size:** No heavy 3D assets. Generate the icosahedron and particles procedurally.
- **Tracking:** Utilize **MediaPipe Hands** for webcam tracking. Implement a "Mouse Fallback" logic that mimics the pinch/grab via a "Click and Drag" interaction.
- **Hybrid Rendering:** Use a CSS3DRenderer or project 3D coordinates to 2D screen space to ensure the HTML UI is perfectly aligned with the 3D shards.
