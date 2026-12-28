# Zirzow Lab

Free science education, research tools, art and endurance resources: https://zirzowlab.org/ (GitHub Pages).

## Quick maintenance

### Switch the homepage occasion block

Edit [special-occasion-settings.json](special-occasions/special-occasion-settings.json) on main, commit, and refresh the website after deployment. You do not need to edit index.html.

**Automatic seasonal rotation**
```json
{"mode": "auto", "manual": "xmas"}
```

**Force an occasion** (example: Fourth of July)
```json
{"mode": "manual", "manual": "july4"}
```

Use xmas for Christmas, black-friday for Black Friday, or general for year-round gifts. Set mode to off to hide the block when JavaScript is available.

**[Complete seasonal editing guide — all 22 IDs, dates, examples and troubleshooting](special-occasions/README.md)**

### Other common edits

| Task | File |
|---|---|
| Shared footer | [footer.html](footer.html) |
| Shared colors and styling | [site.css](site.css) |
| Theme and footer loading | [site.js](site.js) |
| Homepage animated hero | [index.html](index.html) |
| Gift recommendations | [gift-guide.html](gift-guide.html) |
| Seasonal styling and animation | [special-occasions.css](special-occasions/special-occasions.css) |
| Seasonal calendar and loading | [special-occasions.js](special-occasions/special-occasions.js) |
| Cycling and race links | [cycling.html](cycling.html) |

## Additional documentation

- [Seasonal promotion system](special-occasions/README.md)
- [Website redesign notes](REDESIGN.md)
- [Calusa Waterkeeper water-map documentation](README_CWK_MAP.md)

The water-map documentation is maintained separately from general website instructions.

## Animation preferences
The single Pause animations control next to the light/dark toggle manages the homepage hero, seasonal insert and gift-guide decorations. The preference persists across editorial pages; system reduced motion is respected. Games retain their own gameplay controls.

## Release quality checklist

- Verify the public URL and all new local links; update the sitemap and search catalog when adding a page.
- Check keyboard navigation, light/dark mode, reduced motion, and narrow mobile layout.
- Recheck scientific references, units, calculations, and certificate requirements. Certificates are practice records, not independently verified grades.
- Test guest access, signed-in user access, protected educator access, and sign-out separately. Never expose service credentials or protected teaching material in this public repository.
- Keep public learning resources free and never add paid infrastructure without owner approval.
- See [learning privacy](learning-privacy.html) for the public data-handling explanation.
