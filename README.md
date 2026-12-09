# Hermes Dashboard

A Today page for [Hermes Agent](https://github.com/NousResearch/hermes-agent) Desktop. One screen shows:

- a clock and a day ruler with your events and task due times
- today's schedule and the rest of the week, from Google Calendar
- your Notion tasks, as a short list and as a full board
- a knowledge graph of your notes, with a reader and an editor
- a board of your video and podcast notes
- sections filled by your own scripts: countdowns, recent changes, job results, mail and so on

Every data source is optional. Anything you don't set up stays out of the page.

![The dashboard in the dark theme: key dates, today's schedule, the brain graph, tasks and mail](docs/overview-dark.png)

| Wiki graph (light theme) | Notion board |
|---|---|
| ![Wiki graph](docs/light-wiki.png) | ![Notion board](docs/board.png) |
| **Media notes** | **Korean (`language: ko`)** |
| ![Media board](docs/media.png) | ![Korean UI](docs/korean.png) |

The screenshots use made-up data from [`scripts/fixtures.py`](scripts/fixtures.py).

## Install

You need Hermes **0.22.6 or later**. The plugin has been used on macOS only (see [Platforms](#platforms)).

```bash
hermes plugins install irregular6612/hermes-dashboard
hermes plugins enable hermes-dashboard
hermes gateway restart
```

Restart the gateway, not just the Desktop app: the plugin's backend routes are mounted when the gateway starts.
Then open **Dashboard** in the Desktop sidebar.

With no settings, the page shows the clock, two example sections (below) and a short notice in each panel
that still needs setup.

## Setup, one data source at a time

Settings live in **Settings → Plugins → Hermes Dashboard** in Desktop, or in `config.yaml` under
`plugins.entries.hermes-dashboard.settings`. Secrets (`type: secret`) are kept by Hermes, not by the plugin.

### Google Calendar

The plugin reads your calendars through Hermes' plugin OAuth support. Google requires your own OAuth client:

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project (or pick one) and enable
   the **Google Calendar API**.
2. Under **APIs & Services → OAuth consent screen**, configure the consent screen. Add yourself as a test
   user if the app stays in testing.
3. Under **Credentials → Create credentials → OAuth client ID**, choose **Desktop app**.
4. Put the client ID and secret in the plugin settings `google_client_id` and `google_client_secret`. You can
   use the environment variables `HERMES_DASHBOARD_GOOGLE_CLIENT_ID` and `HERMES_DASHBOARD_GOOGLE_CLIENT_SECRET`
   instead.
5. In a terminal, run:

   ```bash
   hermes auth add hermes-dashboard:google
   ```

   Hermes opens Google's sign-in and stores the token. The only scope requested is `calendar.readonly`.

> **Testing mode expires the sign-in after 7 days.** While your OAuth consent screen's publishing status is
> **Testing**, Google expires refresh tokens after 7 days. You then have to run `hermes auth add
> hermes-dashboard:google` again. Publishing the app (it can stay unverified for your own use) avoids this.

Until you sign in, or if Google fails, the schedule falls back to the `schedule` and `week` Today sections.
A notice gives the sign-in command. The page never starts a sign-in on its own. Set `calendar_provider:
briefing` to use only those sections.

`google_include` and `google_exclude` take comma-separated calendar names. By default, birthday, holiday and
contacts calendars are hidden.

### Notion tasks

1. Create an internal integration at [notion.so/my-integrations](https://www.notion.so/my-integrations) and copy
   its secret into the `notion_token` setting.
2. In Notion, open the page that holds your **Tasks** database. Choose **⋯ → Connections** and add the
   integration.

The plugin looks for a database titled `Tasks`. If more than one is shared, set `notion_tasks_db` to its ID, or
`notion_parent_title` to the title of a page above the one you want. The database needs a title property and a
`Status` property. `Priority` (select), `Due Date` (date), `Project` (relation) and `Archive` (checkbox) are
used when present. `board_columns` picks which Status values appear as board columns.

Set `todo_provider: none` to hide tasks.

### Brain graph and gbrain

Set `brain_root` to a folder of Markdown pages laid out as `people/`, `projects/`, `companies/`, `concepts/`
and `decisions/`. A [gbrain](https://github.com/garrytan/gbrain) brain export has this layout, but any notes in
those folders work. Links are `[[folder/page]]` wiki links.

The graph and the reader read those files directly. Saving an edited brain page goes through your gbrain HTTP
server, so gbrain keeps its own history:

- `gbrain_url`: default `http://127.0.0.1:3131/mcp`, which is what `gbrain serve --http` listens on
- `gbrain_token`: a bearer token that server accepts

Without gbrain, brain pages are read-only.

**People lock (optional).** Set the `people_password` secret to keep `people/` pages out of the graph and the
reader until you enter the password. They lock again after 10 minutes. This is a screen cover for when
someone looks over your shoulder. It is not encryption.

### Wiki graph and media notes (Obsidian folders)

Set `wiki_root` to a folder of Markdown notes, for example a folder inside an Obsidian vault. The wiki graph
links notes by `[[Note name]]`. The reader edits a note in place: the save is refused if the file changed since
you opened it. Top-level folders whose names start with `_`, hidden folders, and `AGENTS.md`, `CLAUDE.md`
and `README.md` at the top are left out.

Wiki areas are chosen by folder name:

| Area | Folders |
|---|---|
| AI concepts | `AI/` (except `AI/Papers/`) |
| Papers | `AI/Papers/`, `Conference/` |
| Math & stats | `Mathematics/`, `Statistics/`, `Information-Theory/`, `Machine Learning/`, `Reinforcement Learning/` |
| Mind & brain | `Psychology/`, `Neuroscience/`, `Philosophy/` |
| Books & study | everything else |

Obsidian `.base` files that a note embeds open as tables. They are looked up in `<wiki_root>/../_wiki/bases/` and
in the wiki itself.

**Media board.** Notes in `media_dir` (default `Media`, relative to `wiki_root`) with `template-id: media-v1` in
their frontmatter appear as cards in three columns, chosen by `Reading-Status`. Moving a card rewrites only the
`Reading-Status` value of that note.

### Today sections (`sources.yaml`)

Sections such as **Key dates**, **Brain changes**, **Automations** and **Urgent mail** come from programs you
choose. They are listed in `$HERMES_HOME/dashboard/sources.yaml`, or the file named by the `sources_file`
setting. Until that file exists, the plugin uses [`examples/sources.yaml`](examples/sources.yaml), which shows
two sections from [`examples/today_example.py`](examples/today_example.py).

To start your own:

```bash
mkdir -p ~/.hermes/dashboard
cp ~/.hermes/plugins/hermes-dashboard/examples/{sources.yaml,today_example.py} ~/.hermes/dashboard/
```

(Adjust the paths if your `HERMES_HOME` or plugin folder is elsewhere.)

```yaml
sections:
  - id: dday                      # a-z, 0-9 and -
    title: Countdowns
    kind: command                 # the only kind
    refresh_minutes: 60           # 1-1440, default 15
    options: {argv: ["{python}", today_example.py, countdown, "New Year=01-01"]}
```

Each program runs without a shell, with no input, in the sources file's folder. `{python}` is the Python
running Hermes. Optional fields:

- `max_items`: 1–50, default 30
- `timeout_s`: 1–120, default 30
- `enabled`: default true

The program prints one JSON object, at most 256 KiB:

```json
{"items": [{"title": "Conference talk: 2026-12-18 · D-9", "detail": "…", "badge": "…",
            "time": "2026-12-09T14:00:00+09:00", "time_label": "…", "tone": "warn",
            "progress": 40, "url": "https://…", "note": "Folder/Note name"}],
 "note": "a line under the section", "total": 12}
```

Only `title` is required. `tone` is `good`, `warn`, `bad` or `muted`. `note` names a wiki note that the item
opens in the reader.

Most ids appear as a plain list in the right column. These ids have their own view:

| id | View |
|---|---|
| `dday` | Key dates on a 90-day axis. Titles look like `Name: date · D-<days>`. |
| `brain` | Brain changes. `badge` names the area (`projects`, `people`, …); hovering an item highlights it in the graph. |
| `chores` | Automations: `tone` `good` or `bad`, `time` of the last run. |
| `mail` | Urgent mail: `title` is the subject, `detail` the sender. |
| `schedule`, `week` | Calendar text used when Google is not connected. |
| `study`, `podcast`, `papers`, `concepts`, `books`, `usage` | The author's own formats, read by `src/model.ts`. They are not a stable format. |

A failing program shows its error in its section. The last good result stays on screen, marked as stale.

## Settings

| Key | Type | Default | Meaning |
|---|---|---|---|
| `language` | str | `en` | Language of the page and the backend messages: `en` or `ko`. |
| `sources_file` | str | `""` | YAML file listing the Today sections. Empty = `$HERMES_HOME/dashboard/sources.yaml`. |
| `brain_root` | str | `""` | Folder of brain pages (`people/`, `projects/`, …). Empty = no brain graph. |
| `wiki_root` | str | `""` | Root of a Markdown wiki. Empty = no wiki graph or media board. |
| `media_dir` | str | `Media` | Media notes folder, relative to `wiki_root`. |
| `calendar_provider` | str | `google` | `google` (falls back to the briefing sections) or `briefing`. |
| `google_include` | str | `""` | Comma-separated calendar names to show. Empty = all but birthdays, holidays, contacts. |
| `google_exclude` | str | `""` | Comma-separated calendar names to hide. |
| `todo_provider` | str | `notion` | `notion` or `none`. |
| `notion_tasks_db` | str | `""` | Tasks database ID. Empty = find the database titled `Tasks`. |
| `notion_parent_title` | str | `""` | Title of a page above the Tasks database, when several are shared. |
| `board_columns` | str | `""` | Comma-separated Status names for the board. Empty = Inbox, Next Action, Not started, In progress, Completed. |
| `gbrain_url` | str | `http://127.0.0.1:3131/mcp` | gbrain HTTP server, used only to save brain pages. |
| `gbrain_token` | secret | — | Bearer token for gbrain (`HERMES_DASHBOARD_GBRAIN_TOKEN`). |
| `notion_token` | secret | — | Notion integration secret (`HERMES_DASHBOARD_NOTION_TOKEN`). |
| `google_client_id` | secret | — | Your Google OAuth client ID (`HERMES_DASHBOARD_GOOGLE_CLIENT_ID`). |
| `google_client_secret` | secret | — | Your Google OAuth client secret (`HERMES_DASHBOARD_GOOGLE_CLIENT_SECRET`). |
| `people_password` | secret | — | Optional password for the brain's `people/` pages (`HERMES_DASHBOARD_PEOPLE_PASSWORD`). |

Layout, theme and folded panels are saved per user in the page's Hermes storage. Use **Reset panel layout**
in the header to restore them.

## What it reads and writes (disclosure)

- **Reads (local files):**
  - every `.md` file under `brain_root`, and under `wiki_root` except `_*` top-level and hidden folders
  - `.base` files under `<wiki_root>/../_wiki/bases/` and `wiki_root`
  - `sources_file`, or the bundled example
  - `$HERMES_HOME/plugin-data/hermes-dashboard/notion.json`

  Symlinks that leave a root are refused. Routes take note ids and section ids, never paths or programs.
- **Writes (local files), only on your action in the page:**
  - **Wiki note save.** Overwrites an existing note under `wiki_root`. It never creates one, and it refuses if
    the file changed since it was opened unless you choose to overwrite.
  - **Frontmatter edit.** Saved in the same write as the body. The YAML is checked first.
  - **Media card move.** Rewrites only the `Reading-Status` value of that note. It is hash-checked.
  - **Notion lookup cache.** `$HERMES_HOME/plugin-data/hermes-dashboard/notion.json` keeps the Tasks database
    ID the plugin found and the parent title it matched.
- **Writes (remote), only on your action:**
  - **Notion.** Create, edit, archive (Notion's trash) and restore pages in the Tasks database; edit a task's
    page body. Blocks the editor cannot show safely stay read-only.
  - **gbrain.** `put_page` for a brain page you saved in the reader, guarded by the page's revision.
- **Network:**
  - `www.googleapis.com`, Calendar read-only, through Hermes' `credentialed_provider_request`. Hermes adds
    the token, and only for that host.
  - `api.notion.com`, with your Notion token.
  - `gbrain_url`, which is local by default. Requests go through Hermes' `open_credentialed_url`, which drops
    the token on a cross-origin redirect.

  Nothing else: no telemetry, no update check, no remote fonts or scripts.
- **Shell commands:** only the programs listed in your sources file.
  - They run with `argv` and no shell, no stdin, and the sources file's folder as working directory.
  - They inherit the Hermes process environment.
  - They run in a new session and are killed after `timeout_s`.
  - They run only when the page asks for Today data and the cached result is older than `refresh_minutes`, or
    when you press refresh. There is no background timer.
  - The bundled example uses only the Python standard library and reads or writes no file.
- **Credentials:**
  - Google: signed in with `hermes auth add hermes-dashboard:google`. Hermes stores and refreshes the token;
    the plugin never sees it.
  - Notion token, gbrain token, Google client ID/secret, people password: Hermes secrets, read with
    `get_secret` when needed and never written to disk by the plugin.
  - Unlock tokens for the people lock live in memory for 10 minutes. Wrong passwords are rate-limited.
- **Unattended runs:** the plugin adds no tools, hooks or cron jobs. Nothing waits for a person: Google sign-in
  is a terminal command you run yourself, and a route without a sign-in answers at once with a notice.

## Platforms

| Platform | Status |
|---|---|
| macOS | Used daily by the author. |
| Linux, Windows | Not tested. Nothing in the code is macOS-specific, but `plugin.yaml` lists only `macos` until someone tries it. |

## Development

```bash
npm ci
npm run typecheck && npm test && npm run build     # the page → desktop/plugin.js
python -m pytest -q                                # the backend (needs fastapi, httpx, pyyaml, pytest)
hermes plugins validate .
```

Preview the page in a browser with made-up data:

```bash
python scripts/fixtures.py /tmp/fx.json en         # or ko
node scripts/preview.mjs /tmp/fx.json /tmp/preview  # open /tmp/preview/index.html?theme=dark&view=brain
```

`view` is `brain`, `wiki`, `board` or `media`; `theme` is `dark` or `light`; `lang=ko` switches the language.

## License

[MIT](LICENSE)
