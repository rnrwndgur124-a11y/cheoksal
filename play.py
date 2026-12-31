# 구글 플레이에 앱을 올린다. python3 play.py check | python3 play.py up <파일.aab> <버전> <notes.json> <draft|completed>
import json, sys, os, urllib.request, urllib.error
T = os.environ['GTOK']; PK = 'com.tteoksang.kkomageomgaek'; B = 'https://androidpublisher.googleapis.com/'
def call(m, path, body=None, raw=None, up=False):
    d = raw if raw is not None else (json.dumps(body).encode() if body is not None else (b'' if m == 'POST' else None))
    r = urllib.request.Request(B + ('upload/' if up else '') + 'androidpublisher/v3/applications/' + PK + path, data=d, method=m)
    r.add_header('Authorization', 'Bearer ' + T); r.add_header('Content-Type', 'application/octet-stream' if raw is not None else 'application/json')
    try:
        with urllib.request.urlopen(r, timeout=900) as x: t = x.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e: print('실패', m, path.split('/')[-1], e.code, e.read().decode()[:1500]); sys.exit(1)
e = call('POST', '/edits', {})['id']; print('편집 열림')
for t in call('GET', f'/edits/{e}/tracks').get('tracks', []): print(t['track'], [(r.get('name'), r.get('status'), r.get('versionCodes')) for r in t.get('releases', [])])
if sys.argv[1] == 'check': call('DELETE', f'/edits/{e}'); print('연결 확인 끝, 바꾼 것 없음'); sys.exit()
_, _, f, vn, nf, st = sys.argv
b = call('POST', f'/edits/{e}/bundles?uploadType=media', raw=open(f, 'rb').read(), up=True); vc = b['versionCode']; print('파일 올림', vc)
call('PUT', f'/edits/{e}/tracks/production', {'track': 'production', 'releases': [{'name': f'{vc} ({vn})', 'versionCodes': [str(vc)], 'status': st, 'releaseNotes': json.load(open(nf, encoding='utf-8'))}]}); print('프로덕션 출시 적음', st)
call('POST', f'/edits/{e}:commit'); print('심사로 보냄' if st == 'completed' else '초안 저장')
