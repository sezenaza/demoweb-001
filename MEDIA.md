# R.G Roofing — media

These are the photographs supplied for the site. The hero and project gallery
read directly from this folder, so replacing a file with a higher-resolution
original updates the site without touching any code.

| File | Where it shows |
| --- | --- |
| `hero.webp` | Homepage hero background (house with new black roof, branded truck) |
| `projects/completed-roof.webp` | Gallery — completed roof replacement |
| `projects/roof-replacement-progress.webp` | Gallery — replacement in progress |
| `projects/new-build-roof.webp` | Gallery — new build roofing |
| `projects/crew-underlayment.webp` | Gallery — crew laying underlayment |
| `projects/metal-roof-installation.webp` | Gallery — metal roof installation |
| `projects/finished-shingle-roof.webp` | Gallery — finished shingle roof |

## Replacing or adding images

- Keep the same file name to swap a photograph, or add a new `.tile` block in
  `index.html` pointing at a new file. The lightbox and filters pick it up
  automatically.
- Export at roughly 1600–2400px on the long edge. WebP or JPG both work; the
  hero is lazy-independent and the gallery images are lazy loaded.
- The gallery is cropped to fit its tiles (`object-fit: cover`), so keep the
  roof in the centre of the frame.

## Video

Videos from the Facebook page are linked rather than embedded, because Facebook
blocks automated access to page media. To play a video inside the site instead,
add it as `public/media/video/project-video-01.mp4` (H.264) and replace the
Facebook link in the "See the work in motion" panel with a player.

Only use footage and photographs that R.G Roofing owns or has permission to use.
