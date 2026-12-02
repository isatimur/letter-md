# Letterhead themes

Each theme has its own type and its own letterhead layout. Any theme works with any standard. List them with `node "ENGINE" themes`.

| Theme | Look | Good for |
| --- | --- | --- |
| `chambers` | Centred spaced serif capitals (Cormorant Garamond), a lozenge rule, justified Libre Caslon text. Navy. | Law firms, accountants, formal notices, tenancy letters. |
| `atelier` | Wide Archivo capitals, a numbered contact grid in IBM Plex Mono, a millimetre scale bar. Black on white. | Architects, designers, engineers, cover letters. |
| `commons` | A round emblem with initials, a soft Fraunces name, very readable Nunito Sans text, a green band at the foot. | Charities, schools, clubs, thank-you and donor letters. |
| `launch` | A tight Geist wordmark with a lime tile, Geist Mono metadata, lots of white space. | Startups, job offers, product and partner letters. |
| `studio` | Bodoni italic initials in a double ring, spaced Jost capitals in bronze, Newsreader text. | Makers, shops, galleries, personal letters and complaints. |

## Pick a theme

- The user named one: use it.
- The user describes their business: take the row above that fits.
- Not sure: run `preview` with three themes and let the user choose.

The letterhead uses `sender.name`, `tagline`, `monogram`, `address`, `phone`, `email`, `web` and `details`. Leave out what the user did not give; every theme still looks complete with only a name.
