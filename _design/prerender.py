#!/usr/bin/env python3
"""Bake the first render of each page into its HTML, so the content is there
without JavaScript (search engines, link previews, slow phones).
Needs google-chrome. Run after build.py."""
import functools
import http.server
import os
import subprocess
import threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['', 'autolog', 'delivery-board', 'design-system', 'side-navigation', 'spi', 'hanomi', 'powerplay', 'boq', 'dpr', 'about', 'work', 'resume', '404.html', 'locked/side-navigation']
MARK = '<div id="dc-root"><!--prerender--></div>'
END = '<script>try{if(localStorage'


def main():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    port = srv.server_address[1]
    for p in PAGES:
        f = os.path.join(ROOT, p) if p.endswith('.html') else os.path.join(ROOT, p, 'index.html')
        src = open(f, encoding='utf-8').read()
        if MARK not in src:
            raise SystemExit('%s: run build.py first' % f)
        url = 'http://127.0.0.1:%d/%s' % (port, p if p.endswith('.html') else (p + '/' if p else ''))
        dom = subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu',
                              '--virtual-time-budget=3000', '--window-size=1440,900', '--dump-dom', url],
                             capture_output=True, text=True, timeout=120).stdout
        a = dom.index('<div id="dc-root">')
        b = dom.index(END, a)
        root = dom[a:b].rstrip()
        assert root.endswith('</div>'), p
        src = src.replace(MARK, root, 1)
        open(f, 'w', encoding='utf-8').write(src)
        print('prerendered /%s' % p, len(root))
    srv.shutdown()


if __name__ == '__main__':
    main()
