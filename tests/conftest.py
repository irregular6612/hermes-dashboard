import importlib
import importlib.util
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent


def _load(name, path, search=None):
    spec = importlib.util.spec_from_file_location(name, path, submodule_search_locations=search)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


# The same package name plugin_api.py gives the backend, so both see one copy of each module.
_load("hermes_dashboard_backend", ROOT / "hd_backend" / "__init__.py", [str(ROOT / "hd_backend")])


@pytest.fixture(autouse=True)
def english():
    """Every test starts in English; a test that switches to Korean does not leak it."""
    importlib.import_module("hermes_dashboard_backend.i18n").set_language("en")
    yield
    importlib.import_module("hermes_dashboard_backend.i18n").set_language("en")


@pytest.fixture
def api():
    mod = _load("hd_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    yield mod
    mod._state.clear()
    mod.settings_provider = None
