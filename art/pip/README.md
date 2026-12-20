# Pip’s gallop

The game uses a [1920 × 1280 WebP sheet](../../img/pip-run.webp) of sixteen transparent 480 × 320 poses. The frames advance left to right and top to bottom. At a stride duration of 640 ms, each frame is visible for 40 ms.

Set `--stride` on `.home, .board` in [style.css](../../style.css) to adjust the base speed. [pip.css](../../pip.css) selects the frames. [motion.css](../../motion.css) keeps the ground and shadow in time with the paws. With reduced motion enabled the game shows the separate [still pose](../../img/pip.webp).

## Rebuild

From `art/pip/`, use Node and Sharp 0.35.6. Sharp is an offline asset tool only. With Sharp installed, run `node gallop.cjs parts.png pip-run.webp` and copy the result to the game's `img/` directory.

[`parts.png`](parts.png) holds Pip’s head, torso and tail. The generator places the artwork in a 600 × 400 coordinate system. Edit the `front` and `rear` arrays to change joint positions. The opposite legs follow two frames later, with independent extension poses in `openFore` and `openHind`. The legs, pointed fur, paws, and both flowing scarf tails are drawn for each pose. The spine pitch drives the head and hip pivots. The tail follows with a delayed swing.

Frame 0 is full extension. The forepaws touch down at frames 3 and 5. The hind legs gather and contact the ground at frames 8 and 10, then push off through frame 13. Keep contacts between 316 and 318 pixels at export size. The running surface should travel roughly 1.23 sprite widths per full stride.

## Generated art

OpenAI ImageGen created the transparent parts sheet using the original running Pip illustration as reference. The prompt follows.

Create a clean 2D game art ASSET SHEET for my animation puppet. Use the supplied reference illustration of Pip the fox kit. Exactly reproduce his design, lighting, happy face, fur tufts, proportions, palette and whimsical polished cel-shaded style, bright warm gold rim light, dark plum thin crisp variable ink lines. Separate the design into 3 reusable individual art pieces on a single SQUARE canvas, each complete with roomy fully transparent gaps between them. NO assembled character or other details. Top left quadrant: just the full illustrated FOX HEAD viewed from same three quarter profile facing right as the reference, happy open smile, small fangs, dark indigo glossy eyes, cream cheek tufts, ear tips intact, tuft between ears. INCLUDE the turquoise scarf collar with the gold four-point star pin and small knot, omit loose flowing ends of scarf. No body. Top RIGHT quadrant: only a flowing fluffy bushy red fox tail with a big white cream tip. Swirls from the narrow lower RIGHT ROOT to the wide upper LEFT tip, EXACT same angle, proportion and shape as reference tail. No body, no scarf crossing the tail. Bottom full row: just the oval torso of the running puppet, horizontally elongated orange furry body with rounded haunch at left, taper to narrow middle, small upward short neck stub on right, fluffy ivory chest and thin ivory underbelly, rich fur shading and a few sharp tufts of hair along the edges. No legs, no head, no tail, no scarf here, just the torso of a cute cartoon animal puppet. Bright golden warm rim light on top of body. These are individual isolated seamless 2D puppet components. THREE separate pieces, no overlap. Fully transparent background, no text, no labels, no grids, no outlining stickers, no shadows on ground, no scenery. Do not include a complete fox.
