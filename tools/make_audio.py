"""Records an MP3 of every word in the word books that doesn't have one yet.
Runs on GitHub Actions (see .github/workflows/audio.yml)."""
import asyncio, hashlib, json, os, re, sys, urllib.request

import edge_tts

VOICE = 'zh-CN-XiaoxiaoNeural'
BOOKS = ['jojo']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, 'audio')
INDEX = os.path.join(AUDIO, 'index.json')


def spoken(zh):
    s = re.sub(r'\s*/\s*', '，', zh)
    s = re.sub(r'[a-zA-Z…]+', '', s)
    return s.strip()


NUMZ = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']


def num_zh(n):
    if n <= 10:
        return NUMZ[n]
    t, o = divmod(n, 10)
    return (NUMZ[t] if t > 1 else '') + '十' + NUMZ[o]


def drill_parts():
    out = [num_zh(m) + '月' for m in range(1, 13)]
    out += [num_zh(d) + '号' for d in range(1, 32)]
    out += ['星期' + x for x in '一二三四五六天']
    out += ['早上', '上午', '中午', '下午', '晚上']
    out += [('两' if h == 2 else num_zh(h)) + '点' for h in range(1, 13)]
    out += ['十五分', '半', '四十五分']
    return out


def script_url():
    cfg = open(os.path.join(ROOT, 'config.js'), encoding='utf-8').read()
    m = re.search(r"scriptUrl:\s*'([^']+)'", cfg)
    return m.group(1) if m else None


async def record(text, path):
    for attempt in range(3):
        try:
            await edge_tts.Communicate(text, VOICE, rate='-10%').save(path)
            if os.path.getsize(path) > 0:
                return True
        except Exception as e:
            print('retry', text, e, file=sys.stderr)
            await asyncio.sleep(2 + attempt * 3)
    return False


async def main():
    url = script_url()
    if not url or 'PASTE' in url:
        print('No scriptUrl in config.js'); return
    os.makedirs(AUDIO, exist_ok=True)
    index = json.load(open(INDEX, encoding='utf-8')) if os.path.exists(INDEX) else {}
    todo = {}
    for book in BOOKS:
        with urllib.request.urlopen(url + '?book=' + book, timeout=60) as r:
            data = json.loads(r.read().decode('utf-8'))
        for w in data.get('words', []):
            if w.get('del') == '1':
                continue
            ex = w.get('ex', '')
            texts = [w.get('zh', '')]
            if ex and not re.search(r'[A-Za-z0-9]', ex):
                texts += [ex] + re.findall(r'[^。？！]+[。？！]?', ex)
            for raw in texts:
                t = spoken(raw)
                if t and t not in index:
                    todo[t] = hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
    course = os.path.join(ROOT, 'course.json')
    if os.path.exists(course):
        for u in json.load(open(course, encoding='utf-8')).get('units', []):
            texts = [w['zh'] for w in u.get('words', [])] + [l['zh'] for l in u.get('dialogue', [])]
            texts += [x['zh'] for x in (u.get('grammar') or {}).get('ex', [])] + [x['zh'] for x in u.get('speak', [])]
            for raw in texts:
                t = spoken(raw)
                if t and t not in index:
                    todo[t] = hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
    for raw in drill_parts():
        t = spoken(raw)
        if t and t not in index:
            todo[t] = hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
    print(len(todo), 'new recordings')
    if not todo:
        return
    first_t, first_h = next(iter(todo.items()))
    if not await record(first_t, os.path.join(AUDIO, first_h + '.mp3')):
        sys.exit('The voice service refused the first recording, so stopping early.')
    index[first_t] = first_h
    todo.pop(first_t)
    sem = asyncio.Semaphore(4)

    async def one(t, h):
        async with sem:
            if await record(t, os.path.join(AUDIO, h + '.mp3')):
                index[t] = h

    await asyncio.gather(*(one(t, h) for t, h in todo.items()))
    json.dump(index, open(INDEX, 'w', encoding='utf-8'), ensure_ascii=False, sort_keys=True, indent=0)


asyncio.run(main())
