import html
import bleach
import mammoth
import markdown
from bleach.css_sanitizer import CSSSanitizer

ALLOWED_TAGS = [
    "p", "br", "strong", "b", "em", "i", "u", "s", "strike",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "blockquote", "pre", "code", "hr",
    "span", "a", "div",
]

ALLOWED_ATTRIBUTES = {
    "span": ["style"],
    "p": ["style"],
    "a": ["href", "target", "rel"],
}

CSS_SANITIZER = CSSSanitizer(
    allowed_css_properties=["font-family", "font-size"]
)


def sanitize_html(raw_html: str) -> str:
    if not raw_html:
        return ""
    return bleach.clean(
        raw_html,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        css_sanitizer=CSS_SANITIZER,
        strip=True,
    )


def convert_uploaded_file_to_html(uploaded_file) -> str:
    filename = uploaded_file.name.lower()

    if filename.endswith(".txt"):
        text = uploaded_file.read().decode("utf-8", errors="replace")
        paragraphs = [
            f"<p>{html.escape(line)}</p>" if line.strip() else "<p><br></p>"
            for line in text.splitlines()
        ]
        return sanitize_html("".join(paragraphs))

    if filename.endswith(".md"):
        text = uploaded_file.read().decode("utf-8", errors="replace")
        raw_html = markdown.markdown(text, extensions=["fenced_code", "nl2br"])
        return sanitize_html(raw_html)

    if filename.endswith(".docx"):
        result = mammoth.convert_to_html(uploaded_file)
        return sanitize_html(result.value)

    raise ValueError("Unsupported file format. Allowed: .txt, .md, .docx")
