# William J. Rothwell — website review

Review site: https://anjocreative.github.io/rothwell-website-review/

The main branch publishes this public **review/staging** site. It deliberately retains `noindex,nofollow` and a robots.txt disallow rule. The sitemap and canonical/OG metadata are prepared for production; replace the staging base URL and enable search indexing only when the final domain is approved.

## December 29 conversion update

- Professional-first hero CTA, with a separate fiction path. Credential sources: Penn State faculty profile, International Adult and Continuing Education Hall of Fame profile, ATD 2024 presenter profile. The latter reports 150+ books. The institution is the International Adult and Continuing Education Hall of Fame, not an ATD Hall of Fame.
- December 2026 spotlight: Learning Experience Design (LXD), verified at Kogan Page.
- 51 individual HTML book detail pages with Book structured data, links, and edition grouping (33 current nonfiction listings, 12 fiction listings). The original cover files are retained. For titles without verified direct retailer URLs, links use clearly labeled Amazon/Barnes & Noble searches. Available retailer records and bibliographic metadata are in site.json. Not every listing is in stock; checkout availability is not asserted.
- Fiction and nonfiction feature carousels are separate from the filterable grids.
- The media kit is a printable HTML resource with downloadable existing headshot and cover assets; permissions and availability should be confirmed before external distribution.
- The professional checklist is an original general planning resource, not a book excerpt or an author endorsement.

## Forms — integration required

Both newsletter and contact forms validate and display a review-only response without storing or submitting data. Do not claim actual email delivery until a service is connected and tested. In `site.json`, set `integrations.newsletter` and `integrations.contact` to approved HTTPS form endpoints supporting multipart FormData, browser CORS, and JSON/2xx responses. The newsletter passes `interest=fiction` or `interest=professional`, `email` and `consent=yes`. Contact passes name, email, topic, message. Configure spam prevention, consent records, double opt-in where needed, inbox notifications and auto-replies at the provider. Do not add account secrets to public repository files.

Proposed welcome emails (approve and configure within provider):
- Fiction: Thank you for joining the fiction list. Discover The Hekate Saga, beginning with At the Crossroads of Fire and Choice. An authorized chapter download may be added once the actual chapter and permission are supplied.
- Professional: Thank you for joining the professional reading list. Start with the succession planning checklist, then browse the books on succession planning, leadership and workplace learning. Include an unsubscribe link.

## Catalogue editing

The catalogue editor is at catalogue-editor.html. Export changes to site.json; public catalogue and book pages are now static for search engines and must also be regenerated before publishing. Do not run the legacy build.py over the site. Use the generated HTML pages and site.json as the current source. The editor preserves metadata on existing titles. Recheck edition relationships, direct links, images, sitemap, and structured data when adding or removing titles.

## Production gates

- Author-approved synopsis, exact ISBN/format/page counts, excerpts and direct purchase URLs for every title; confirm edition and cover associations. No fictional reviews/ratings, endorsements or invented personal story included. Obtain approved quotes and permissions for logos, profile photos and cover imagery.
- Upload the author's approved opening chapter of The Hekate Saga, then connect delivery and verify the professional worksheet with the author.
- Confirm speaking topics, headshot, schedules and kit materials with author.
- Configure form service, privacy notice, provider auto-replies and test received messages and signups.
- Confirm domain and configure analytics and Search Console under owner's account (no tracking installed on review site).
- Complete actual-device testing and external retailer link checks before final launch.
