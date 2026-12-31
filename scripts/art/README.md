# Artwork

The Explore pictures (apart from the Moon, which is a NASA photograph) and the four Home card pictures are rendered here.

Deep sky scenes are drawn with numpy and scipy:

```
python3 deepfield.py 1080 1350 5 edge observable-edge.jpg
python3 deepfield.py 1440 810 9 card time-machine.jpg
python3 orion.py
python3 galcentre.py
python3 andromeda.py
python3 proxima.py
python3 landscape.py tonight
python3 landscape.py observatory
```

Mars, Saturn, Earth and Voyager 1 are three.js scenes rendered in headless Chromium. Copy `three.module.js` and `three.core.js` from `node_modules/three/build` and the planet maps (`mars.webp`, `saturn.webp`, `earth.webp`, `earth-clouds.webp`) from the Stellara site's `public/textures` into this folder, then:

```
node shoot.cjs '[["planets.html","mars",2160,2700,"mars.png"],["planets.html","saturn",2160,2700,"saturn.png"],["planets.html","earth",2880,1620,"earth-card.png"],["voyager.html","v",2160,2700,"voyager.png"]]'
```

The PNGs are rendered at twice the final size and scaled down to 1080 by 1350 (Explore) or 1440 by 810 (Home cards). The planet maps are by Solar System Scope, CC BY 4.0, credited on the You tab.

Shift's four pictures, the Solar System, the Milky Way, the Local Group and everything we can see, come from `python3 shift.py <planet maps folder>` using the same planet maps. The Milky Way is NASA/JPL-Caltech/R. Hurt's picture, turned so the Sun is at the lower left. If anything moves in them, change `CHILD_OFFSETS` in `constants/shiftZoom.ts` to match.

The black hole journey is a film. In an empty folder, with this folder on `PYTHONPATH`, run `black_hole_sky.py` and then `black_hole.py 0 1200` (about twenty minutes), then shorten the dark in the middle and make it smaller:

```
ffmpeg -i part0.mp4 -vf "select='not(between(n,430,477))',setpts=N/30/TB" -an -r 30 -c:v libx264 -preset veryfast -crf 25 -g 60 -pix_fmt yuv420p -movflags +faststart ../../assets/video/black-hole.mp4
```

Its music is `scripts/audio/black_hole.py`, timed to the film. The words over it, and when they come, are in `constants/blackHole.ts`.
