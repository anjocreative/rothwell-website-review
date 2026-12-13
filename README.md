# William J. Rothwell — author website review

Live review: https://anjocreative.github.io/rothwell-website-review/

The site has separate fiction and nonfiction collections, an author biography, video links and a reader contact page. GitHub Pages publishes the main branch.

## Edit books and videos

Open https://anjocreative.github.io/rothwell-website-review/catalogue-editor.html to add or edit titles, cover paths, descriptions, categories and YouTube URLs in a form. Save each book, then download the updated site.json file. A repository user with write access must replace site.json on GitHub to publish the edits. Upload approved covers to assets/images/ first, or use an authorized hosted cover URL.

The editor does not authenticate or publish changes itself. A hosted CMS with authenticated publishing is a separate production setup. The fiction and nonfiction grids read site.json directly, so normal catalogue updates do not require rebuilding or editing HTML. The original build.py is a legacy prototype generator; do not run it over the revised author pages.

## Production checklist

- Obtain approved nonfiction titles, descriptions, covers, and direct purchase links.
- Confirm both official YouTube URLs.
- Confirm contact email with the author.
- Configure authenticated CMS and direct message delivery if required.
- Confirm production domain, search indexing and permissions; review pages currently carry noindex.
- Verify desktop/mobile layout and all links in the published deployment.

The current contact form prepares an email draft for the reader to send using their email app. No message is sent automatically from the website.

The review is public; no private information or unpublished material should be uploaded. See SOURCE-NOTES.md for provenance and included font licenses.
