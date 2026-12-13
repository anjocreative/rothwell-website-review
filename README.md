# William J. Rothwell · Website design review

This private repository contains an editable website design. GitHub Pages is disabled: this repository does not publish a live website.

## Review the design

![Desktop design preview](review/homepage.jpg)

The image above is a screenshot. To use the interactive website, download the repository as a ZIP, extract it, and run this command in the folder:

```sh
python3 -m http.server 8020 --bind 127.0.0.1
```

Then open http://127.0.0.1:8020/index.html on your own computer.

## Editing

Images are in `assets/images/`. Update their paths and alt text in `site.json`, or replace files at the same paths. Text, book details and author information are centralized in `site.json`; page-level markup is in `build.py`. After editing the configuration, run `python3 build.py`. Styling is in `styles.css`; interactions are in `site.js` and `motion.js`.

## Sharing privately

Only the owner and invited GitHub collaborators can access this private repository. Invite a reviewer through Settings → Collaborators. GitHub does not render the HTML as a live website here, and the repository does not use a shared password. Do not enable Pages unless you intend to publish.

See SOURCE-NOTES.md for provenance. Fonts retain their included licenses. No contact-form backend is included; the form prepares an email draft without sending it.
