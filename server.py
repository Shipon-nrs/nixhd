"""Local-only NixHD launcher. Credentials stay in this process."""
import getpass, os, re, webbrowser
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qsl, urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parent
API = 'https://api.themoviedb.org/3/'
ADDRESS = '127.0.0.1:8787'
ENDPOINT = re.compile(r'/tmdb/(?:trending/all/(?:week|day)|discover/(?:tv|movie)|person/[0-9]+/combined_credits|collection/[0-9]+|search/person|search/multi|(?:movie|tv)/[0-9]+(?:/recommendations)?|tv/[0-9]+/season/[0-9]+/episode/[0-9]+)')
FILES = re.compile(r'/(?:|index.html|extras.css|coffee.png|icon.svg|theme.css|discover.css|brand.webp|manrope.woff2|test.html|test.webm|(?:config|catalog|app|search|extras|discover)\.js|style\.css|art/[0-9]+-[01]\.jpg)')

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_HEAD(self):
        self.send_error(405)

    def do_GET(self):
        if self.headers.get('Host') != ADDRESS or self.headers.get('Sec-Fetch-Site') == 'cross-site':
            return self.send_error(403)
        u = urlsplit(self.path)
        if u.path == '/ltc-price':
            try:
                with urlopen('https://api.coinbase.com/v2/prices/LTC-USD/spot', timeout=5) as response:
                    data = response.read(2048)
            except OSError:
                return self.send_error(503)
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(data)
            return
        if FILES.fullmatch(u.path):
            return super().do_GET()
        if re.fullmatch(r'/ratings/tt[0-9]+',u.path):
            api_key = os.getenv('OMDB_API_KEY')
            data = b'{}'
            if api_key:
                try:
                    with urlopen('https://www.omdbapi.com/?'+urlencode({'apikey':api_key,'i':u.path[9:]}),timeout=7) as res:
                        data = res.read()
                except OSError:
                    pass
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            self.send_header('Cache-Control','private,max-age=3600')
            self.end_headers()
            self.wfile.write(data)
            return
        if not credential or not ENDPOINT.fullmatch(u.path):
            return self.send_error(404)
        params = dict(parse_qsl(u.query))
        params.pop('api_key', None)
        headers = {'Accept':'application/json'}
        if re.fullmatch('[0-9a-fA-F]{32}', credential):
            params['api_key'] = credential
        else:
            headers['Authorization'] = 'Bearer ' + credential
        req = Request(API + u.path[6:] + '?' + urlencode(params), headers=headers)
        try:
            with urlopen(req, timeout=18) as response:
                data = response.read()
        except HTTPError as err:
            return self.send_error(err.code)
        except (ValueError, OSError):
            return self.send_error(502)
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control','private,max-age=180')
        self.end_headers()
        self.wfile.write(data)

if __name__ == '__main__':
    os.chdir(ROOT)
    credential = os.getenv('TMDB_TOKEN') or getpass.getpass('TMDB token or key (hidden, Enter for local catalog): ').strip()
    suffix='/' if credential else '/?local'
    with ThreadingHTTPServer(('127.0.0.1',8787),Handler) as server:
        print('Open http://'+ADDRESS+suffix+'  |  Ctrl+C to stop',flush=True)
        if not os.getenv('NIX_NO_BROWSER'):
            webbrowser.open('http://'+ADDRESS+suffix)
        server.serve_forever()
