# ExtrudedSvg

React Three Fiber component that loads and extrudes SVG paths.

```tsx
import { ExtrudedSvg } from '@electron-three-boiler/extruded-svg'

<ExtrudedSvg svgPath="/artwork.svg" idInSvg="artwork" />
```

`customProcess` configures each path's extrusion; `customProcessMaterial` supplies its material. `symmetric` adds a mirrored mesh. By default the meshes use the original component's rotation. Set `rotation` to `[0, 0, 0]` to retain the SVG plane. Other React Three Fiber group props, such as `position` and `scale`, apply to the whole model.

Use `selectGroup` to select an SVG element dynamically, `size` to center and fit it to a maximum width or height, and `selectVisible` to choose which paths to render without changing the model's bounds. Geometries are shared for the same loaded SVG, selected group, processing function and size, so use a stable `customProcess` function.

Set `includeUnfilled` to extrude the enclosed interior of paths marked `fill="none"`. Alternatively, `includeStrokes` renders SVG strokes as flat surfaces above the extruded paths; provide `customStrokeMaterial` for their material and `doubleSidedStrokes` to show them on both faces.

Run `npm run storybook` from the repository root to explore the component's gift and unfilled-star examples.
