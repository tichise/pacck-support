// App Storeで公開したら、ここにアプリのURLを入れる。全部のボタンがダウンロードのリンクに変わる。
const APP_STORE_URL = "";

(() => {
  // ---- 日本語と英語の切り替え。選んだ言語を覚え、選んでいなければ端末の言語に合わせる ----
  const KEY = "pacck.lang";
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch { /* 覚えられなくても切り替えはできる */ } },
  };
  const saved = store.get();
  // 画面に出る前に決め、違う言語がちらつかないようにする
  root.lang = saved === "ja" || saved === "en" ? saved : /^ja\b/i.test(navigator.language || "ja") ? "ja" : "en";
  const say = (ja, en) => (root.lang === "ja" ? ja : en);

  // ---- 見本の荷物。番号、日本語、英語、前に入れた日時（空なら、まだ） ----
  const items = [
    [2, "本", "Book", "12/27 0:15"], [9, "スニーカー", "Sneakers", "12/26 20:45"],
    [3, "シャツ 2枚", "2 shirts", ""], [4, "ズボン", "Pants", "12/26 23:15"],
    [5, "下着 2組", "2 sets of underwear", "12/26 22:45"], [14, "パジャマ", "Pajamas", ""],
    [16, "タオル", "Towel", ""], [8, "常備薬", "Medication", "12/26 21:15"],
  ].map(([no, ja, en, at]) => ({ no, ja, en, at }));
  const trip = [
    [2, "本", "Book", "#f2541b"], [13, "タブレット", "Tablet", "#df2f45"],
    [9, "スニーカー", "Sneakers", "#f2541b"], [15, "財布", "Wallet", "#df2f45"],
    [16, "タオル", "Towel", "#f2541b"], [18, "水筒", "Water bottle", "#7a5cf0"],
    [14, "パジャマ", "Pajamas", "#f2541b"], [19, "折りたたみ傘", "Folding umbrella", "#7a5cf0"],
  ].map(([no, ja, en, color]) => ({ no, ja, en, color }));

  function tile(item, isPacked, when, tag) {
    const el = document.createElement(tag);
    el.className = "tile" + (isPacked ? " in" : "");
    if (item.color) el.style.setProperty("--c", item.color);
    el.innerHTML = `<span class="dot"><i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.500 4 4L16 6"/></svg></i>#${item.no}</span><span><b></b><small></small></span>`;
    el.querySelector("b").textContent = say(item.ja, item.en);
    const small = el.querySelector("small");
    if (when) small.textContent = when; else small.remove();
    return el;
  }

  // ---- 1画面目: 荷物を押すと入り、もう一度押すと外れる ----
  let shown = null; // 残りだけを見ている間に並べる荷物。押した荷物も、その場に残す

  function drawCase() {
    const box = document.getElementById("tiles");
    if (!box) return;
    const focused = [...box.children].indexOf(document.activeElement);
    const left = items.filter((i) => !i.at).length;
    box.replaceChildren(...(shown ?? items).map((item) => {
      const el = tile(item, !!item.at, item.at, "button");
      el.type = "button";
      el.setAttribute("aria-pressed", !!item.at);
      el.addEventListener("click", () => {
        const now = new Date();
        item.at = item.at ? "" : `${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
        drawCase();
      });
      return el;
    }));
    if (focused >= 0) box.children[focused]?.focus({ preventScroll: true });
    document.getElementById("left").textContent = left ? say(`あと${left}点`, `${left} left`) : say("全部入れた", "Packed");
    const only = document.getElementById("only");
    only.textContent = shown ? say("すべての荷物", "All Items") : say(`残り${left}点`, `${left} left to pack`);
    only.setAttribute("aria-pressed", !!shown);
    document.getElementById("done").hidden = left > 0;
  }

  // ---- リセット: 全部を「まだ」に戻す。直後なら取り消せる ----
  let isReset = false;
  let turn = 0;

  function drawAgain() {
    const box = document.getElementById("again-tiles");
    if (!box) return;
    box.replaceChildren(...trip.map((item) => tile(item, !isReset, isReset ? say("前回 12/26", "Last 12/26") : "12/26 20:45", "div")));
    document.getElementById("reset").textContent = isReset ? say("取り消す", "Undo") : say("リセット", "Reset");
  }

  function toggleReset() {
    const mine = ++turn;
    isReset = !isReset;
    if (calm) return drawAgain();
    [...document.getElementById("again-tiles").children].forEach((el, i) => setTimeout(() => {
      if (mine === turn) el.classList.toggle("in", !isReset);
    }, i * 45));
    setTimeout(() => { if (mine === turn) drawAgain(); }, trip.length * 45 + 220);
  }

  function applyLang(lang) {
    root.lang = lang;
    document.title = document.querySelector("title").dataset[lang];
    document.querySelectorAll(".langs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    drawCase();
    drawAgain();
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyLang(root.lang);
    document.querySelectorAll(".langs button").forEach((b) => b.addEventListener("click", () => {
      store.set(b.dataset.lang);
      applyLang(b.dataset.lang);
    }));
    if (APP_STORE_URL) document.querySelectorAll(".store").forEach((a) => { a.href = APP_STORE_URL; });
    document.getElementById("only")?.addEventListener("click", () => {
      shown = shown ? null : items.filter((i) => !i.at);
      drawCase();
    });
    document.getElementById("reset")?.addEventListener("click", toggleReset);
  });
})();
