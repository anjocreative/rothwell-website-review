# William J. Rothwell · Website design review

The website is published with GitHub Pages from this repository’s main branch.

Live website: https://anjocreative.github.io/rothwell-website-review/

## Review the design

![Desktop design preview](review/homepage.jpg)

The image above is a screenshot. To use the interactive website, download the repository as a ZIP, extract it, and run this command in the folder:

```sh
python3 -m http.server 8020 --bind 127.0.0.1
```

Then open http://127.0.0.1:8020/index.html on your own computer.

## Editing

Images are in `assets/images/`. Update their paths and alt text in `site.json`, or replace files at the same paths. Text, book details and author information are centralized in `site.json`; page-level markup is in `build.py`. After editing the configuration, run `python3 build.py`. Styling is in `styles.css`; interactions are in `site.js` and `motion.js`.

## Sharing and unpublishing

Anyone can open the live website without signing in. The repository and its source files are also public.

To unpublish the website, open Settings → Pages and use Unpublish site, or set the publishing branch to None and save. Unpublishing the website does not automatically make this repository private; change repository visibility separately if desired.

See SOURCE-NOTES.md for provenance. Fonts retain their included licenses. No contact-form backend is included; the form prepares an email draft without sending it.
