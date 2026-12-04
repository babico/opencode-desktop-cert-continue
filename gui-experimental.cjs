// opencode-desktop-cert-continue
// Adds an inline "Accept the risk and continue" button to OpenCode Desktop's
// certificate error card. GUI plugin: setup runs in app windows, main in Electron.

const { Plugin, Ipc } = require('@opencode/plugin/gui');
const { Schema } = require('effect');
const { app, BrowserWindow } = require('electron');
const { X509Certificate } = require('node:crypto');

const Tls = Ipc.define({
  id: 'opencode-desktop-cert-continue.approve',
  methods: {
    approve: { input: Schema.Struct({ key: Schema.String }) },
  },
  events: { found: Schema.Struct({ key: Schema.String, origin: Schema.String, fingerprint: Schema.String }) },
});

const copy = {
  en: 'Accept the risk and continue',
  tr: 'Riski kabul et ve devam et',
  de: 'Risiko akzeptieren und fortfahren',
  es: 'Aceptar el riesgo y continuar',
  fr: 'Accepter le risque et continuer',
  it: 'Accetta il rischio e continua',
  ja: 'リスクを受け入れて続行',
  ko: '위험을 수락하고 계속',
  zh: '接受风险并继续',
  zht: '接受風險並繼續',
  ru: 'Принять риск и продолжить',
  uk: 'Прийняти ризик і продовжити',
  bs: 'Prihvati rizik i nastavi',
  ar: 'قبول المخاطرة والمتابعة',
  he: 'קבל את הסיכון והמשך',
  no: 'Godta risikoen og fortsett',
  br: 'Aceitar o risco e continuar',
  th: 'ยอมรับความเสี่ยงและดำเนินการต่อ',
  hi: 'जोखिम स्वीकार करें और जारी रखें',
  nl: 'Risico accepteren en doorgaan',
  id: 'Terima risiko dan lanjutkan',
  vi: 'Chấp nhận rủi ro và tiếp tục',
  ur: 'خطر قبول کریں اور جاری رکھیں',
  pa: 'ਜੋਖਿਮ ਸਵੀਕਾਰ ਕਰੋ ਅਤੇ ਜਾਰੀ ਰੱਖੋ',
  az: 'Riski qəbul et və davam et',
  fi: 'Hyväksy riski ja jatka',
  sv: 'Acceptera risken och fortsätt',
  am: 'ስጋቱን ተቀብለው ይቀጥሉ',
  bg: 'Приемете риска и продължете',
  bn: 'ঝুঁকি গ্রহণ করুন এবং চালিয়ে যান',
  ca: 'Accepta el risc i continua',
  cs: 'Přijmout riziko a pokračovat',
  dv: 'ފައިދާ ގަބޫލު ކުރައްވާ އަދި ފައްސަރު ކުރައްވާ',
  dz: 'ཉེན་ཁ་མཆན་ལེན་བྱས་ནས་འགྲོ་བར་བྱེད་རོགས།',
  el: 'Αποδοχή κινδύνου και συνέχεια',
  et: 'Riski aktsepteerige ja jätkake',
  fa: 'خطر را بپذیرید و ادامه دهید',
  fo: 'Goðtakið vandan og haldið áfram',
  hr: 'Prihvatite rizik i nastavite',
  hu: 'Kockázat elfogadása és folytatás',
  hy: 'Ընդունել ռիսկը և շարունակել',
  is: 'Samþykkja áhættuna og halda áfram',
  ka: 'რისკის მიღება და გაგრძელება',
  km: 'ទទួលយកហានិភ័យ ហើយបន្ត',
  lo: 'ຍອມຮັບຄວາມສ່ຽງ ແລະ ສືບຕໍ່',
  lt: 'Priimti riziką ir tęsti',
  lv: 'Pieņemt risku un turpināt',
  mk: 'Прифати го ризикот и продолжи',
  mn: 'Эрсдлийг хүлээн авч үргэлжлүүлэх',
  ms: 'Terima risiko dan teruskan',
  my: 'အန္တရာယ်ကို လက်ခံပြီး ဆက်လက်လုပ်ဆောင်ပါ',
  ne: 'जोखिम स्वीकार गर्नुहोस् र जारी राख्नुहोस्',
  ro: 'Acceptați riscul și continuați',
  si: 'අවදානම පිළිගෙන ඉදිරියට යන්න',
  sk: 'Prijať riziko a pokračovať',
  sl: 'Sprejmi tveganje in nadaljuj',
  sq: 'Prano rrezikun dhe vazhdo',
  sr: 'Прихватите ризик и наставите',
  tg: 'Хавфиро қабул кунед ва идома диҳед',
  tk: 'Töwekgelçiligi kabul ediň we dowam ediň',
  uz: 'Xavfni qabul qiling va davom eting',
};

const aliases = {
  'zh-Hans': 'zh', 'zh-CN': 'zh', 'zh-Hant': 'zht', 'zh-TW': 'zht',
  'he-IL': 'he', 'nb-NO': 'no', 'pt-BR': 'br', 'hi-IN': 'hi',
  'nl-NL': 'nl', 'id-ID': 'id', 'vi-VN': 'vi', 'it-IT': 'it',
  'ur-PK': 'ur', 'pa-Arab-PK': 'pa', 'az-Latn-AZ': 'az', 'fi-FI': 'fi',
  'sv-SE': 'sv', 'am-ET': 'am', 'bg-BG': 'bg', 'bn-BD': 'bn',
  'ca-AD': 'ca', 'cs-CZ': 'cs', 'dv-MV': 'dv', 'dz-BT': 'dz',
  'el-GR': 'el', 'et-EE': 'et', 'fa-IR': 'fa', 'fo-FO': 'fo',
  'hr-HR': 'hr', 'hu-HU': 'hu', 'hy-AM': 'hy', 'is-IS': 'is',
  'ka-GE': 'ka', 'km-KH': 'km', 'lo-LA': 'lo', 'lt-LT': 'lt',
  'lv-LV': 'lv', 'mk-MK': 'mk', 'mn-MN': 'mn', 'ms-MY': 'ms',
  'my-MM': 'my', 'ne-NP': 'ne', 'ro-RO': 'ro', 'si-LK': 'si',
  'sk-SK': 'sk', 'sl-SI': 'sl', 'sq-AL': 'sq', 'sr-Cyrl-RS': 'sr',
  'tg-Cyrl-TJ': 'tg', 'tk-Latn-TM': 'tk', 'uz-Latn-UZ': 'uz',
};

const i18n = { en: { 'tls.continue': copy.en } };
for (const locale of Object.keys(copy)) i18n[locale] = { 'tls.continue': copy[locale] };
for (const [locale, base] of Object.entries(aliases)) i18n[locale] = { 'tls.continue': copy[base] };

exports.default = Plugin.define({
  i18n,
  setup(ctx) {
    if (ctx.app.platform !== 'desktop') return;
    const tls = ctx.main(Tls);

    const findOpen = (root) => {
      const openRe = /open in default browser|open in browser|varsayılan tarayıcıda aç|in standardbrowser öffnen|ouvrir dans le navigateur|abrir en el navegador|apri nel browser|デフォルトのブラウザで開く|기본 브라우저에서 열기|在默认浏览器中打开|在預設瀏覽器中開啟|открыть в браузере по умолчанию|відкрити у браузері за замовчуванням/i;
      return Array.from(root.querySelectorAll('a,button')).find(
        n => openRe.test(n.textContent || '') || openRe.test(n.getAttribute('aria-label') || ''),
      ) || null;
    };

    tls.on('found', ({ key, origin, fingerprint }) => {
      let tries = 0;
      const add = () => {
        if (typeof document === 'undefined' || !document.body) return false;
        const code = Array.from(document.querySelectorAll('*')).find(
          n => n.childElementCount === 0 && (n.textContent || '').includes('ERR_CERT_AUTHORITY_INVALID'),
        );
        if (!code) return false;

        let card = code.parentElement;
        while (card && card.parentElement) {
          if (card.querySelector('button') && findOpen(card)) break;
          if (card.querySelectorAll('button').length === 1 && !card.querySelector('[data-oc-tls-approve]')) break;
          card = card.parentElement;
        }
        if (!card) return false;
        if (card.querySelector('[data-oc-tls-approve]')) return true;

        const openLeaf = findOpen(card);
        let openEl = openLeaf;
        while (openEl && openEl.parentElement && openEl.parentElement !== card && !/^(A|BUTTON)$/i.test(openEl.tagName)) {
          openEl = openEl.parentElement;
        }

        const buttons = Array.from(card.querySelectorAll('button'))
          .filter(b => !b.hasAttribute('data-oc-tls-approve') && b !== openEl && !(openLeaf && b.contains(openLeaf)));
        const reload = buttons.find(b => /yeniden yükle|reload/i.test(b.textContent || '')) || buttons[0];
        if (!reload) return false;

        const btn = reload.cloneNode(false);
        btn.removeAttribute('id');
        btn.setAttribute('data-oc-tls-approve', '1');
        btn.textContent = ctx.t('tls.continue');
        btn.title = `${origin}\nSHA-256: ${fingerprint}`;
        btn.style.whiteSpace = 'normal';
        btn.style.maxWidth = '100%';
        btn.style.height = 'auto';
        btn.style.minHeight = `${Math.round(reload.getBoundingClientRect().height)}px`;
        btn.onclick = () => { void tls.approve({ key }, { signal: ctx.signal }); };

        const row = document.createElement('div');
        row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin-top:12px;max-width:100%;min-width:0';
        const parent = reload.parentNode;
        const ref = reload.nextSibling;
        row.appendChild(reload);
        row.appendChild(btn);
        parent.insertBefore(row, ref);

        if (openEl && openEl.parentNode) {
          const sub = document.createElement('div');
          sub.style.cssText = 'margin-top:10px;font-size:12px;opacity:.75;text-align:center';
          sub.appendChild(openEl);
          row.parentNode.insertBefore(sub, row.nextSibling);
        }
        return true;
      };
      const tick = () => {
        try {
          if (add() || tries++ > 50) return;
        } catch {
          return;
        }
        setTimeout(tick, 100);
      };
      tick();
    });
  },
  main(ctx) {
    const allowed = new Set();
    const pending = new Map();
    let stopped = false;

    const approve = (key) => {
      const info = pending.get(key);
      if (!info || stopped || info.contents.isDestroyed()) return;
      allowed.add(key);
      pending.delete(key);
      ctx.log.write('info', 'TLS approved via inline button', { origin: info.url, fingerprint: info.fingerprint });
      try { info.contents.loadURL(info.url); } catch (e) { ctx.log.write('warn', 'TLS reload failed', { message: e.message }); }
    };

    const provider = ctx.provide(Tls, { approve: ({ key }) => approve(key) });

    const listener = (event, contents, url, error, certificate, callback, isMainFrame) => {
      if (stopped || event.defaultPrevented || !contents || contents.isDestroyed()) return;
      if (BrowserWindow.getAllWindows().some(w => w.webContents.id === contents.id)) return;
      if (!['net::ERR_CERT_AUTHORITY_INVALID', 'ERR_CERT_AUTHORITY_INVALID'].includes(error)) return;
      if (isMainFrame !== true) return;
      let target, peer;
      try {
        target = new URL(url);
        if (target.protocol !== 'https:') return;
        peer = new X509Certificate(certificate.data);
        if (!(Date.parse(peer.validFrom) <= Date.now() && Date.now() <= Date.parse(peer.validTo))) return;
      } catch { return; }
      const key = `${contents.id}|${target.origin}|${peer.fingerprint256}`;
      if (allowed.has(key)) {
        event.preventDefault();
        callback(true);
        return;
      }
      event.preventDefault();
      callback(false);
      pending.set(key, { contents, url, fingerprint: peer.fingerprint256 });
      contents.once('destroyed', () => pending.delete(key));
      provider.emit('found', { key, origin: target.origin, fingerprint: peer.fingerprint256 });
      ctx.log.write('info', 'TLS inline button offered', { origin: target.origin, fingerprint: peer.fingerprint256 });
    };

    app.on('certificate-error', listener);
    ctx.log.write('info', 'TLS inline plugin started');
    return () => {
      stopped = true;
      app.removeListener('certificate-error', listener);
      provider.dispose();
      pending.clear();
      allowed.clear();
    };
  },
});
