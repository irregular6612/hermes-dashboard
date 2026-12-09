"""Backend messages in the dashboard's language (the `language` setting): English by default, Korean kept.

The page shows these strings as they come (errors, notices, labels). set_language() is called with the setting
on every request; t(key, **values) formats the message for the current language.
"""

from __future__ import annotations

from typing import Dict

EN: Dict[str, str] = {
    # routes
    "locked": "Locked.",
    "bad_value": "Invalid value: {detail}",
    "notion_refused": "Notion refused the request ({status}).",
    "notion_token_rejected": "Notion rejected the token. Check the integration token.",
    "notion_unreadable": "Could not read Notion ({status}).",
    "todo_unsupported": "This task service does not support that.",
    "notion_body_changed": "The page body changed in Notion.",
    "folder_not_set": "Set the {setting} folder in the plugin settings to see this.",
    "base_not_found": "Could not find {name}.",
    "changed_elsewhere": "It changed somewhere else.",
    "media_dir_bad": "The media_dir setting is not valid.",
    "note_unfixable": "Cannot change the note ({detail}).",
    "no_password": "No password is set.",
    "too_many": "Try again in {seconds} s.",
    "wrong_password": "Wrong password.",
    # gbrain
    "gbrain_http": "The gbrain server answered {code}.",
    "gbrain_unreachable": "Cannot reach the gbrain server ({url}).",
    "gbrain_no_token": "No gbrain token is set (gbrain_token).",
    "gbrain_bad_response": "Could not read gbrain's answer.",
    "gbrain_error": "gbrain error",
    "gbrain_failed": "gbrain {tool} failed: {detail}",
    "gbrain_unreadable": "Could not read the gbrain page for editing.",
    # Google Calendar
    "google_no_hermes": "Hermes's Google sign-in is not available.",
    "google_not_signed_in": "Google Calendar is not connected. Run `{command}` in a terminal.",
    "google_auth_error": "Cannot use the Google sign-in ({code}). See the Google setup in the README.",
    "google_refused": "Hermes refused the Google request ({kind}).",
    "google_unreadable": "Could not read Google Calendar ({detail}).",
    "briefing_instead": "{why} · showing the morning briefing instead",
    "untitled": "(untitled)",
    "unnamed": "(unnamed)",
    # briefing fallback
    "briefing_base": "From the morning briefing",
    "briefing_stale": "Briefing from {month}/{day}; may not be today's schedule",
    # tasks
    "todo_none": "No task list is set up (todo_provider: none).",
    "notion_not_connected": "Notion is not connected. Add the Notion integration token (notion_token) in the plugin settings.",
    "notion_no_token": "No Notion token is set.",
    "notion_no_db": "Could not pick one Tasks database in Notion. Set notion_tasks_db (the database ID) or "
                    "notion_parent_title (the title of the page above it), and share that page with the integration.",
    # notes
    "yaml_unreadable": "Not readable as YAML: {reason}",
    "yaml_not_mapping": "Properties must be 'key: value' lines (a YAML mapping).",
    "base_unreadable": "Cannot read the .base: {reason}",
    # media board columns
    "media_todo": "To watch",
    "media_doing": "Watching",
    "media_done": "Watched",
    # graph areas
    "g_brain": "brain",
    "g_concepts": "Concepts",
    "g_companies": "Companies",
    "g_projects": "Projects",
    "g_people": "People",
    "g_decisions": "Decisions",
    "g_wiki": "Wiki",
    "g_ai": "AI concepts",
    "g_papers": "Papers",
    "g_math": "Math & stats",
    "g_mind": "Mind & brain",
    "g_books": "Books & study",
    # .base columns
    "f_name": "Name",
    "f_path": "Path",
    "f_folder": "Folder",
    "f_mtime": "Modified",
    "f_ext": "Extension",
    # Notion body placeholders
    "nb_readonly": "read-only",
    "nb_children": " (has children)",
    "nb_image": "image", "nb_callout": "callout", "nb_toggle": "toggle", "nb_table": "table", "nb_child_page": "subpage",
    "nb_child_database": "database", "nb_bookmark": "bookmark", "nb_file": "file", "nb_pdf": "PDF", "nb_video": "video",
    "nb_embed": "embed", "nb_equation": "equation", "nb_column_list": "columns", "nb_synced_block": "synced block",
    "nb_link_to_page": "page link",
}

KO: Dict[str, str] = {
    "locked": "잠겨 있습니다.",
    "bad_value": "잘못된 값: {detail}",
    "notion_refused": "Notion이 요청을 거절했습니다 ({status}).",
    "notion_token_rejected": "Notion 토큰이 거절되었습니다. 통합 토큰을 확인하세요.",
    "notion_unreadable": "Notion을 읽지 못했습니다 ({status}).",
    "todo_unsupported": "이 할 일 서비스는 지원하지 않습니다.",
    "notion_body_changed": "Notion에서 본문이 바뀌었습니다.",
    "folder_not_set": "설정에 {setting} 폴더를 넣으면 여기에 보입니다.",
    "base_not_found": "{name} 파일을 찾지 못했습니다.",
    "changed_elsewhere": "다른 곳에서 바뀌었습니다.",
    "media_dir_bad": "media_dir 설정이 올바르지 않습니다.",
    "note_unfixable": "노트를 고칠 수 없습니다 ({detail}).",
    "no_password": "비밀번호가 설정되어 있지 않습니다.",
    "too_many": "{seconds}초 뒤에 다시 시도하세요.",
    "wrong_password": "비밀번호가 맞지 않습니다.",
    "gbrain_http": "gbrain 서버가 {code}을(를) 돌려주었습니다.",
    "gbrain_unreachable": "gbrain 서버({url})에 연결할 수 없습니다.",
    "gbrain_no_token": "gbrain 토큰이 설정되어 있지 않습니다 (gbrain_token).",
    "gbrain_bad_response": "gbrain 응답을 읽지 못했습니다.",
    "gbrain_error": "gbrain 오류",
    "gbrain_failed": "gbrain {tool} 실패: {detail}",
    "gbrain_unreadable": "gbrain 페이지 본문을 편집용으로 읽지 못했습니다.",
    "google_no_hermes": "Hermes의 Google 로그인을 쓸 수 없습니다.",
    "google_not_signed_in": "Google 캘린더 연결 전입니다. 터미널에서 `{command}`을 실행하세요.",
    "google_auth_error": "Google 로그인을 쓸 수 없습니다 ({code}). README의 Google 설정을 확인하세요.",
    "google_refused": "Hermes가 Google 요청을 거절했습니다 ({kind}).",
    "google_unreadable": "Google 캘린더를 읽지 못했습니다 ({detail}).",
    "briefing_instead": "{why} · 아침 브리핑으로 대신 표시",
    "untitled": "(제목 없음)",
    "unnamed": "(이름 없음)",
    "briefing_base": "아침 브리핑 기준",
    "briefing_stale": "{month}월 {day}일 브리핑 기준이라 오늘 일정이 아닐 수 있습니다",
    "todo_none": "할 일 목록이 꺼져 있습니다 (todo_provider: none).",
    "notion_not_connected": "Notion 연결 전입니다. 설정에 Notion 통합 토큰(notion_token)을 넣으면 Tasks 보드가 보입니다.",
    "notion_no_token": "Notion 토큰이 설정되어 있지 않습니다.",
    "notion_no_db": "Notion에서 Tasks 데이터베이스를 하나로 정하지 못했습니다. 설정에 데이터베이스 id(notion_tasks_db)나 "
                    "그 위 페이지 제목(notion_parent_title)을 넣고, 통합을 그 페이지에 연결하세요.",
    "yaml_unreadable": "YAML로 읽을 수 없습니다: {reason}",
    "yaml_not_mapping": "속성은 '키: 값' 줄로 된 목록(YAML mapping)이어야 합니다.",
    "base_unreadable": ".base를 읽을 수 없습니다: {reason}",
    "media_todo": "볼 것",
    "media_doing": "보는 중",
    "media_done": "본 것",
    "g_brain": "brain",
    "g_concepts": "개념",
    "g_companies": "회사",
    "g_projects": "프로젝트",
    "g_people": "사람",
    "g_decisions": "결정",
    "g_wiki": "논문 위키",
    "g_ai": "AI 개념",
    "g_papers": "논문",
    "g_math": "수학·통계",
    "g_mind": "심리·뇌",
    "g_books": "책·공부",
    "f_name": "이름",
    "f_path": "경로",
    "f_folder": "폴더",
    "f_mtime": "수정",
    "f_ext": "확장자",
    "nb_readonly": "편집 불가",
    "nb_children": " (하위 항목 있음)",
    "nb_image": "이미지", "nb_callout": "콜아웃", "nb_toggle": "토글", "nb_table": "표", "nb_child_page": "하위 페이지",
    "nb_child_database": "데이터베이스", "nb_bookmark": "북마크", "nb_file": "파일", "nb_pdf": "PDF", "nb_video": "동영상",
    "nb_embed": "임베드", "nb_equation": "수식", "nb_column_list": "열", "nb_synced_block": "동기화 블록",
    "nb_link_to_page": "페이지 링크",
}

MESSAGES = {"en": EN, "ko": KO}
_lang = "en"


def set_language(lang: str) -> None:
    global _lang
    _lang = lang if lang in MESSAGES else "en"


def language() -> str:
    return _lang


def t(key: str, **values: object) -> str:
    text = MESSAGES[_lang].get(key) or EN[key]
    return text.format(**values) if values else text
