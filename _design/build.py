#!/usr/bin/env python3
"""Build the live pages from the Portfolio design canvas frames.

Each frame in _design/frames is a canvas page: <helmet> (head), a template with
{{holes}}, and a `class Component extends DCLogic` script. This script turns each
one into a static page that /js/dc-lite.js renders, rewrites the canvas links to
site URLs, and swaps "Screen needed" placeholders for screenshots already on the
site. Run prerender.py afterwards to bake the rendered HTML into each page.

    python3 _design/build.py && python3 _design/prerender.py
"""
import html
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FR = os.path.join(ROOT, '_design', 'frames')
SITE = 'https://sathishudhaya.com'
OG = SITE + '/og-2026d.png'

LINKS = {
    'Home-Workbench-Blue.dc.html': '/',
    'CaseStudy-AutoLog.dc.html': '/autolog/',
    'CaseStudy-DesignSystem.dc.html': '/design-system/',
    'CaseStudy-DeliveryBoard.dc.html': '/delivery-board/',
    'CaseStudy-SideNav.dc.html': '/side-navigation/',
    'CaseStudy-SPI.dc.html': '/spi/',
    'CaseStudy-Hanomi.dc.html': '/hanomi/',
    'Resume.dc.html': '/resume/',
    'Work.dc.html': '/work/',
    'CaseStudy-Powerplay.dc.html': '/powerplay/',
    'CaseStudy-BOQ.dc.html': '/boq/',
    'CaseStudy-DPR.dc.html': '/dpr/',
    'https://sathishudhaya.com/delivery-board/': '/delivery-board/',
    'https://sathishudhaya.com/powerplay/': '/powerplay/',
    'https://sathishudhaya.com/': '/work/',
}

PAGES = [
    # frame, output dir, title, description
    # Home ('/') is hand-written in index.html since 2026-12-15; not built from a frame.
    ('CaseStudy-AutoLog.dc.html', 'autolog', 'AutoLog case study · Sathish Udhayakumar',
     'An AI tool only the support team could run. I redesigned it so customers run it themselves, and a person checks every AI result.'),
    ('CaseStudy-DeliveryBoard.dc.html', 'delivery-board', 'Delivery Board case study · Sathish Udhayakumar',
     'Site teams used two pages for the same deliveries, and neither showed what a delivery carried. I put them on one page and linked every delivery to its materials.'),
    ('CaseStudy-DesignSystem.dc.html', 'design-system', 'Krane Design System case study · Sathish Udhayakumar',
     'Krane’s first design tokens, component library and governance. Every new screen is still built on it after handoff.'),
    ('CaseStudy-SideNav.dc.html', 'side-navigation', 'Side navigation case study · Sathish Udhayakumar',
     'A 21-row menu plus a top bar became 6 items in 2 small groups, with the project on top. The top bar is gone.'),
    ('CaseStudy-SPI.dc.html', 'spi', 'SPI Service app case study · Sathish Udhayakumar',
     'A mobile app where the customer, the service engineer and accounts all work on the same ticket, from the shop floor to a paid bill.'),
    ('CaseStudy-Hanomi.dc.html', 'hanomi', 'Hanomi case study · Sathish Udhayakumar',
     'A home page for Hanomi, an AI tool that turns 3D CAD models into 2D engineering drawings: show the drawing, not the pitch.'),
    ('Work.dc.html', 'work', 'All work · Sathish Udhayakumar',
     'Case studies by Sathish Udhayakumar, Senior Product Designer: AutoLog, Delivery Board, Design System, Side navigation, SPI Service, Hanomi and Powerplay.'),
    ('CaseStudy-Powerplay.dc.html', 'powerplay', 'Powerplay case study · Sathish Udhayakumar',
     'Three and a half years designing site and office tools for construction companies across India, including a field app for people new to apps.'),
    ('CaseStudy-BOQ.dc.html', 'boq', 'Bill of Quantities case study · Sathish Udhayakumar',
     'A Powerplay feature that compares what a project spent with what it budgeted. From research to tested design in two sprints.'),
    ('CaseStudy-DPR.dc.html', 'dpr', 'Daily Progress Report case study · Sathish Udhayakumar',
     'A heuristic review found six problems in Powerplay’s daily site report. I designed a fix for each one in 15 days.'),
    ('Locked-SideNav.dc.html', 'locked/side-navigation', 'Side navigation case study (locked) · Sathish Udhayakumar', 'This case study is locked. Enter the passcode to read it.'),
    ('NotFound.dc.html', '404.html', 'Page not found · Sathish Udhayakumar', 'This page has moved.'),
    ('Resume.dc.html', 'resume', 'Resume · Sathish Udhayakumar',
     'Resume of Sathish Udhayakumar, Senior Product Designer. I design simple products for complex work: AI tools, web and mobile apps, and design systems.'),
]

# "Screen needed" placeholders → screenshots already on the live site.
# key = placeholder title (<b class="pht">), value = (kind, [(src, alt), ...]) or None to drop it.
SHOTS = {
    'Cover: the review screen': ('wide', [('/autolog/proto/Check.webp', 'AutoLog review: a flagged record, Anchor rods, open beside the spec page it came from, with grade choices and a Mark ready button.')]),
    'Version 1: the old tool': None,
    'Read: the AI says what it found in each file': ('wide', [('/autolog/img/al-4-unreadable.webp', 'KAI says it could not read six scanned pages and offers two ways forward: read the scans, or add the items by hand.')]),
    'Set up: one of the 3 questions': ('wide', [('/autolog/img/al-s-setup.webp', 'AutoLog setup: KAI asks three questions with choices before it builds the logs.')]),
    'Review: an item beside its spec page': ('wide', [('/autolog/img/al-s-results.webp', 'AutoLog results grouped by spec section, with a confidence bar, a flag reason and a status for each record.')]),
    'Linking: submittal to material': ('wide', [('/autolog/img/al-s-links.webp', 'Submittals log with links suggested by AutoLog, and one submittal linked to its material and schedule activity, each link with Undo.')]),
    'The final list: procurement log in the project': None,
    'Cover: one ticket, three roles': ('phone', [
        ('/spi/img/c-tk.webp', 'Customer tracks ticket 1000018 with the engineer and visit time.'),
        ('/spi/img/e-visit.webp', 'Engineer opens the same ticket at the visit.'),
        ('/spi/img/a-bill.webp', 'Accounts sends the bill for the same ticket.')]),
    'Report: scan the machine': ('phone', [
        ('/spi/img/c-scan.webp', 'Scan screen with a QR frame over the machine’s code.'),
        ('/spi/img/c-mach.webp', 'Machine details with a warranty-expired banner and Report a fault.'),
        ('/spi/img/c-new.webp', 'Report a fault with quick choices, a note and photos.')]),
    'Fix: faults and spares at the machine': ('phone', [
        ('/spi/img/e-diag.webp', 'A list of faults with checkboxes.'),
        ('/spi/img/e-spare.webp', 'Spares with plus and minus counters.'),
        ('/spi/img/e-review.webp', 'Review of faults and spares before marking the job done.')]),
    'Bill: the job arrives priced': ('phone', [
        ('/spi/img/a-bill.webp', 'Accounts: priced lines from the engineer, invoice number and Send.'),
        ('/spi/img/c-bills.webp', 'Customer bills with days left, red when 3 or fewer.'),
        ('/spi/img/c-bill.webp', 'Bill details with lines, total and how to pay.')]),
    # Side navigation has no screenshots on the live site yet: hide these until real ones exist.
    'Cover: the old menu and the new one': None,
    'The company menu and a project menu': None,
    'Views as tabs': None,
    'The collapsed menu': None,
}

SIZES = {}
try:
    from PIL import Image
except ImportError:  # sizes are optional
    Image = None

SHOT_CSS = (".wb .capx{margin-top:8px}"
            "@media (max-width:480px){.wb .clk{display:none}.wb .hl b,.wb .hn{white-space:nowrap}}"
            ".wb .shot img{display:block;width:100%;height:auto;border-radius:var(--r-md);border:0.5px solid var(--line);background:var(--sf)}"
            ".wb .shot.phones{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:16px}"
            ".wb .shot.phones img{border-radius:var(--r-lg)}"
            "@media (max-width:600px){.wb .shot.phones{gap:8px}.wb .shot.phones img{border-radius:var(--r-md)}}")


def size(src):
    if Image is None:
        return ''
    p = os.path.join(ROOT, src.lstrip('/'))
    if p not in SIZES:
        w, h = Image.open(p).size
        SIZES[p] = ' width="%d" height="%d"' % (w, h)
    return SIZES[p]


def shots(body):
    def rep(m):
        cls, inner = (m.group(1) or "").strip(), m.group(2)
        t = re.search(r'<b class="pht">(.*?)</b>', inner)
        title = html.unescape(t.group(1)) if t else ''
        if title not in SHOTS:
            raise SystemExit('No screenshot mapping for placeholder: %r' % title)
        spec = SHOTS[title]
        if spec is None:
            return ''
        kind, imgs = spec
        extra = ' cover' if 'cover' in cls else ''
        tags = ''.join('<img src="%s" alt="%s"%s loading="%s" decoding="async">' % (
            s, html.escape(a, quote=True), size(s), 'eager' if extra else 'lazy') for s, a in imgs)
        if kind == 'phone':
            return '<figure class="pic shot phones%s" style="--n:%d">%s</figure>' % (extra, len(imgs), tags)
        return '<figure class="pic shot%s">%s</figure>' % (extra, tags)
    return re.sub(r'<figure class="pic ph( ?cover)? ?">(.*?)</div></figure>', rep, body, flags=re.S)


def links(s):
    for a, b in LINKS.items():
        s = s.replace('href="%s"' % a, 'href="%s"' % b)
    return s


def page(frame, out, title, desc):
    src = open(os.path.join(FR, frame), encoding='utf-8').read()
    helmet = re.search(r'<helmet>(.*?)</helmet>', src, re.S).group(1)
    tpl = src[src.index('</helmet>') + len('</helmet>'):src.index('<script type="text/x-dc"')]
    tpl = tpl.strip()
    if tpl.endswith('</x-dc>'):
        tpl = tpl[:-len('</x-dc>')].rstrip()
    script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S).group(1)

    # Frame-relative asset paths → site paths
    tpl = tpl.replace('src="assets/hanomi/', 'src="/hanomi/img/')
    tpl = tpl.replace('src="assets/sidenav/', 'src="/side-navigation/img/')
    tpl = tpl.replace('src="assets/ds/', 'src="/design-system/img/')
    tpl = tpl.replace('href="assets/ds/', 'href="/design-system/img/')
    tpl = tpl.replace('src="assets/db/', 'src="/delivery-board/img/')
    tpl = tpl.replace('href="assets/db/', 'href="/delivery-board/img/')
    # The cursor follower is moved by script; keep re-renders from resetting its class and style.
    tpl = tpl.replace('<div class="cfol" aria-hidden="true">', '<div class="cfol" aria-hidden="true" data-keep>')
    # Theme: Auto (sunrise/sunset) · Light · Dark, shared with Home through /js/theme.js.
    # The old two-way toggle opens the same menu as Home; the icon shows the current choice.
    tpl = tpl.replace('<button class="htog" onClick="{{flip}}" aria-label="Switch light and dark"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2v20a10 10 0 0 0 0-20z" fill="currentColor"/></svg></button>',
                      '<button class="htog" type="button" onClick="{{flip}}" aria-haspopup="menu" aria-expanded="false" aria-label="Theme: {{themeName}}">'
                      '<svg class="ic ic-a" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"/></svg>'
                      '<svg class="ic ic-l" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
                      '<svg class="ic ic-d" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></button>')
    script = script.replace("flip: () => { const l = !this.state.light; try { localStorage.setItem('wb-theme', l ? 'light' : 'dark'); } catch (e) {} this.setState({ light: l }); }",
                            "themeName: window.siteTheme ? siteTheme.name() : 'Auto', flip: (e) => { if (window.siteTheme) siteTheme.menu(e.target.closest('.htog')); }")
    script = script.replace("if (e.key === 'wb-theme') this.setState({ light: e.newValue === 'light' });",
                            "if (e.key === 'wb-theme') this.setState({ light: window.siteTheme ? siteTheme.apply() === 'light' : e.newValue === 'light' });")
    script = script.replace("localStorage.getItem('wb-theme') === 'light'", "(window.siteTheme ? siteTheme.apply() === 'light' : localStorage.getItem('wb-theme') === 'light')")
    helmet = helmet.replace('</style>', '.wb .htog .ic{display:none}[data-pref=auto] .wb .htog .ic-a,[data-pref=light] .wb .htog .ic-l,[data-pref=dark] .wb .htog .ic-d{display:block}</style>', 1)
    # The name in the header always goes Home (Home and Work frames have it as plain text).
    if '<div class="hl"><b>Sathish Udhayakumar</b>' in tpl:
        tpl = tpl.replace('<div class="hl"><b>Sathish Udhayakumar</b>', '<div class="hl"><a class="hn" href="/" aria-label="Home">Sathish Udhayakumar</a>', 1)
        helmet = helmet.replace('</style>', '.wb .hn{font-size:13px;line-height:20px;font-weight:500;white-space:nowrap;color:var(--ink);text-decoration:none;transition:color var(--t1) var(--es)}.wb .hn:hover{color:var(--acl)}</style>', 1)
    # Footer: Resume is a page on this site, so no outside-link arrow.
    tpl = re.sub(r'(<a href="Resume\.dc\.html">Resume)<svg class="ext"[^>]*>.*?</svg>', '\\1', tpl)
    # "hover to pause" only where people can hover.
    tpl = tpl.replace('<span class="mi" style="margin-left:8px">Live demos · hover to pause</span>', '<span class="mi hvo" style="margin-left:8px">Live demos · hover to pause</span>')
    helmet = helmet.replace('</style>', '@media (hover:none),(max-width:600px){.wb .hvo{display:none}}.wb footer a{white-space:nowrap}@media (max-width:480px){.wb .hbar{padding:0 16px;gap:8px}.wb .hr{gap:10px}.wb .hr a{letter-spacing:0.02em}.wb .hn{overflow:hidden;text-overflow:ellipsis}}@media (max-width:400px){.wb .hr{gap:8px}.wb .hr a{letter-spacing:0}}</style>', 1)
    # Same role line as the other Krane case studies.
    tpl = tpl.replace('<dd>Senior Product Designer, start to finish</dd>', '<dd>The only designer, end to end</dd>')
    # Locked case studies: say so before anyone hovers or clicks.
    LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
    tpl = tpl.replace('<span class="met num">21 rows → 6 items</span>', '<span class="met lkp">' + LOCK + 'Passcode</span><span class="met num">21 rows → 6 items</span>')
    tpl = tpl.replace('<span class="nxt">Side navigation', '<span class="nxt">Side navigation <span class="lkn">' + LOCK + 'Passcode</span>')
    tpl = tpl.replace('<article class="row dc"><div class="stg"><button class="ctl" onClick="{{pz5}}"', '<article class="row dc lk"><div class="stg"><span class="lko" aria-hidden="true">' + LOCK + 'Passcode</span><button class="ctl" onClick="{{pz5}}"')
    helmet = helmet.replace('</style>', '.wb .row.lk .stg>.xn{filter:blur(8px);opacity:.7;transition:filter var(--t3) var(--es),opacity var(--t3) var(--es)}.wb .row.lk:hover .stg>.xn,.wb .row.lk:focus-within .stg>.xn{filter:none;opacity:1}.wb .lko{position:absolute;z-index:2;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:var(--r-pill);background:var(--bg);box-shadow:0 0 0 0.5px var(--line2);font-size:13px;line-height:20px;font-weight:500;color:var(--ink);pointer-events:none;transition:opacity var(--t2) var(--es)}.wb .lko svg{width:14px;height:14px}.wb .row.lk:hover .lko,.wb .row.lk:focus-within .lko{opacity:0}</style>', 1)
    helmet = helmet.replace('</style>', '.wb .lkp{display:inline-flex;align-items:center;gap:4px}.wb .lkp svg{width:12px;height:12px}.wb .lkn{display:inline-flex;align-items:center;gap:4px;font-size:11px;line-height:16px;font-weight:400;color:var(--faint);margin:0 4px 0 8px}.wb .lkn svg{width:12px;height:12px}@media (max-width:600px){.wb .lkp{display:none}}</style>', 1)
    # "Work" in the header, breadcrumb and table of contents opens the All work page.
    for a, b in [('<a href="Home-Workbench-Blue.dc.html">/Work</a>', '<a href="Work.dc.html">/Work</a>'),
                 ('<a href="#work">/Work</a>', '<a href="Work.dc.html">/Work</a>'),
                 ('<a href="Home-Workbench-Blue.dc.html">Work</a>', '<a href="Work.dc.html">Work</a>'),
                 ('<a class="tt" href="Home-Workbench-Blue.dc.html">', '<a class="tt" href="Work.dc.html">')]:
        tpl = tpl.replace(a, b)
    tpl = links(shots(tpl))
    # Site-specific copy changes
    if frame == 'Home-Workbench-Blue.dc.html':
        # The hero button downloads the PDF; the header link opens the resume page.
        helmet = helmet.replace('</style>', '@media (max-width:600px){.wb .btn{white-space:nowrap;padding:0 12px}.wb .tl{flex-direction:column;gap:8px}.wb .tl li+li::before{display:none}.wb .stg .al{zoom:.7}.wb .stg .db{zoom:.64}.wb .stg .ds{zoom:.85}}</style>', 1)
        tpl = tpl.replace('<a class="btn pri" href="/resume/"', '<a class="btn pri" href="/Sathish-Udhayakumar-Resume.pdf" download')
    if frame == 'CaseStudy-DeliveryBoard.dc.html':
        helmet = helmet.replace('</style>', '.wb .csb>.shot+.p,.wb .csb>.capx+.p,.wb .csb>.ctab+.p{margin-top:24px}.wb .csb>.h3n{margin-top:40px}.wb .csb>.h3n+.bl,.wb .csb>.h3n+.ctab{margin-top:16px}.wb .csb>.oc2+.nda{margin-top:12px}.wb .csb>.ctab+.shot{margin-top:24px}.wb .ctab td:first-child{width:30%}</style>', 1)
    if frame == 'Work.dc.html':
        helmet = helmet.replace('</style>', '.wb .wkh{align-items:flex-start;text-align:left;padding:64px 32px 32px;gap:8px}.wb .stg.wimg img{display:block;max-width:88%;max-height:86%;width:auto;height:auto;border-radius:var(--r-md);box-shadow:0 0 0 0.5px var(--line2)}.wb .stg.wimg.trio{gap:16px}.wb .stg.wimg.trio img{max-width:26%}.wb .row.dc>.capt:first-child{padding-top:4px}@media (max-width:600px){.wb .stg .al,.wb .stg .xs{zoom:.7}.wb .stg .db,.wb .stg .xh{zoom:.64}.wb .stg .ds,.wb .stg .xn{zoom:.85}.wb .stg .xp{zoom:1}.wb .wkh{padding:48px 20px 24px}}</style>', 1)
    if frame == 'Resume.dc.html':
        # Keep the phone number in the PDF only, not on a crawlable page.
        # The PDF keeps the phone number: write a print-only copy for _design/resume_pdf.js.
        os.makedirs(os.path.join(ROOT, '_design', 'out'), exist_ok=True)
        with open(os.path.join(ROOT, '_design', 'out', 'resume-print.html'), 'w', encoding='utf-8') as f:
            f.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Resume</title>' + helmet + '</head><body><div id="dc-root"></div><template id="dc-tpl">' + tpl.replace('href="/', 'href="' + SITE + '/') + '</template><script src="/js/morphdom.min.js"></script><script src="/js/dc-lite.js"></script><script>' + script + "dcMount(Component, 'dc-tpl', 'dc-root');</script></body></html>")
        tpl = re.sub(r'<li>\+91[^<]*</li>', '', tpl)
        # On phones the fixed A4 sheet becomes a fluid page (print keeps A4).
        helmet = helmet.replace('</style>', '@media screen and (max-width:840px){.wb .rpage{padding:24px 16px 48px}.rs{width:100%!important;height:auto!important;padding:24px 20px!important}.rs .job header{flex-wrap:wrap;row-gap:0}.rs .job header .when{margin-left:0;width:100%}.rs .rows li{flex-direction:column;gap:0}.rs .kv{grid-template-columns:80px minmax(0,1fr)}}</style>', 1)
    tpl = tpl.replace('<a href="/delivery-board/" target="_blank"', '<a href="/delivery-board/"')
    tpl = tpl.replace('<a href="/powerplay/" target="_blank"', '<a href="/powerplay/"')

    # Body background follows the theme so overscroll never flashes black on light.
    helmet = helmet.replace('body{margin:0;background:#000}', 'body{margin:0;background:#0a0a0a}body:has(.wb.light){background:#fff}')
    helmet = helmet.replace('</style>', SHOT_CSS + '</style>', 1)
    url = SITE + '/' + (out + '/' if out else '')
    head = '\n'.join([
        '<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        '<title>%s</title>' % html.escape(title),
        '<meta name="description" content="%s">' % html.escape(desc, quote=True),
        '<link rel="canonical" href="%s">' % url,
        '<meta property="og:type" content="website">',
        '<meta property="og:url" content="%s">' % url,
        '<meta property="og:title" content="%s">' % html.escape(title, quote=True),
        '<meta property="og:description" content="%s">' % html.escape(desc, quote=True),
        '<meta property="og:image" content="%s">' % OG,
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="color-scheme" content="dark light">',
        '<script src="/js/theme.js"></script>',
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
        '<link rel="icon" href="/favicon-32.png" sizes="32x32">',
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
        helmet.strip(), '</head>', '<body>'])
    body = '\n'.join([
        '<div id="dc-root"><!--prerender--></div>',
        # Apply the saved theme before first paint of the prerendered page.
        '<script>try{var w=document.querySelector("#dc-root .wb");if(w)w.classList.toggle("light",window.siteTheme?siteTheme.apply()==="light":localStorage.getItem("wb-theme")==="light")}catch(e){}</script>',
        '<template id="dc-tpl">', tpl, '</template>',
        '<script src="/js/morphdom.min.js"></script>',
        '<script src="/js/dc-lite.js"></script>',
        '<script>', script.strip(), "dcMount(Component, 'dc-tpl', 'dc-root');", '</script>',
        '</body>', '</html>', ''])
    if out.startswith('locked/'):
        head = head.replace('<link rel="canonical" href="%s">' % url, '<meta name="robots" content="noindex">')
        head = head.replace('</head>', '<script>if(location.search.indexOf("wrong=1")>-1)document.documentElement.classList.add("lkw")</script>\n</head>') if '</head>' in head else head
    if out.endswith('.html'):
        head = head.replace('<link rel="canonical" href="%s">' % url, '<meta name="robots" content="noindex">')
        fpath = os.path.join(ROOT, out)
    else:
        d = os.path.join(ROOT, out)
        os.makedirs(d, exist_ok=True)
        fpath = os.path.join(d, 'index.html')
    with open(fpath, 'w', encoding='utf-8') as f:
        f.write(head + '\n' + body)
    left = re.findall(r'href="[A-Za-z-]+\.dc\.html"', tpl)
    if left:
        raise SystemExit('%s: unmapped canvas links %s' % (frame, left))
    print('built', '/' + out, len(head) + len(body))


if __name__ == '__main__':
    for p in PAGES:
        page(*p)
