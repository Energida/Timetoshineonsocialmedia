#!/usr/bin/env python3
"""LANGSOM SERVER (Fejltråden 26/12, spærre HJOVSLANGSOM): serverer en mappe som http.server, men index-sele.html sendes som over Idas net —
alt op til HJOVS-skabelonen (<template id="hjovsCss">) med det samme, så en pause, så resten. Appens script kører og tegner Backstage, mens
resten af filen endnu ikke er kommet. Med ?hurtig=1 sendes filen uden pause (prøvens sammenligning); med ?midt=1 ligger pausen midt inde i skabelonens stil (HJOVSMIDT 27/12). Brug: langsom-server.py <mappe> <port> <pause i sekunder>"""
import sys, time, os, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
MAPPE, PORT, PAUSE = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
MAERKE = b'<template id="hjovsCss">'
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        sti = self.path.split('?')[0].split('#')[0]
        if not sti.endswith('/index-sele.html') or 'hurtig=1' in self.path: return super().do_GET()
        data = open(os.path.join(MAPPE, 'index-sele.html'), 'rb').read(); i = data.find(MAERKE)
        if i < 0: i = len(data) // 2
        if 'midt=1' in self.path and i >= 0:   # HJOVSMIDT (27/12): pausen midt inde i skabelonens stil — skabelonen findes, men er kun læst halvt (sådan endte den hurtige side hos GitHub under belastning)
            j = data.find(b'</template>', i); i = data.find(b'\n', (i + j) // 2) + 1 if j > i else i
        self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(data))); self.send_header('Cache-Control', 'no-store'); self.end_headers()
        try:
            self.wfile.write(data[:i]); self.wfile.flush(); time.sleep(PAUSE); self.wfile.write(data[i:]); self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError): pass
ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(H, directory=MAPPE)).serve_forever()
