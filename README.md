<h1 align="center">Kai Voss</h1>

<p align="center">Scatter a portrait made of light, open a laptop with a scroll and step through its screen into three working demos.</p>

<p align="center"><a href="https://djordje3002.github.io/KaiVoss/"><strong>Enter the portfolio ↗</strong></a> &nbsp; · &nbsp; Three.js · Shaders · Interactive storytelling</p>

[![Kai Voss interactive portrait](https://github.com/user-attachments/assets/80981108-e5eb-410c-9992-8bff3e4a9812)](https://djordje3002.github.io/KaiVoss/)

[Explore the work](https://djordje3002.github.io/KaiVoss/#work) · [Fly through the server aisle](https://djordje3002.github.io/KaiVoss/#about)

## From portrait to project

This is a portfolio for a fictional systems engineer in Belgrade. Follow the lid as it opens and the display fills the frame. Choose **Relay**, inject a latency spike and watch the traces react. Continue past the server racks to the rain-lit street.

## The sequence

1. **Portrait.** Move across the portrait to scatter individual points and bend the grid. Select _Scan portrait_ to switch to a cyan scan.
2. **Laptop.** Scroll down to open the display, or reverse direction to close it. The lid, keyboard, trackpad, camera, bezel and shadow are generated in the browser.
3. **Selected work.** The display becomes a curved gallery. Select a cover to enter a three-panel exhibition with an interactive simulation.
4. **About.** The camera rolls down an aisle of server racks. Open the profile to read Kai’s backstory and career timeline.
5. **Contact.** Move the pointer to draw a trail of light over a neon alley. Copy the fictional address or return to the opening.

![Relay latency simulation inside the exhibition](https://github.com/user-attachments/assets/b43a5554-0ba8-4f7b-86c2-2193c062f457)

## Try the projects

| Project | What it visualises              | Interaction                                                 |
| ------- | ------------------------------- | ----------------------------------------------------------- |
| Relay   | Three response-time traces      | Inject a simulated latency spike and restore normal traffic |
| Phase   | A radio signal                  | Switch between 440 Hz and 880 Hz on the illustrated scope   |
| Kepler  | Satellite ground station passes | Accelerate orbital playback and reset it                    |

![Blue contour artwork for Relay](relay.jpg)

All data is generated for the demo. The controls do not access your network, microphone or location. Kai’s employers, projects and email address are fictional. The address uses the reserved .example domain and cannot receive mail.

## Controls and accessibility

- Use the wheel, trackpad, touch or Page Down to move through the sequence. The menu links jump directly to each chapter.
- In the gallery, use the arrow buttons, left and right keys or a horizontal swipe on the artwork. Open the active project with the _View project_ button.
- Escape closes the project, biography and navigation dialogs.
- Select _Reduce motion_ in the menu to skip the camera roll and pointer effects. The initial setting follows your operating system.
- Without WebGL 2, the site uses a photo, simplified CSS laptop and the same project controls. JavaScript is required.

## Run locally

The project is a static site. No build step, package install or API key is required.

```sh
git clone https://github.com/Djordje3002/KaiVoss.git
cd KaiVoss
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [localhost on port 8080](http://127.0.0.1:8080). Use HTTP so the browser can read the portrait pixels into the canvas. To deploy a fork on GitHub Pages, select the root of the main branch in Settings → Pages and update this README and the footer link.

## Rendering notes

| File                       | Purpose                                                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| [index.html](index.html)   | Accessible navigation, chapters and native dialogs                         |
| [style.css](style.css)     | Typography, responsive layout, exhibition room and motion settings         |
| [main.js](main.js)         | Scroll interpolation, pointer ribbon, gallery controls and fallback        |
| [graphics.js](graphics.js) | WebGL scenes, shaders, hinged laptop, procedural covers and 2D simulations |

A single Three.js renderer switches from an orthographic camera for the portrait and laptop to a perspective camera in the server aisle. The portrait samples a generated photograph into a relief of coloured points. A vertex shader displaces those points using pointer distance and scroll progress. The depth is an artistic approximation.

The laptop hinges around its rear edge. At the handoff, its screen and the first gallery mesh share a texture and projected size. Each gallery panel bends as it leaves the centre. Instanced geometry batches the repeating rack hardware and light strips, and the renderer limits pixel density on high-resolution screens.

![The closing scene in a rain-lit alley](alley.jpg)

## Credits

Built for [Djordje3002](https://github.com/Djordje3002). The portrait, blue contour art and night street are original AI-generated images. The motion was inspired by a portfolio recording supplied as a reference. No footage or audio from the recording is bundled.

- [Three.js r188](https://threejs.org/) · [MIT licence](THREE-LICENSE.txt)
- [Manrope](https://github.com/googlefonts/manrope) · [SIL Open Font License](Manrope-LICENSE.txt)

[Enter the portfolio ↗](https://djordje3002.github.io/KaiVoss/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
