"""Servidor local do POLITES Vivo — somente 127.0.0.1 (não expõe na rede)."""
import http.server
import os
import socketserver

os.chdir(os.path.dirname(os.path.abspath(__file__)))
PORT = 8089
handler = http.server.SimpleHTTPRequestHandler
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("127.0.0.1", PORT), handler) as httpd:
    print(f"POLITES Vivo em http://127.0.0.1:{PORT}")
    httpd.serve_forever()
