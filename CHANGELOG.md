# Changelog

All notable changes to Hermes Dashboard are documented here, following
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - Unreleased

First public release, made from the author's personal build.

### Added

- English page and backend messages by default. Korean is kept: set the `language` setting to `ko`.
- `examples/sources.yaml` and `examples/today_example.py` with two Today sections (countdowns and getting
  started). They are used until you create your own sources file.
- Settings for every data source: `brain_root`, `wiki_root`, `notion_parent_title` and `language`, plus
  descriptions for all settings.
- Screenshots in `docs/` from synthetic data (`scripts/fixtures.py`).
- README with setup per data source and a disclosure of what the plugin reads and writes; MIT `LICENSE`.

### Changed

- Credentials go through Hermes only:
  - Google Calendar uses the plugin OAuth support (`hermes auth add hermes-dashboard:google`) and
    `credentialed_provider_request`.
  - The Notion token, the gbrain token and the people password are Hermes secrets.
  - The gbrain client uses `open_credentialed_url`.
- The people lock is opt-in: there is no lock unless `people_password` is set.
- Nothing personal is built in:
  - Note folders and the Notion parent page title have no defaults.
  - The wiki graph leaves out top-level `_` folders, not the author's folder names.
- A deck panel for a Today section appears only when the sources file has that section.
- YAML and Hermes config are read through the documented `hermes_yaml` and `load_config_readonly`.

### Removed

- AI plan usage panel.
- Portfolio panel and its settings (`stock_root`, `portfolio_dir`, `keychain_service`).
- Exchange-rate panel, and the red-up/blue-down rise and fall colours.
- macOS Keychain reader and the plugin's own Google sign-in routes.
- The design mock-ups in `design/`.
