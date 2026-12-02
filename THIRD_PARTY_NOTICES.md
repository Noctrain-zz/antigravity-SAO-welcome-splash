# Third-Party Notices / 第三方开源组件声明

This repository incorporates or draws algorithmic inspiration from the following open-source projects and SDKs. We gratefully acknowledge their authors and licenses.

本开源项目在实现过程中引用了以下第三方开源组件或算法设计思路，特此向原作者及对应开源许可致谢。

---

## 1. `akzhy/Vara` (`PacificoSLO` Single-Stroke Font Data / 单线手写字体轨迹)

- **Repository / 仓库地址**: <https://github.com/akzhy/Vara>
- **License / 开源协议**: MIT License (library) & SIL Open Font License 1.1 (`Pacifico` glyph outlines)
- **Usage (EN)**: Single-line cubic Bézier glyph trajectories (94 printable ASCII characters) inside `launcher/cursivePath.js`, enhanced with optical kerning, terminal exit-flourish refinement, and smooth ligature bridges.
- **使用说明 (ZH)**: 在 `launcher/cursivePath.js` 中参考并使用了其 94 个 ASCII 字符的三次贝塞尔单线轨迹数据，并在此基础上补充了光学字距调整、收笔拖尾优化与连笔游丝桥接。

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

## 2. `steveruizok/perfect-freehand` (Ribbon Smoothing Inspiration / 变宽笔锋算法启发)

- **Repository / 仓库地址**: <https://github.com/steveruizok/perfect-freehand>
- **License / 开源协议**: MIT License
- **Usage (EN)**: Algorithmic inspiration for symmetric variable-width pressure ribbons, quadratic midpoint smoothing, and self-intersection prevention implemented cleanly in `launcher/splashAnimation.js`.
- **使用说明 (ZH)**: 在 `launcher/splashAnimation.js` 中借鉴了其对称变宽压感丝带、二次中点平滑以及防拐角自交钳位的核心几何算法思想进行洁净室实现。

---

## 3. Microsoft Edge WebView2 SDK (`Microsoft.Web.WebView2`)

- **Package / 组件包**: `Microsoft.Web.WebView2` (`1.0.2903.40`)
- **Copyright / 版权所有**: `Copyright (c) Microsoft Corporation`
- **Usage (EN)**: Referenced by `overlay-src/AntigravitySplashOverlay.csproj` and redistributed inside `overlay/` solely to host the hardware-accelerated transparent overlay canvas on Windows.
- **使用说明 (ZH)**: 由 `overlay-src/AntigravitySplashOverlay.csproj` 引用并在 `overlay/` 中随附运行库，仅用于在 Windows 端承载硬件加速的逐像素透明开屏画布。
