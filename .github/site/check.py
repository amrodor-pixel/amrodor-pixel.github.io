from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
import re
root=Path(".")
errors=[]
host="amrodor-pixel.github.io"
allowed={"amrodor-pixel.github.io","t.me","telegram.org","policies.google.com","docs.github.com","www.ncbi.nlm.nih.gov","www.ebi.ac.uk","www.clinpgx.org","www.pgscatalog.org"}
class Links(HTMLParser):
    def __init__(self,p):
        super().__init__()
        self.p=p
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in {"iframe","embed","object","form"} or "download" in a or (tag=="input" and a.get("type")=="file"):
            errors.append(f"{self.p}: forbidden element {tag}")
        for key in ("href","src"):
            v=a.get(key)
            if not v: continue
            u=urlsplit(v)
            if v == "tg://resolve?domain=amrodor_lab&direct": continue
            if u.scheme and (u.scheme!="https" or u.hostname not in allowed):
                errors.append(f"{self.p}: unexpected URL {v}")
            if u.hostname and u.hostname!=host: continue
            if u.path.startswith("/"):
                dest=root/unquote(u.path).lstrip("/")
                if u.path.endswith("/"): dest=dest/"index.html"
                if not dest.is_file(): errors.append(f"{self.p}: missing {v}")
            if re.search(r"\.(apk|aab|exe|msi|zip|onnx|tflite)(?:$|[?#])",v,re.I):
                errors.append(f"{self.p}: product file {v}")
for p in root.rglob("*"):
    if not p.is_file() or ".git" in p.parts or ".github" in p.parts: continue
    if p.suffix.lower() in {".apk",".aab",".exe",".msi",".zip",".onnx",".tflite",".vcf"}: errors.append(f"Forbidden public file: {p}")
    if p.suffix==".html":
        parser=Links(p)
        parser.feed(p.read_text(encoding="utf-8"))
        if re.search(r"deploya\.online|raw\.githubusercontent\.com|github\.com/amrodor-pixel/",p.read_text(encoding="utf-8"),re.I):
            errors.append(f"{p}: private product URL")
for loc in ET.parse("sitemap.xml").getroot().findall("{*}url/{*}loc"):
    url=urlsplit(loc.text)
    if url.hostname!=host or not (root/url.path.lstrip("/")/"index.html").is_file(): errors.append(f"Invalid sitemap entry: {loc.text}")
if errors: raise SystemExit("\n".join(errors))
print("Portfolio links, sitemap and publication checks passed.")
