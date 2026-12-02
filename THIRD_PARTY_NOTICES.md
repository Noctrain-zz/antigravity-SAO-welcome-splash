# Third-Party Notices

This repository incorporates or adapts concepts and open-source assets from the following third-party projects. We gratefully acknowledge their authors and respective licenses.

---

## 1. `akzhy/Vara` (`PacificoSLO` Single-Stroke Font Data)

- **Repository**: <https://github.com/akzhy/Vara>
- **License**: MIT License (library) & SIL Open Font License 1.1 (`Pacifico` glyph outlines)
- **Usage**: Single-line cubic Bézier glyph trajectories (94 printable ASCII characters) inside `launcher/cursivePath.js`, enhanced with optical kerning, terminal exit-flourish refinement, and C¹ tangent ligature bridges.

```text
MIT License (akzhy/Vara)

Copyright (c) 2018 Akshay

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 2. `steveruizok/perfect-freehand` (Calligraphy Ribbon Algorithm Inspiration)

- **Repository**: <https://github.com/steveruizok/perfect-freehand>
- **License**: MIT License
- **Usage**: Algorithmic inspiration for symmetric variable-width pressure ribbons, quadratic midpoint smoothing, and anti-self-intersection inner-corner clamping implemented cleanly in `launcher/splashAnimation.js`.

---

## 3. Microsoft Edge WebView2 SDK (`Microsoft.Web.WebView2`)

- **Package**: `Microsoft.Web.WebView2` (`1.0.2903.40`)
- **Copyright**: `Copyright (c) Microsoft Corporation`
- **Usage**: Referenced by `overlay-src/AntigravitySplashOverlay.csproj` and redistributed in `overlay/` solely to host the transparent DWM hardware-accelerated Canvas stage on Windows.
