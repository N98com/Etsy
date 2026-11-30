"""Shop policies (refund, shipping, terms, contact, privacy) in all languages.

python3 tools/legal/build.py
  -> out/policies.json        all bodies per policy and language
  -> out/shopify-en.json      English bodies for {action:'policies'} (shopPolicyUpdate)
  -> ../i18n/shopify/policies-tr.json   translations for the default shopify-translate route

"Last updated" is automatic: dates.json keeps a fingerprint of every policy (all languages).
When the text of a policy changes, its date becomes today. Never edit the dates by hand.
Pass --date YYYY-MM-DD to stamp changed policies with another day (e.g. when backfilling)."""
import datetime, hashlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from policies_en import P as EN
from policies_nl_de import P as NLDE
from policies_fr import P as FR
from policies_svnb import P as SVNB
from policies_plit import P as PLIT
from contact import C as CONTACT
from privacy import C as PRIVACY

LANGS = ['en', 'nl', 'de', 'fr', 'sv', 'nb', 'pl', 'it']
IDS = {  # Shopify ShopPolicy ids ({action:'policy_ids'})
    'REFUND_POLICY': 'gid://shopify/ShopPolicy/61417357695',
    'SHIPPING_POLICY': 'gid://shopify/ShopPolicy/61417390463',
    'TERMS_OF_SERVICE': 'gid://shopify/ShopPolicy/61417423231',
    'CONTACT_INFORMATION': 'gid://shopify/ShopPolicy/61676093823',
    'PRIVACY_POLICY': 'gid://shopify/ShopPolicy/59093549439',
}
P = {**EN, **NLDE, **FR, **SVNB, **PLIT}
for l in LANGS:
    P[l] = {**P[l], 'CONTACT_INFORMATION': CONTACT[l], 'PRIVACY_POLICY': PRIVACY[l]}

MONTHS = {
    'en': 'January February March April May June July August September October November December',
    'nl': 'januari februari maart april mei juni juli augustus september oktober november december',
    'de': 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',
    'fr': 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre',
    'sv': 'januari februari mars april maj juni juli augusti september oktober november december',
    'nb': 'januar februar mars april mai juni juli august september oktober november desember',
    'pl': 'stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia',
    'it': 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre',
}
def stamp(l, d):
    m = MONTHS[l].split()[d.month - 1]
    return {'en': f'Last updated: {d.day} {m} {d.year}', 'nl': f'Laatst bijgewerkt: {d.day} {m} {d.year}',
            'de': f'Zuletzt aktualisiert: {d.day}. {m} {d.year}', 'fr': f'Dernière mise à jour : {d.day} {m} {d.year}',
            'sv': f'Senast uppdaterad: {d.day} {m} {d.year}', 'nb': f'Sist oppdatert: {d.day}. {m} {d.year}',
            'pl': f'Ostatnia aktualizacja: {d.day} {m} {d.year}', 'it': f'Ultimo aggiornamento: {d.day} {m} {d.year}'}[l]

today = datetime.date.today()
if '--date' in sys.argv:
    today = datetime.date.fromisoformat(sys.argv[sys.argv.index('--date') + 1])
dates_path = os.path.join(HERE, 'dates.json')
dates = json.load(open(dates_path)) if os.path.exists(dates_path) else {}

out, changed = {}, []
for k in IDS:
    for l in LANGS:
        v = P[l][k]
        assert '—' not in v and '–' not in v, (l, k, 'dash')
        tags = re.findall(r'<(/?)(h2|p|a|em|strong)\b', v)
        assert tags.count(('', 'p')) == tags.count(('/', 'p')), (l, k)
        assert re.findall(r'<(h2|p)\b', v) == re.findall(r'<(h2|p)\b', P['en'][k]), (l, k, 'structure')
    fp = hashlib.sha256(json.dumps([P[l][k] for l in LANGS], ensure_ascii=False).encode()).hexdigest()
    if dates.get(k, {}).get('fp') != fp:
        dates[k] = {'fp': fp, 'date': today.isoformat()}
        changed.append(k)
    d = datetime.date.fromisoformat(dates[k]['date'])
    for l in LANGS:
        out.setdefault(k, {})[l] = P[l][k] + f'\n<p><em>{stamp(l, d)}</em></p>'

json.dump(dates, open(dates_path, 'w'), indent=1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
json.dump(out, open(os.path.join(HERE, 'out', 'policies.json'), 'w'), ensure_ascii=False, indent=1)
json.dump([{'type': k, 'body': v['en']} for k, v in out.items()],
          open(os.path.join(HERE, 'out', 'shopify-en.json'), 'w'), ensure_ascii=False, indent=1)
tr = [{'id': IDS[k], 'locale': l, 't': {'body': v[l]}} for k, v in out.items() for l in LANGS if l != 'en']
json.dump(tr, open(os.path.join(HERE, '..', 'i18n', 'shopify', 'policies-tr.json'), 'w'), ensure_ascii=False, indent=1)
print('changed (date set to %s):' % today, changed or 'none')
print({k: dates[k]['date'] for k in IDS})
