# Queensville Business Directory

A searchable directory of local businesses. Residents can type a service ("plumber")
or a problem ("lights not working") and get matching businesses, each with a
one-tap contact button in the way the business prefers to be reached.

## How it fits together (2 tools instead of 4)

```
Business fills in form ──► Airtable (Businesses table) ──► Netlify site
                           you set Status = Active          /api/businesses reads Active rows
```

| Before                                   | After                                  |
|------------------------------------------|----------------------------------------|
| Tally → Make.com → Airtable → Netlify    | Airtable form → Airtable → Netlify     |
| Airtable token visible in the page HTML  | Token kept in Netlify settings only    |
| Basic keyword match                      | Searches by service, by problem, or by name |

## Files

| File | What it is |
|------|------------|
| `index.html`, `styles.css`, `app.js` | The website |
| `search-terms.js` | The search vocabulary: everyday words mapped to services. Add words here to improve search |
| `netlify/functions/businesses.mjs` | Small server function that reads Airtable with your private token |
| `netlify.toml` | Netlify settings |

## One-time setup

### 1. Make a new token
The old site put its token ("Directory Token") in its public HTML. Airtable detected
this and revoked it automatically, which is why the old site stopped loading listings.
Never paste a token into `index.html` or `app.js` again.
1. Go to https://airtable.com/create/tokens and click **Create token**.
2. Name it `Directory website (read-only)`.
3. Add one scope: `data.records:read`. Don't add write scopes.
4. Under Access, add the **Queensville Business Directory** base only.
5. Click **Create token**, copy it (Airtable shows it only once), and paste it straight into
   Netlify in step 3 below. Don't save it in any project file or send it in chat.

### 2. Put the site on GitHub (no command line needed)
Netlify functions don't run on drag-and-drop deploys, so the site needs to be
connected to a Git repository. After this one-time setup, each upload deploys automatically.
1. Create a free account at github.com, then click **New repository**, name it
   `queensville-directory`, and set it to **Private**.
2. Click **uploading an existing file** and drag in every file and folder from this project.
   Include the `netlify` folder.

### 3. Connect it to your existing Netlify site
1. In Netlify, open your site, then **Site configuration → Build & deploy → Link repository**, and pick the GitHub repo.
   Leave the build command empty. The publish directory is `.`.
2. Go to **Site configuration → Environment variables** and add `AIRTABLE_TOKEN` = your new token.
3. Trigger a deploy. Then open `https://queensvilledirectory.ca/api/businesses` and check that
   you see your businesses as JSON.

### 4. Replace Tally + Make with an Airtable form
1. In Airtable, open the Businesses table and click **Forms** (top bar), then create a form.
2. Add the fields businesses should fill in: Business Name, Contact Person, Category,
   Business Description, Service Area, Phone Number, Email, Website/Social Media,
   **Preferred Contact Method**, **Contact Form URL**, Community Offer, Google Reviews Link, Logo/Photo.
3. Give the **Status** field a default value of `Draft`, and leave Status off the form. New submissions
   then wait for your review.
4. Copy the form's share link and paste it into `SUBMIT_URL` at the top of `app.js`.
5. Turn off the Make.com scenario. You can then delete the Tally form.

If you'd rather keep Tally's look, Tally has a **built-in Airtable integration**
(Form → Integrations → Airtable) that replaces Make.com on its own.

## Day-to-day

- **Approve a business:** set its Status to `Active`. It appears on the site within about 5 minutes.
- **Give a business the neighbour banner:** once you've confirmed the owner lives in Queensville and is happy to show it,
  tick **Neighbour Verified**. The card gets a gold "Your Queensville neighbour" banner and is listed ahead of other
  businesses. **Resident Since** (a year) is optional and appears in the pop-up. The "Neighbour-owned only" button
  appears once at least one Active business is ticked. Don't rename or delete these two fields: the site reads them by name.
- **Improve search for one business:** add words to its **Search Keywords** field, e.g.
  `furnace, no heat, AC not cooling`. This field isn't shown on the site; only search uses it.
- **Improve search for everyone:** add trigger words to `search-terms.js`.
- **Neighbour recommendations:** they come in through the Tally form "Recommend a Queensville business"
  (tally.so/r/o9Ok7M, in the Blue Collar Tech Tally account; each business pop-up links to it with that business preselected). Tally's Airtable
  integration adds them to the **Recommendations** table, and the Airtable automation "Link Tally
  recommendations to their business" links each one to its business by name. Tick **Approved** to show one.
  **When you approve or remove a business, update two lists to match:** the form's business dropdown, and the
  **Business Choice (from Tally)** options in the Recommendations table (each option must match the Business Name
  exactly, without extra spaces). In Tally's Airtable integration, map the dropdown question to
  Business Choice (from Tally), not to Business. The site shows the approved count on the card, plus the latest 3 comments
  with first names in the pop-up. The private contact field is never shown. To add a recommendation you saw in the
  group chat, fill in the form yourself, with the person's OK.
- **WhatsApp sharing:** every card and pop-up has a WhatsApp button that opens a message ready to send, with the
  business name, category, recommendation count and a link straight to that business.
- **Contact button:** set **Preferred Contact Method** (Phone call / Text message / Email /
  Contact form / Website). If it's empty, the site uses the business's contact form, then phone, then email, then website, whichever it has first.
