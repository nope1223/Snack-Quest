# Snack Quest — Image Sources

All 9 photos in `public/images/` are **real photographs downloaded from Wikimedia
Commons** (fallback method). They are **not AI-generated**.

**Why fallback:** the inference.sh `belt` CLI was unavailable in the sandbox
(`which belt infsh` → no results; `belt --help` → `command not found`), so no
login/generation was possible. Per task instructions, appetizing Commons photos
were downloaded instead (thumb width ≈1200–1280px via the Commons API /
`thumb.wikimedia.org`, `User-Agent: SnackQuest/0.1 (educational)`).
License/artist below are from each file's Commons `extmetadata`
(`LicenseShortName` / `Artist` / `Credit`). CC BY and CC BY-SA require
attribution — this table provides it. CC0 files are credited as a courtesy.

| # | File (`public/images/…`) | Commons source page | Direct image URL (as downloaded) | License | Artist / Credit |
|---|---|---|---|---|---|
| 1 | `truffle-parmesan-fries.jpg` | https://commons.wikimedia.org/wiki/File:Truffle_Fries_(Unsplash).jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Truffle_Fries_%28Unsplash%29.jpg/1280px-Truffle_Fries_%28Unsplash%29.jpg | CC0 | Stephanie McCabe (via Unsplash) |
| 2 | `loaded-spicy-nachos.jpg` | https://commons.wikimedia.org/wiki/File:Nachos_with_Melted_Cheese,_Jalapenos,_and_Tasty_Toppings.jpg | https://upload.wikimedia.org/wikipedia/commons/7/78/Nachos_with_Melted_Cheese%2C_Jalapenos%2C_and_Tasty_Toppings.jpg | CC BY 4.0 | روتانا (Own work) |
| 3 | `garlic-butter-pretzel-bites.jpg` | https://commons.wikimedia.org/wiki/File:Culver%27s_Pretzel_Bites.jpg | https://upload.wikimedia.org/wikipedia/commons/1/1c/Culver%27s_Pretzel_Bites.jpg | CC0 | JackFromWisconsin (Own work) |
| 4 | `chocolate-croissant.jpg` | https://commons.wikimedia.org/wiki/File:Chocolate_croissant_Cranbrook_Walk_Exchange_Ilford_London_England.jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Chocolate_croissant_Cranbrook_Walk_Exchange_Ilford_London_England.jpg/1280px-Chocolate_croissant_Cranbrook_Walk_Exchange_Ilford_London_England.jpg | CC BY-SA 4.0 | Acabashi (Own work) |
| 5 | `strawberry-glazed-donut.jpg` | https://commons.wikimedia.org/wiki/File:Strawberry_donut_with_sprinkles_(2).jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Strawberry_donut_with_sprinkles_%282%29.jpg/1280px-Strawberry_donut_with_sprinkles_%282%29.jpg | CC BY 2.0 | m01229 from USA — "Strawberry sprinkles donut from Dunkin Donuts" |
| 6 | `cinnamon-sugar-churros.jpg` | https://commons.wikimedia.org/wiki/File:Churros_de_lazo.jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Churros_de_lazo.jpg/1280px-Churros_de_lazo.jpg | CC BY 4.0 | Juan Emilio Prades Bel (Own work) |
| 7 | `iced-orange-sparkler.jpg` | https://commons.wikimedia.org/wiki/File:Sex_On_The_Beach.jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Sex_On_The_Beach.jpg/1280px-Sex_On_The_Beach.jpg | CC BY 2.0 | Stuart Webster (Flickr: https://www.flickr.com/photos/stuartwebster/4217128164/) |
| 8 | `mango-smoothie.jpg` | https://commons.wikimedia.org/wiki/File:Fresh-mango-smoothie_01.jpg | https://upload.wikimedia.org/wikipedia/commons/0/09/Fresh-mango-smoothie_01.jpg | CC BY-SA 4.0 | Vivekpat30 (Own work) |
| 9 | `iced-caramel-latte.jpg` | https://commons.wikimedia.org/wiki/File:Iced_caramel_latte.jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Iced_caramel_latte.jpg/1280px-Iced_caramel_latte.jpg | CC0 | Yashfaahmad123 (Own work) |

License URLs: CC0 https://creativecommons.org/publicdomain/zero/1.0/deed.en ·
CC BY 2.0 https://creativecommons.org/licenses/by/2.0/ ·
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ ·
CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/

## Match notes (honest imperfections)

- **iced-orange-sparkler** — weakest match. The source file depicts a
  "Sex on the Beach" cocktail; visually it is a tall orange-red iced drink with
  straws on a white studio background, used as a stand-in for an orange
  sparkler. No good non-alcoholic orange-soda photo was found on Commons
  (the orange-juice-with-ice candidate was pale, distant, and in a plastic cup
  with bystanders; an Aperol Spritz candidate read clearly as a bar cocktail).
- **cinnamon-sugar-churros** — loop-shaped *churros de lazo* variant rather
  than straight sticks; clearly sugar-coated churros on a clean plate.
  (A straight-churros candidate with chocolate dip was rejected: busy table
  plus a QR-code/"FREE CHURROS" text napkin.)
- **garlic-butter-pretzel-bites** — glossy salted pretzel bites in a tray;
  the garlic-butter finish is suggested by the sheen/seasoning rather than
  being visually explicit. (An AMC-theatre candidate was rejected for large
  branded "Movie Nachos / Real Cheese" packaging text.)
- **iced-caramel-latte** — drink itself is an exact match; background shows a
  café with blurred patrons and a small metal ashtray at the right edge.
- **chocolate-croissant** — exact subject (crescent croissant with visible
  chocolate). An almond-topped variant was rejected as it doesn't read as a
  chocolate croissant.

All other images are direct subject matches, visually inspected before
selection; text-heavy/watermarked candidates were avoided.
