# VANTA — Asset Manifest

All visual assets below are original raster photography generated for `vanta.shopping` under `/workspace/images/`.

## A. Runway Model Assets (3:4)
| File | Subject | Framing & Background |
| :--- | :--- | :--- |
| `images/runway_model_01.jpg` | Adult male model in oversized washed charcoal tee, cream hoodie, wide-leg black trousers | Full-body studio framing, `#EFECE5` neutral studio backdrop |
| `images/runway_model_02.jpg` | Adult female model in boxy olive-charcoal overshirt and stone cargo trousers | Full-body studio framing, `#EFECE5` neutral studio backdrop |
| `images/runway_model_03.jpg` | Adult male model in matte-black technical zip jacket and slate pleated trousers | Full-body studio framing, `#EFECE5` neutral studio backdrop |

## B. Product & Clothing Rail Assets (3:4)
| File | Garment | Price (BDT) |
| :--- | :--- | :--- |
| `images/garment_tee_01.jpg` | VANTA Oversized Graphic Tee (on matte-black hanger) | ৳1,490 |
| `images/garment_hoodie_02.jpg` | VANTA Relaxed Hoodie (on matte-black hanger) | ৳3,250 |
| `images/garment_trouser_03.jpg` | VANTA Wide-Leg Trouser (on matte-black clip hanger) | ৳2,890 |
| `images/garment_overshirt_04.jpg` | VANTA Boxy Twill Overshirt (on matte-black hanger) | ৳3,490 |
| `images/garment_jacket_05.jpg` | VANTA Technical Zip Jacket (on matte-black hanger) | ৳4,890 |
| `images/garment_cargo_06.jpg` | VANTA Stone Cargo Trouser (on matte-black clip hanger) | ৳2,950 |

## C. Editorial & Textile Macro Assets
| File | Subject | Aspect |
| :--- | :--- | :--- |
| `images/editorial_campaign.jpg` | Two models against brutalist raw concrete urban architecture in daylight | 3:4 |
| `images/fabric_front.jpg` | Extreme macro of heavyweight diagonal cotton twill exterior face | 1:1 |
| `images/fabric_reverse.jpg` | Extreme macro of reverse brushed loopback French terry weave | 1:1 |

## D. Production Handoff Notes
- **Transparent Cutouts:** Current generated runway/garment assets use a uniform `#EFECE5` studio backdrop matching `surface-container-low` (`#EFECE5`). For Next.js production, export PNG/WebP alpha cutouts if overlapping arbitrary backgrounds.
- **Animated Runway Loop:** Prototype transitions are implemented via CSS/HTML states; production Next.js should use Framer Motion or WebM/AV1 loops for continuous runway walk cycles.
