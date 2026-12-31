#!/usr/bin/env python3
"""
Generate three ATS-ready single-column PDF resumes directly from the site's
JS single-source-of-truth modules (src/constants/profile.js, projects.js,
projects.fa.js) via Flat OpenDocument Text (.fodt) + LibreOffice Writer:

  - public/files/reza-abdollahi-resume.pdf        (English standard)
  - public/files/reza-abdollahi-resume-1page.pdf  (English 1-page variant)
  - public/files/reza-abdollahi-resume-fa.pdf     (Persian RTL, Vazirmatn)
"""

import json
import os
import shutil
import subprocess
import tempfile
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "files")


def load_data():
    node_code = r"""
import { profile, profileFa, socials, experience, experienceFa, languages, languagesFa, skills, skillCategoriesFa } from "./src/constants/profile.js";
import { projects } from "./src/constants/projects.js";
import { projectsFa, linkLabelsFa } from "./src/constants/projects.fa.js";
console.log(JSON.stringify({ profile, profileFa, socials, experience, experienceFa, languages, languagesFa, skills, skillCategoriesFa, projects, projectsFa, linkLabelsFa }));
"""
    raw = subprocess.check_output(["node", "--input-type=module", "-e", node_code], cwd=ROOT, text=True)
    return json.loads(raw)


def x(text):
    return escape(str(text), {'"': "&quot;"})


def link_xml(href, label, style="Link"):
    return f'<text:a xlink:type="simple" xlink:href="{x(href)}" text:style-name="{style}" text:visited-style-name="{style}">{x(label)}</text:a>'


def p(content, style="Body", raw=False):
    inner = content if raw else x(content)
    return f'<text:p text:style-name="{style}">{inner}</text:p>'


def h2(title):
    return f'<text:h text:style-name="SectionHeading" text:outline-level="2">{x(title)}</text:h>'


def bullet_list(items, style="Bullet", list_style="BulletList", rtl=False):
    if not items:
        return ""
    if rtl:
        return "".join(
            f'<text:p text:style-name="RtlBullet"><text:span text:style-name="Muted">•  </text:span>{x(item)}</text:p>'
            for item in items
        )
    rows = "".join(f"<text:list-item>{p(item, style)}</text:list-item>" for item in items)
    return f'<text:list text:style-name="{list_style}">{rows}</text:list>'


def fodt_document(body_xml, *, font_latin="Inter", font_ctl="Vazirmatn", rtl=False, compact=False):
    margin_v = "0.85cm" if compact else ("1.05cm" if rtl else "1.35cm")
    margin_h = "1.15cm" if compact else ("1.35cm" if rtl else "1.5cm")
    body_size = "7.65pt" if compact else ("8.35pt" if rtl else "9.3pt")
    body_lh = "108%" if compact else ("118%" if rtl else "128%")
    bullet_size = "7.35pt" if compact else ("8.05pt" if rtl else "9.0pt")
    bullet_lh = "107%" if compact else ("116%" if rtl else "126%")
    name_size = "15.5pt" if compact else ("18.5pt" if rtl else "20pt")
    role_size = "9pt" if compact else ("10.2pt" if rtl else "10.8pt")
    sub_size = "7.5pt" if compact else ("8.2pt" if rtl else "9pt")
    h2_size = "7.9pt" if compact else ("8.7pt" if rtl else "9.3pt")
    h2_top = "0.16cm" if compact else ("0.24cm" if rtl else "0.34cm")
    h2_bot = "0.06cm" if compact else ("0.10cm" if rtl else "0.14cm")
    item_top = "0.08cm" if compact else ("0.12cm" if rtl else "0.18cm")
    item_size = "8.1pt" if compact else ("9.0pt" if rtl else "9.8pt")
    stack_size = "7.1pt" if compact else ("7.7pt" if rtl else "8.4pt")
    contact_size = "7.2pt" if compact else ("7.9pt" if rtl else "8.6pt")
    writing = "rl-tb" if rtl else "lr-tb"
    align = "right" if rtl else "left"
    bullet_margin = "0.4cm"
    bullet_pad = "0.22cm"
    bullet_pos_prop = f'fo:margin-right="{bullet_margin}" fo:text-indent="-{bullet_pad}"' if rtl else f'fo:margin-left="{bullet_margin}" fo:text-indent="-{bullet_pad}"'
    tab_stop = f'style:tab-stop-position="{bullet_margin}"'
    border_accent = (
        'fo:border-right="2.5pt solid #0a6cff" fo:padding-left="0.18cm" fo:padding-right="0.22cm"'
        if rtl
        else 'fo:border-left="2.5pt solid #0a6cff" fo:padding-left="0.22cm" fo:padding-right="0.18cm"'
    )
    font_size_attr = lambda s: f'fo:font-size="{s}" style:font-size-asian="{s}" style:font-size-complex="{s}"'
    font_name_attr = f'style:font-name="{font_ctl if rtl else font_latin}" style:font-name-complex="{font_ctl}"'
    weight_bold = 'fo:font-weight="bold" style:font-weight-asian="bold" style:font-weight-complex="bold"'
    weight_normal = 'fo:font-weight="normal" style:font-weight-asian="normal" style:font-weight-complex="normal"'

    # RTL bullets use right-side alignment cleanly.
    list_levels = f'''
      <text:list-style style:name="BulletList">
        <text:list-level-style-bullet text:level="1" text:bullet-char="•">
          <style:list-level-properties text:list-level-position-and-space-mode="label-alignment">
            <style:list-level-label-alignment text:label-followed-by="space" fo:text-indent="-0.22cm" fo:margin-left="0.38cm"/>
          </style:list-level-properties>
          <style:text-properties fo:color="#4a4a50" {font_size_attr(bullet_size)}/>
        </text:list-level-style-bullet>
      </text:list-style>'''
    if rtl:
        list_levels = f'''
      <text:list-style style:name="BulletList">
        <text:list-level-style-bullet text:level="1" text:bullet-char="•">
          <style:list-level-properties text:space-before="0.05cm" text:min-label-width="0.24cm"/>
          <style:text-properties fo:color="#4a4a50" {font_size_attr(bullet_size)}/>
        </text:list-level-style-bullet>
      </text:list-style>'''

    return f'''<?xml version="1.0" encoding="UTF-8"?>
<office:document
  xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
  xmlns:xlink="http://www.w3.org/1999/xlink"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.3"
  office:mimetype="application/vnd.oasis.opendocument.text">
  <office:font-face-decls>
    <style:font-face style:name="Inter" svg:font-family="Inter" style:font-family-generic="swiss"/>
    <style:font-face style:name="Vazirmatn" svg:font-family="Vazirmatn" style:font-family-generic="swiss"/>
  </office:font-face-decls>
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:hyphenate="false"/>
      <style:text-properties {font_name_attr} {font_size_attr(body_size)} fo:color="#1d1d1f"/>
    </style:default-style>
    <style:style style:name="Link" style:family="text">
      <style:text-properties fo:color="#0a58ca" style:text-underline-style="none"/>
    </style:style>
    <style:style style:name="Muted" style:family="text">
      <style:text-properties fo:color="#5a5a63" {weight_normal} {font_size_attr(sub_size)}/>
    </style:style>
    <style:style style:name="SmallLink" style:family="text">
      <style:text-properties fo:color="#0a58ca" style:text-underline-style="none" {weight_normal} {font_size_attr(stack_size)}/>
    </style:style>
    <style:style style:name="Bold" style:family="text">
      <style:text-properties {weight_bold} fo:color="#1d1d1f"/>
    </style:style>
  </office:styles>
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties
        fo:page-width="21cm" fo:page-height="29.7cm"
        fo:margin-top="{margin_v}" fo:margin-bottom="{margin_v}"
        fo:margin-left="{margin_h}" fo:margin-right="{margin_h}"
        style:writing-mode="{writing}"/>
    </style:page-layout>
    <style:style style:name="Name" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0cm" fo:margin-bottom="0.04cm" fo:line-height="112%"/>
      <style:text-properties {font_name_attr} {font_size_attr(name_size)} {weight_bold} fo:color="#111114"/>
    </style:style>
    <style:style style:name="Role" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0cm" fo:margin-bottom="0.03cm" fo:line-height="118%"/>
      <style:text-properties {font_name_attr} {font_size_attr(role_size)} {weight_bold} fo:color="#0a58ca"/>
    </style:style>
    <style:style style:name="Subtitle" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0cm" fo:margin-bottom="0.06cm" fo:line-height="120%"/>
      <style:text-properties {font_name_attr} {font_size_attr(sub_size)} fo:color="#4a4a50"/>
    </style:style>
    <style:style style:name="ContactLine" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0cm" fo:margin-bottom="0.08cm" fo:line-height="130%" fo:padding-bottom="0.14cm" fo:border-bottom="0.75pt solid #d8d8de"/>
      <style:text-properties {font_name_attr} {font_size_attr(contact_size)} fo:color="#3f3f46"/>
    </style:style>
    <style:style style:name="SectionHeading" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="{h2_top}" fo:margin-bottom="{h2_bot}" fo:padding-bottom="0.04cm" fo:border-bottom="0.9pt solid #0a6cff" fo:keep-with-next="always"/>
      <style:text-properties {font_name_attr} {font_size_attr(h2_size)} {weight_bold} fo:color="#0a58ca" fo:letter-spacing="{'0pt' if rtl else '0.07em'}" fo:text-transform="{'none' if rtl else 'uppercase'}"/>
    </style:style>
    <style:style style:name="Body" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0cm" fo:margin-bottom="{'0.05cm' if compact else '0.08cm'}" fo:line-height="{body_lh}"/>
      <style:text-properties {font_name_attr} {font_size_attr(body_size)} fo:color="#2d2d33"/>
    </style:style>
    <style:style style:name="Workflow" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0.06cm" fo:margin-bottom="0.06cm" fo:line-height="{body_lh}" fo:background-color="#f4f6fa" fo:padding-top="0.07cm" fo:padding-bottom="0.07cm" {border_accent}/>
      <style:text-properties {font_name_attr} {font_size_attr(sub_size)} fo:color="#323238"/>
    </style:style>
    <style:style style:name="ItemHead" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="{item_top}" fo:margin-bottom="0.02cm" fo:line-height="118%" fo:keep-with-next="always"/>
      <style:text-properties {font_name_attr} {font_size_attr(item_size)} {weight_bold} fo:color="#16161a"/>
    </style:style>
    <style:style style:name="Bullet" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0.01cm" fo:margin-bottom="{'0.01cm' if compact else '0.03cm'}" fo:line-height="{bullet_lh}"/>
      <style:text-properties {font_name_attr} {font_size_attr(bullet_size)} fo:color="#323238"/>
    </style:style>
    <style:style style:name="RtlBullet" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="rl-tb" fo:text-align="right" fo:margin-right="0.34cm" fo:text-indent="-0.22cm" fo:margin-top="0.01cm" fo:margin-bottom="0.02cm" fo:line-height="{bullet_lh}"/>
      <style:text-properties {font_name_attr} {font_size_attr(bullet_size)} fo:color="#323238"/>
    </style:style>
    <style:style style:name="Stack" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0.03cm" fo:margin-bottom="{'0.03cm' if compact else '0.07cm'}" fo:line-height="118%"/>
      <style:text-properties {font_name_attr} {font_size_attr(stack_size)} fo:color="#5a5a63"/>
    </style:style>
    <style:style style:name="SkillRow" style:family="paragraph">
      <style:paragraph-properties style:writing-mode="{writing}" fo:text-align="{align}" fo:margin-top="0.01cm" fo:margin-bottom="{'0.02cm' if compact else '0.05cm'}" fo:line-height="{body_lh}"/>
      <style:text-properties {font_name_attr} {font_size_attr(body_size)} fo:color="#2d2d33"/>
    </style:style>
    {list_levels}
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Standard" style:page-layout-name="pm1"/>
  </office:master-styles>
  <office:body>
    <office:text>
{body_xml}
    </office:text>
  </office:body>
</office:document>'''


def build_en_body(data, compact=False):
    pr = data["profile"]
    socials = {s["id"]: s for s in data["socials"]}
    contact_parts = [
        x(pr["location"]),
        link_xml(f'mailto:{pr["email"]}', pr["email"]),
        link_xml(pr["phoneHref"], pr["phone"]),
    ]
    links_line_parts = [
        link_xml(pr["website"], "srezadev.ir"),
        link_xml(socials["github"]["href"], "github.com/Rezaabdollahi7"),
        link_xml(socials["linkedin"]["href"], "linkedin.com/in/rezaabdollahi7"),
    ]

    parts = [
        p(pr["name"], "Name"),
        p(pr["role"], "Role"),
        p(pr["subtitle"], "Subtitle"),
        p("  ·  ".join(contact_parts) + "<text:line-break/>" + "  ·  ".join(links_line_parts), "ContactLine", raw=True),
        h2("Summary"),
        p(f'{pr["summary"][0]} {pr["summary"][1]}' if not compact else pr["summary"][0]),
        p(pr["aiWorkflow"], "Workflow"),
        h2("Experience"),
    ]

    for exp in data["experience"]:
        title = f'{x(exp["role"])} — {x(exp["company"])}'
        if exp.get("status"):
            title += f' <text:span text:style-name="Muted">({x(exp["status"])})</text:span>'
        if exp.get("companyUrl"):
            host = exp["companyUrl"].replace("https://", "").replace("http://", "")
            title += f'  {link_xml(exp["companyUrl"], host, "SmallLink")}'
        if exp.get("dates"):
            title += f'  <text:span text:style-name="Muted">·  {x(exp["dates"])}</text:span>'
        parts.append(p(title, "ItemHead", raw=True))
        if not compact:
            parts.append(p(exp["summary"], "Body"))
        bullets = exp.get("bullets", [])
        if bullets:
            parts.append(bullet_list(bullets[:1] if compact else bullets))

    parts.append(h2("Projects"))
    for proj in data["projects"]:
        title = f'{x(proj["title"])} <text:span text:style-name="Muted">· {x(proj.get("role") or proj["kind"])}</text:span>'
        if proj.get("links"):
            first = proj["links"][0]
            label = first["href"].replace("https://", "").replace("http://", "")
            title += f'  {link_xml(first["href"], label, "SmallLink")}'
        timeline = proj.get("timeline") or proj["year"]
        title += f'  <text:span text:style-name="Muted">·  {x(timeline)}</text:span>'
        parts.append(p(title, "ItemHead", raw=True))
        summary_text = f'{pr["proof"]["dofixoSummary"]}. {proj["summary"]}' if proj["id"] == "dofixo" else proj["summary"]
        parts.append(p(summary_text, "Body"))
        if compact:
            # Keep compact variant strictly 1 page with the strongest technical bullet per key project.
            if proj["id"] in ("dofixo", "youtube-learner", "finora", "assessment"):
                parts.append(bullet_list(proj["highlights"][:1]))
        else:
            parts.append(bullet_list(proj["highlights"][:2]))
        parts.append(p(f'Tech Stack: {" · ".join(proj["stack"])}', "Stack"))

    parts.append(h2("Skills"))
    for group in data["skills"]:
        parts.append(
            p(
                f'<text:span text:style-name="Bold">{x(group["category"])}:</text:span> {x(", ".join(group["items"]))}',
                "SkillRow",
                raw=True,
            )
        )

    parts.append(h2("Education"))
    grad = f' · {x(pr["graduationYear"])}' if pr.get("graduationYear") else ""
    parts.append(
        p(
            f'<text:span text:style-name="Bold">{x(pr["education"])}</text:span>{grad} — {x(pr["university"])}',
            "Body",
            raw=True,
        )
    )

    parts.append(h2("Languages"))
    langs = [f'{l["language"]} ({l["level"]})' if l.get("level") else l["language"] for l in data["languages"]]
    parts.append(p("  ·  ".join(langs), "Body"))
    return "\n".join(parts)


def build_fa_body(data):
    pr = {**data["profile"], **data["profileFa"]}
    socials = {s["id"]: s for s in data["socials"]}
    contact_parts = [
        x(pr["location"]),
        link_xml(f'mailto:{pr["email"]}', pr["email"]),
        link_xml(pr["phoneHref"], f'\u2066{pr["phone"]}\u2069'),
    ]
    links_line_parts = [
        link_xml(pr["website"], "srezadev.ir"),
        link_xml(socials["github"]["href"], "github.com/Rezaabdollahi7"),
        link_xml(socials["linkedin"]["href"], "linkedin.com/in/rezaabdollahi7"),
    ]

    parts = [
        p(pr["name"], "Name"),
        p(pr["role"], "Role"),
        p(pr["subtitle"], "Subtitle"),
        p("  ·  ".join(contact_parts) + "<text:line-break/>" + "  ·  ".join(links_line_parts), "ContactLine", raw=True),
        h2("خلاصه"),
        p(f'{pr["summary"][0]} {pr["summary"][1]}'),
        p(pr["aiWorkflow"], "Workflow"),
        h2("تجربه کاری"),
    ]

    for exp in data["experience"]:
        fa = data["experienceFa"].get(exp["id"], {})
        e = {**exp, **fa}
        title = f'{x(e["role"])} — {x(e["company"])}'
        if e.get("status"):
            title += f' <text:span text:style-name="Muted">({x(e["status"])})</text:span>'
        if e.get("companyUrl"):
            host = e["companyUrl"].replace("https://", "").replace("http://", "")
            title += f'  {link_xml(e["companyUrl"], host, "SmallLink")}'
        if e.get("dates"):
            title += f'  <text:span text:style-name="Muted">·  {x(e["dates"])}</text:span>'
        parts.append(p(title, "ItemHead", raw=True))
        parts.append(p(e["summary"], "Body"))
        if e.get("bullets"):
            parts.append(bullet_list(e["bullets"], rtl=True))

    parts.append(h2("پروژه‌ها"))
    for proj in data["projects"]:
        fa = data["projectsFa"].get(proj["id"], {})
        p_loc = {**proj, **fa}
        title = f'{x(p_loc["title"])} <text:span text:style-name="Muted">· {x(p_loc.get("role") or p_loc["kind"])}</text:span>'
        if proj.get("links"):
            first = proj["links"][0]
            label = first["href"].replace("https://", "").replace("http://", "")
            title += f'  {link_xml(first["href"], label, "SmallLink")}'
        timeline = p_loc.get("timeline") or proj["year"]
        title += f'  <text:span text:style-name="Muted">·  {x(timeline)}</text:span>'
        parts.append(p(title, "ItemHead", raw=True))
        summary_text = f'{pr["proof"]["dofixoSummary"]}. {p_loc["summary"]}' if proj["id"] == "dofixo" else p_loc["summary"]
        parts.append(p(summary_text, "Body"))
        parts.append(bullet_list(p_loc["highlights"][:2], rtl=True))
        parts.append(p(f'تکنولوژی‌ها: {" · ".join(proj["stack"])}', "Stack"))

    parts.append(h2("مهارت‌ها"))
    cat_fa = data["skillCategoriesFa"]
    for group in data["skills"]:
        parts.append(
            p(
                f'<text:span text:style-name="Bold">{x(cat_fa.get(group["category"], group["category"]))}:</text:span> {x("، ".join(group["items"]))}',
                "SkillRow",
                raw=True,
            )
        )

    parts.append(h2("تحصیلات"))
    grad_fa = f' · {x(pr["graduationYear"])}' if pr.get("graduationYear") else ""
    parts.append(
        p(
            f'<text:span text:style-name="Bold">{x(pr["education"])}</text:span>{grad_fa} — {x(pr["university"])}',
            "Body",
            raw=True,
        )
    )

    parts.append(h2("زبان‌ها"))
    langs = [f'{l["language"]} ({l["level"]})' if l.get("level") else l["language"] for l in data["languagesFa"]]
    parts.append(p("  ·  ".join(langs), "Body"))
    return "\n".join(parts)


def convert(fodt_xml, out_pdf, tmpdir):
    base = os.path.splitext(os.path.basename(out_pdf))[0]
    fodt_path = os.path.join(tmpdir, base + ".fodt")
    with open(fodt_path, "w", encoding="utf-8") as f:
        f.write(fodt_xml)
    lo_profile = os.path.join(tmpdir, "lo-profile")
    res = subprocess.run(
        [
            "libreoffice",
            "--headless",
            f"-env:UserInstallation=file://{lo_profile}",
            "--convert-to",
            "pdf",
            "--outdir",
            OUT_DIR,
            fodt_path,
        ],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        raise RuntimeError(f"LibreOffice failed ({res.returncode}):\n{res.stdout}\n{res.stderr}")
    print(f"[build-resumes] wrote {os.path.relpath(out_pdf, ROOT)}")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    data = load_data()
    tmpdir = tempfile.mkdtemp(prefix="resume-build-")
    try:
        convert(fodt_document(build_en_body(data, compact=False)), os.path.join(OUT_DIR, "reza-abdollahi-resume.pdf"), tmpdir)
        convert(fodt_document(build_en_body(data, compact=True), compact=True), os.path.join(OUT_DIR, "reza-abdollahi-resume-1page.pdf"), tmpdir)
        convert(fodt_document(build_fa_body(data), rtl=True), os.path.join(OUT_DIR, "reza-abdollahi-resume-fa.pdf"), tmpdir)
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


if __name__ == "__main__":
    main()
