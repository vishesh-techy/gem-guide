# GemGuide

A small site about ten gemstones: the nine Navaratna stones (ruby, pearl, red coral, emerald, yellow sapphire, diamond, blue sapphire, hessonite and cat's eye), plus opal.

It tells you what each one is made of, roughly what it costs in India, where it's used, and how people fake it.

**[Open the site](https://vishesh-techy.github.io/gem-guide/)** (free, no sign-up)

> **What to trust and what to check**
> - **Properties** like hardness and refractive index are typical textbook ranges.
> - **Prices** are rough ranges from Indian sellers' guides, collected in December 2026. They aren't live prices or quotes.
> - **Signs of a fake** can make you suspicious, but only a gem lab can confirm a stone.
> - **AI-assisted:** the code and text were written with AI assistance.

## What you can do

- Search by English or Hindi name, filter by colour or hardness, and sort by price
- Open a stone to see its formula, sources, uses, care tips and common fakes
- See all ten price ranges on one chart
- Compare any two stones side by side
- Learn how to check a lab certificate, with links to GIA, IGI and BIS
- Take a 10-question quiz

## Three things worth knowing

- **Ruby and sapphire are the same mineral.** Both are corundum. A trace of chromium makes it red. Iron and titanium make it blue.
- **Hard doesn't mean unbreakable.** Diamond is a 10 on the Mohs scale and can still chip.
- **A real certificate number doesn't prove a real stone.** Numbers can be copied, so the weight and measurements have to match too.

## Run it

```bash
git clone https://github.com/vishesh-techy/gem-guide.git
```

Then double-click `index.html`. Its plain HTML, CSS and JavaScript, so no build step. Only the fonts come from the internet (Google Fonts).

## How it fits together

| File | What it does |
|---|---|
| `js/gems.js` | All the facts about the stones |
| `js/app.js` | Draws the gems, cards, charts, comparison and quiz |
| `css/style.css` | Colours and layout, with a dark mode |
| `tests/run-tests.js` | Checks the facts for gaps and mistakes |

The gems are drawn by code as SVG, so there's no photos to load. The price chart uses a log scale, because prices go from a few hundred rupees to several lakh per carat.

**Want to add a stone?** Copy one block in `js/gems.js` and change the facts. The cards, charts and comparison will pick it up on their own. The first test expects ten stones though, so change that number too.

## Tests

With Node.js 18 or newer:

```bash
node tests/run-tests.js
```

## Notes

Planet links are part of Indian tradition, not science. This project isn't affiliated with any lab or seller it links to. MIT license.

---

Vishesh Gyanchandani · [LinkedIn](https://www.linkedin.com/in/vishesh-gyanchandanii) · vigyan86@gmail.com
