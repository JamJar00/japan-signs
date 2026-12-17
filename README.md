# Roadlingo

A lightweight Japanese road-sign learning game. It runs as a static site, needs no build step or runtime dependencies, and saves quiz answers, XP, completed lessons, daily goals, spaced-review dates, and streaks in the browser's local storage.

## Play locally

```sh
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). The six short lessons cover 72 common signs, including rural and snow warnings plus useful Japanese supplementary plates, with multiple-choice quizzes and British equivalents. Lessons mix new signs with spaced reviews from earlier units, revisit mistakes before completion, and offer optional hard exercises for signs missed in previous lessons. The sign library is searchable; select any card for its explanation, image credit, and a focused practice quiz. Use `npm test` to run the catalog and progress tests.

The project also includes a VS Code Dev Container. Open the repository in a container and it will run the test suite after setup and forward port 4173.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` tests the app and deploys the repository root to GitHub Pages on pushes to `main` or when manually triggered. In the repository’s **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.

## Sign references

Japanese sign forms and rules are based on Japan's official **Road Signs, Road Markings and Road Surface Markings Order** ([e-Gov legislation](https://elaws.e-gov.go.jp/document?lawid=335M50004002003)). UK comparisons reference the [UK Highway Code traffic signs guide](https://www.gov.uk/guidance/the-highway-code/traffic-signs).

Sign images are the SVG works linked from Wikipedia's [Road signs in Japan](https://en.wikipedia.org/wiki/Road_signs_in_Japan) article and hosted by Wikimedia Commons. Each sign's detail card links directly to the Commons file page for its author and licence information. The article notes that standardized public-sign artwork is exempt from copyright under Article 13 of Japan's Copyright Act; confirm the individual file's licence on its source page. The library distinguishes each sign's meaning from its closest British equivalent, including cases where dimensions, shapes, or units differ. Use official local guidance when driving; this learning app is not a substitute for road regulations.
