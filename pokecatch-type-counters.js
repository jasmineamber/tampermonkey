// ==UserScript==
// @name         PokeCatch 克制查询
// @namespace    https://pokecatch-online.app/
// @version      1.0.3
// @description  搜索宝可梦中文名，查看哪些宝可梦能克制它，并可将电脑中的宝可梦加入当前队伍
// @license      MIT
// @match        https://pokecatch-online.app/*
// @match        https://www.pokecatch-online.app/*
// @noframes
// @run-at       document-idle
// @downloadURL  https://raw.githubusercontent.com/jasmineamber/tampermonkey/main/pokecatch-type-counters.js
// @updateURL    https://raw.githubusercontent.com/jasmineamber/tampermonkey/main/pokecatch-type-counters.js
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
  'use strict';

  const CACHE_KEY = 'pcq-game-data-v1';
  const CALC_LEVEL = 100;
  const TYPE_NAMES = {
    normal: '一般', fire: '火', water: '水', electric: '电', grass: '草', ice: '冰',
    fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能力',
    bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精',
  };
  const TYPE_COLORS = {
    normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C', grass: '#7AC74C',
    ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1', ground: '#E2BF65', flying: '#A98FF3',
    psychic: '#F95587', bug: '#A6B91A', rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC',
    dark: '#705746', steel: '#B7B7CE', fairy: '#D685AD',
  };
  const TYPE_TEXT = {
    normal: '#1b1b1b', electric: '#1b1b1b', ice: '#1b1b1b', ground: '#1b1b1b',
    flying: '#1b1b1b', steel: '#1b1b1b', fairy: '#1b1b1b',
  };
  const GROUPS = {
    team: { label: '队伍', order: 0 },
    pc: { label: '电脑', order: 1 },
    pension: { label: '培育屋', order: 2 },
  };

  let data = null;
  let dataPromise = null;
  let ui = null;
  const state = {
    open: false,
    targetId: null,
    targetSp: null,
    matches: [],
    sugIndex: -1,
    collapsed: { team: false, pc: true, pension: true },
    lastTarget: null,
    inputTimer: 0,
    addingUid: null,
  };

  function h(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s\-_.·]/g, '');
  }

  function formatMult(value) {
    if (value === 0) return '免疫';
    if (value === 0.25) return '×0.25';
    if (value === 0.5) return '×0.5';
    if (value === 1) return '×1';
    if (value === 2) return '×2';
    if (value === 4) return '×4';
    return '×' + String(Math.round(value * 100) / 100);
  }

  function spriteUrl(id) {
    return 'https://pokecatch-online.app/assets/pokemon/' + id + '.png';
  }

  function typeChip(type) {
    const chip = h('span', 'pcq-type', TYPE_NAMES[type] || type);
    chip.style.background = TYPE_COLORS[type] || '#444';
    chip.style.color = TYPE_TEXT[type] || '#fff';
    return chip;
  }

  function injectCss() {
    const css = `
#pcq-root{position:fixed;right:16px;bottom:16px;z-index:2147483000;font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;color:#eef1f7;pointer-events:none}
#pcq-root *{box-sizing:border-box}
#pcq-toggle{pointer-events:auto;display:flex;align-items:center;gap:6px;height:44px;padding:0 15px;border:1px solid rgba(255,255,255,.16);border-radius:22px;background:linear-gradient(180deg,#2b3140,#1a1e28);color:#fff;font:inherit;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.45);cursor:pointer;transition:transform .15s,box-shadow .15s}
#pcq-toggle:hover{transform:translateY(-1px);box-shadow:0 10px 28px rgba(0,0,0,.55)}
#pcq-toggle:active{transform:translateY(0)}
#pcq-panel{pointer-events:auto;position:absolute;right:0;bottom:56px;width:min(360px,calc(100vw - 32px));max-height:70vh;display:flex;flex-direction:column;background:rgba(18,20,28,.97);border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.55);overflow:hidden;backdrop-filter:blur(12px)}
#pcq-panel[hidden]{display:none}
.pcq-head{display:flex;align-items:center;gap:8px;padding:12px 14px 10px;border-bottom:1px solid rgba(255,255,255,.08)}
.pcq-title{font-size:14px;font-weight:800;letter-spacing:.02em}
.pcq-close{margin-left:auto;width:28px;height:28px;border:0;border-radius:8px;background:rgba(255,255,255,.08);color:#cfd6e6;font:20px/1 sans-serif;cursor:pointer}
.pcq-close:hover{background:rgba(255,255,255,.14);color:#fff}
.pcq-search-wrap{padding:10px 12px 4px;position:relative}
#pcq-search{width:100%;height:36px;padding:0 11px;border:1px solid rgba(255,255,255,.14);border-radius:10px;background:rgba(255,255,255,.06);color:#fff;font:inherit;outline:none}
#pcq-search:focus{border-color:#7aa2ff;box-shadow:0 0 0 3px rgba(122,162,255,.18)}
#pcq-search::placeholder{color:#8d96ab}
#pcq-suggest{margin-top:6px;max-height:238px;overflow:auto;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:#202531;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#pcq-suggest[hidden]{display:none}
.pcq-sug{display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-bottom:1px solid rgba(255,255,255,.05);background:none;color:#e8ecf5;font:inherit;text-align:left;cursor:pointer}
.pcq-sug:last-child{border-bottom:0}
.pcq-sug:hover,.pcq-sug.active{background:rgba(122,162,255,.16)}
.pcq-sug img{width:28px;height:28px;object-fit:contain;image-rendering:pixelated;flex:0 0 auto}
.pcq-sug-name{font-weight:700;white-space:nowrap}
.pcq-sug-types{margin-left:auto;display:flex;gap:3px;flex-wrap:wrap;justify-content:flex-end}
#pcq-target{padding:8px 12px 0}
#pcq-target[hidden]{display:none}
.pcq-target-card{display:flex;align-items:center;gap:9px;padding:8px;border-radius:12px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.pcq-target-card img{width:44px;height:44px;object-fit:contain;image-rendering:pixelated}
.pcq-target-info{min-width:0;flex:1}
.pcq-target-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pcq-target-name{font-size:14px;font-weight:800}
.pcq-dex{font-size:11px;color:#9aa3b7}
.pcq-summary{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:#aab2c5}
.pcq-summary b{color:#fff;font-size:12px}
#pcq-results{flex:1;min-height:0;overflow-y:auto;padding:6px 12px 12px}
.pcq-group{margin-top:4px}
.pcq-group-head{display:flex;align-items:center;gap:6px;width:100%;padding:7px 2px;border:0;background:none;color:#dfe5f2;font:inherit;font-weight:800;cursor:pointer}
.pcq-group-head:hover{color:#fff}
.pcq-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:rgba(255,255,255,.1);color:#cfd6e6;font-size:10px;font-weight:700}
.pcq-chev{margin-left:auto;color:#8d96ab;transition:transform .15s}
.pcq-group.closed .pcq-chev{transform:rotate(-90deg)}
.pcq-group-body[hidden]{display:none}
.pcq-card{display:grid;grid-template-columns:42px 1fr;gap:8px;padding:8px;margin-bottom:7px;border-radius:12px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.pcq-card.addable{cursor:pointer;transition:background .15s,border-color .15s}
.pcq-card.addable:hover{background:rgba(122,162,255,.11);border-color:rgba(122,162,255,.36)}
.pcq-card.addable:focus-visible{outline:2px solid #7aa2ff;outline-offset:1px}
.pcq-card.addable.busy{opacity:.58;cursor:wait}
.pcq-sprite{width:42px;height:42px;object-fit:contain;image-rendering:pixelated}
.pcq-main{min-width:0}
.pcq-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pcq-name{font-size:13px;font-weight:800}
.pcq-lv{font-size:11px;color:#aab2c5}
.pcq-badge{padding:1px 6px;border-radius:999px;font-size:10px;font-weight:700;border:1px solid transparent}
.pcq-badge.team{background:rgba(126,231,135,.16);color:#8ff0a4;border-color:rgba(126,231,135,.3)}
.pcq-badge.pc{background:rgba(122,162,255,.16);color:#a9c2ff;border-color:rgba(122,162,255,.3)}
.pcq-badge.pension{background:rgba(255,196,84,.16);color:#ffd166;border-color:rgba(255,196,84,.3)}
.pcq-note{font-size:10px;color:#ffd166}
.pcq-types{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}
.pcq-type{padding:1px 6px;border-radius:999px;font-size:10px;font-weight:700;line-height:1.5}
.pcq-move{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:3px;font-size:12px}
.pcq-eff{font-weight:900;color:#ffd166}
.pcq-eff.eff4{color:#ff7b72}
.pcq-move-name{font-weight:700}
.pcq-power{font-size:10px;color:#9aa3b7}
.pcq-def{margin-top:2px;font-size:11px;color:#9aa3b7}
.pcq-def.good{color:#7ee787}
.pcq-def.bad{color:#ff9b9b}
.pcq-add-hint{margin-top:3px;font-size:10px;font-weight:700;color:#7ee787}
.pcq-card.addable.busy .pcq-add-hint{color:#aab2c5}
.pcq-excluded{padding:8px 12px 2px;font-size:11px;color:#8d96aa}
.pcq-empty{padding:16px 8px;color:#aab2c5;text-align:center;font-size:12px;line-height:1.6}
.pcq-subhead{margin:10px 2px 6px;color:#cfd6e6;font-size:11px;font-weight:800}
.pcq-status{margin:0 12px 8px;padding:7px 9px;border-radius:8px;background:rgba(122,162,255,.12);color:#a9c2ff;font-size:11px;line-height:1.4}
#pcq-status[hidden]{display:none}
#pcq-status.success{background:rgba(126,231,135,.12);color:#7ee787}
#pcq-status.error{background:rgba(255,123,114,.12);color:#ff9b9b}
.pcq-foot{padding:8px 12px;border-top:1px solid rgba(255,255,255,.08);color:#8d96ab;font-size:10px;text-align:center}
`;
    if (typeof GM_addStyle === 'function') GM_addStyle(css);
    else {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.appendChild(style);
    }
  }

  function buildUi() {
    const root = h('div', '');
    root.id = 'pcq-root';

    const toggle = h('button', '');
    toggle.id = 'pcq-toggle';
    toggle.type = 'button';
    toggle.textContent = '克制';
    toggle.title = '克制查询 (Alt+K)';
    toggle.setAttribute('aria-expanded', 'false');

    const panel = h('section', '');
    panel.id = 'pcq-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '宝可梦克制查询');

    const head = h('div', 'pcq-head');
    head.append(h('div', 'pcq-title', '克制查询'), (() => {
      const close = h('button', 'pcq-close', '×');
      close.type = 'button';
      close.setAttribute('aria-label', '关闭');
      return close;
    })());
    const close = head.querySelector('.pcq-close');

    const searchWrap = h('div', 'pcq-search-wrap');
    const search = h('input', '');
    search.id = 'pcq-search';
    search.type = 'search';
    search.placeholder = '输入对手中文名 / 编号…';
    search.autocomplete = 'off';
    search.setAttribute('aria-label', '搜索对手宝可梦');
    const suggest = h('div', '');
    suggest.id = 'pcq-suggest';
    suggest.hidden = true;
    suggest.setAttribute('role', 'listbox');
    searchWrap.append(search, suggest);

    const target = h('div', '');
    target.id = 'pcq-target';
    target.hidden = true;

    const results = h('div', '');
    results.id = 'pcq-results';

    const status = h('div', 'pcq-status');
    status.id = 'pcq-status';
    status.hidden = true;
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    const foot = h('div', 'pcq-foot', '数据来自游戏内置图鉴 · 点击电脑宝可梦可通过游戏加入当前队伍');
    panel.append(head, searchWrap, target, results, status, foot);
    root.append(toggle, panel);
    document.body.appendChild(root);

    ui = { root, toggle, panel, close, searchWrap, search, suggest, target, results, status };

    toggle.addEventListener('click', () => {
      if (state.open) closePanel();
      else openPanel();
    });
    close.addEventListener('click', closePanel);
    search.addEventListener('input', onSearchInput);
    search.addEventListener('keydown', onSearchKeyDown);
  }

  function onSearchInput() {
    const value = ui.search.value.trim();
    window.clearTimeout(state.inputTimer);
    state.inputTimer = window.setTimeout(() => {
      if (!value) {
        state.targetId = null;
        state.targetSp = null;
        state.matches = [];
        state.sugIndex = -1;
        hideSuggest();
        clearResults();
        return;
      }
      if (state.targetSp && value !== state.targetSp[3]) {
        state.targetId = null;
        state.targetSp = null;
        clearResults();
      }
      if (!data) {
        loadData().then(() => {
          if (ui.search.value.trim() !== value) return;
          state.matches = searchSpecies(value);
          state.sugIndex = -1;
          if (!state.matches.length) {
            hideSuggest();
            clearResults();
            ui.results.replaceChildren(h('div', 'pcq-empty', '未找到匹配的宝可梦，试试编号或英文名'));
            return;
          }
          renderSuggestions();
          const exact = state.matches.find((item) => item.score === 0);
          if (exact) selectSpecies(exact.sp);
        }).catch(() => {});
        hideSuggest();
        return;
      }
      state.matches = searchSpecies(value);
      state.sugIndex = -1;
      if (!state.matches.length) {
        hideSuggest();
        clearResults();
        ui.results.replaceChildren(h('div', 'pcq-empty', '未找到匹配的宝可梦，试试编号或英文名'));
        return;
      }
      renderSuggestions();
      const exact = state.matches.find((item) => item.score === 0);
      if (exact) selectSpecies(exact.sp);
    }, 80);
  }

  function onSearchKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!state.matches.length || ui.suggest.hidden) return;
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      state.sugIndex = (state.sugIndex + delta + state.matches.length) % state.matches.length;
      renderSuggestions();
      return;
    }
    if (event.key === 'Enter') {
      if (state.sugIndex >= 0 && state.matches[state.sugIndex]) {
        event.preventDefault();
        selectSpecies(state.matches[state.sugIndex].sp);
        return;
      }
      if (!ui.suggest.hidden && state.matches.length) {
        event.preventDefault();
        selectSpecies(state.matches[0].sp);
      }
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!ui.suggest.hidden) hideSuggest();
      else closePanel();
    }
  }

  function onDocKeyDown(event) {
    if (event.altKey && !event.ctrlKey && !event.metaKey && (event.code === 'KeyK' || event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      if (state.open) closePanel();
      else openPanel();
      return;
    }
    if (state.open && event.key === 'Escape') {
      event.preventDefault();
      closePanel();
    }
  }

  function onDocPointerDown(event) {
    if (!state.open || !ui) return;
    if (ui.searchWrap.contains(event.target)) return;
    hideSuggest();
  }

  function openPanel() {
    if (!ui) buildUi();
    state.open = true;
    ui.panel.hidden = false;
    ui.toggle.setAttribute('aria-expanded', 'true');
    if (state.targetSp) runQuery(state.targetSp);
    else {
      ui.search.focus();
      loadData().catch(() => {});
    }
  }

  function closePanel() {
    if (!ui) return;
    state.open = false;
    ui.panel.hidden = true;
    ui.toggle.setAttribute('aria-expanded', 'false');
    hideSuggest();
    setStatus('');
  }

  function hideSuggest() {
    if (!ui) return;
    ui.suggest.hidden = true;
    ui.suggest.replaceChildren();
  }

  function clearResults() {
    if (!ui) return;
    ui.target.hidden = true;
    ui.results.replaceChildren();
  }

  function setStatus(text, kind) {
    if (!ui) return;
    ui.status.textContent = text || '';
    ui.status.className = 'pcq-status' + (kind ? ' ' + kind : '');
    ui.status.hidden = !text;
  }

  function refreshCurrentQuery() {
    if (!ui || !state.targetSp) return Promise.resolve();
    return runQuery(state.targetSp);
  }

  function searchSpecies(query) {
    if (!data) return [];
    const text = String(query || '').trim();
    if (!text) return [];
    const numeric = text.match(/^#?\s*(?:no\.?)?\s*0*(\d{1,4})$/i);
    if (numeric) {
      const sp = data.species.get(Number(numeric[1]));
      if (sp) return [{ sp, score: 0 }];
    }
    const q = normalize(text);
    if (!q) return [];
    const out = [];
    for (const sp of data.list) {
      const zh = normalize(sp[3]);
      const key = normalize(sp[1]);
      const fr = normalize(sp[2]);
      const id = String(sp[0]);
      let score = -1;
      if (q === zh || q === key || q === fr || q === id) score = 0;
      else if (zh.startsWith(q) || key.startsWith(q) || fr.startsWith(q)) score = 1;
      else if (zh.includes(q) || key.includes(q) || fr.includes(q) || id.includes(q)) score = 2;
      if (score >= 0) out.push({ sp, score, len: zh.length });
    }
    out.sort((a, b) => a.score - b.score || a.len - b.len || a.sp[0] - b.sp[0]);
    return out.slice(0, 8);
  }

  function renderSuggestions() {
    if (!ui) return;
    if (!state.matches.length) {
      hideSuggest();
      return;
    }
    ui.suggest.hidden = false;
    ui.suggest.replaceChildren();
    state.matches.forEach((item, index) => {
      const sp = item.sp;
      const button = h('button', 'pcq-sug' + (index === state.sugIndex ? ' active' : ''));
      button.type = 'button';
      button.dataset.id = sp[0];
      const img = h('img', '');
      img.src = spriteUrl(sp[0]);
      img.alt = '';
      img.loading = 'lazy';
      const name = h('span', 'pcq-sug-name', 'No.' + String(sp[0]).padStart(3, '0') + ' ' + sp[3]);
      const types = h('span', 'pcq-sug-types');
      sp[4].forEach((type) => types.append(typeChip(type)));
      button.append(img, name, types);
      button.addEventListener('mousedown', (event) => event.preventDefault());
      button.addEventListener('click', () => selectSpecies(sp));
      ui.suggest.append(button);
    });
    const active = ui.suggest.querySelector('.pcq-sug.active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function selectSpecies(sp) {
    state.targetId = sp[0];
    state.targetSp = sp;
    state.sugIndex = -1;
    state.matches = [];
    ui.search.value = sp[3];
    hideSuggest();
    runQuery(sp);
  }

  async function runQuery(sp) {
    if (!ui) return;
    ui.target.hidden = true;
    ui.results.replaceChildren(h('div', 'pcq-empty', '正在读取游戏图鉴…'));
    let gameData;
    try {
      gameData = await loadData();
    } catch (error) {
      ui.results.replaceChildren(h('div', 'pcq-empty', '读取游戏图鉴失败，请刷新页面后重试'));
      return;
    }
    if (state.targetId !== sp[0]) return;
    const save = readSave();
    if (!save) {
      ui.results.replaceChildren(h('div', 'pcq-empty', '未找到本地存档，请先进入游戏并保存一次'));
      return;
    }
    const owned = collectOwned(save, gameData);
    if (!owned.length) {
      ui.results.replaceChildren(h('div', 'pcq-empty', '存档里没有可用于计算的宝可梦'));
      return;
    }
    const rows = [];
    owned.forEach((entry, order) => {
      const move = bestMove(entry, sp, gameData);
      if (!move) return;
      rows.push({
        ...entry,
        move,
        incoming: incomingMultiplier(entry.sp, sp, gameData),
        order,
      });
    });
    const allowed = rows
      .filter((row) => row.incoming <= row.move.eff)
      .sort(compareRows);
    const excludedCount = rows.length - allowed.length;
    const counters = allowed.filter((row) => row.move.eff > 1);
    const nearest = allowed.filter((row) => row.move.eff <= 1).slice(0, 3);
    renderResult(sp, counters, nearest, excludedCount);
  }

  function readSave() {
    try {
      const raw = localStorage.getItem('gachamon-save-v1');
      if (!raw) return null;
      const save = JSON.parse(raw);
      if (!save || !Array.isArray(save.mons)) return null;
      return save;
    } catch (error) {
      return null;
    }
  }

  function resolveSpecies(id, gameData) {
    let sp = gameData.species.get(Number(id));
    if (!sp && Number(id) > 10000) sp = gameData.species.get(Math.floor(Number(id) / 100));
    return sp || null;
  }

  function collectOwned(save, gameData) {
    const team = new Set(save.team || []);
    const seen = new Set();
    const out = [];
    for (const mon of save.mons || []) {
      if (!mon || mon.egg || mon.foe || !mon.uid || seen.has(mon.uid)) continue;
      const sp = resolveSpecies(mon.id, gameData);
      if (!sp) continue;
      seen.add(mon.uid);
      out.push({ mon, sp, group: team.has(mon.uid) ? 'team' : 'pc' });
    }
    const pensionRaw = save.pension && save.pension.mons;
    const pension = Array.isArray(pensionRaw)
      ? pensionRaw
      : pensionRaw && typeof pensionRaw === 'object'
        ? Object.values(pensionRaw)
        : [];
    for (const item of pension) {
      const mon = item && item.mon;
      if (!mon || !mon.uid || seen.has(mon.uid)) continue;
      const sp = resolveSpecies(mon.id, gameData);
      if (!sp) continue;
      seen.add(mon.uid);
      out.push({ mon, sp, group: 'pension' });
    }
    return out;
  }

  const learnCache = new Map();
  function learnMap(sp, gameData) {
    const id = sp[0];
    if (learnCache.has(id)) return learnCache.get(id);
    const map = new Map();
    const add = (list) => {
      for (const pair of list || []) {
        const level = pair[0];
        const key = pair[1];
        const current = map.get(key);
        if (current == null || level < current) map.set(key, level);
      }
    };
    add(sp[6]);
    for (const preId of sp[7] || []) {
      const pre = gameData.species.get(preId);
      if (pre) add(pre[6]);
    }
    learnCache.set(id, map);
    return map;
  }

  function effectiveness(type, defenderTypes, gameData) {
    let value = 1;
    for (const defender of defenderTypes) {
      value *= gameData.chart[type] && gameData.chart[type][defender] != null
        ? gameData.chart[type][defender]
        : 1;
    }
    return value;
  }

  function bestMove(entry, targetSp, gameData) {
    const sp = entry.sp;
    const mon = entry.mon;
    const level = CALC_LEVEL;
    const banned = new Set(mon.ban || []);
    const types = sp[4];
    const stats = sp[5];
    const targetStats = targetSp[5];
    let best = null;
    for (const [key, unlockLevel] of learnMap(sp, gameData)) {
      if (unlockLevel > level || banned.has(key)) continue;
      const move = gameData.moves[key];
      if (!move || move.p <= 0) continue;
      const eff = effectiveness(move.t, targetSp[4], gameData);
      if (eff <= 0) continue;
      const stab = types.includes(move.t) ? 1.5 : 1;
      const physical = move.c === 'phys';
      const attack = physical ? stats.atk : stats.spa;
      const defense = Math.max(1, physical ? targetStats.def : targetStats.spd);
      const score = ((2 * level / 5 + 2) * move.p * attack / defense / 50 + 2) * stab * eff;
      if (!best || score > best.score) {
        best = { key, name: move.n, type: move.t, power: move.p, eff, score };
      }
    }
    return best;
  }

  function incomingMultiplier(sp, targetSp, gameData) {
    let worst = 0;
    for (const type of targetSp[4]) {
      const value = effectiveness(type, sp[4], gameData);
      if (value > worst) worst = value;
    }
    return worst;
  }

  function matchupRatio(row) {
    return row.incoming === 0 ? Infinity : row.move.eff / row.incoming;
  }

  function compareRows(a, b) {
    return matchupRatio(b) - matchupRatio(a)
      || a.incoming - b.incoming
      || b.move.score - a.move.score
      || a.order - b.order;
  }

  function excludedText(count) {
    return '已隐藏 ' + count + ' 只：对手本系高于我方招式倍率';
  }

  function renderResult(targetSp, counters, nearest, excludedCount) {
    const groups = { team: [], pc: [], pension: [] };
    for (const row of counters) groups[row.group].push(row);
    for (const key of Object.keys(groups)) {
      groups[key].sort(compareRows);
    }
    if (state.lastTarget !== targetSp[0]) {
      state.lastTarget = targetSp[0];
      state.collapsed = {
        team: false,
        pc: groups.team.length > 0,
        pension: true,
      };
    }

    ui.target.hidden = false;
    ui.target.replaceChildren(buildTarget(targetSp, groups));
    ui.results.replaceChildren();

    if (!counters.length) {
      ui.results.append(h('div', 'pcq-empty', '没有能打出 2 倍以上伤害的宝可梦'));
      if (nearest.length) {
        ui.results.append(h('div', 'pcq-subhead', '最高备选（非克制）'));
        for (const row of nearest) ui.results.append(buildCard(row, true));
      }
      if (excludedCount > 0) {
        ui.results.append(h('div', 'pcq-excluded', excludedText(excludedCount)));
      }
      return;
    }

    for (const key of ['team', 'pc', 'pension']) {
      const rows = groups[key];
      if (!rows.length) continue;
      ui.results.append(buildGroup(key, rows));
    }
    if (excludedCount > 0) {
      ui.results.append(h('div', 'pcq-excluded', excludedText(excludedCount)));
    }
  }

  function buildTarget(sp, groups) {
    const wrap = h('div', 'pcq-target-card');
    const img = h('img', '');
    img.src = spriteUrl(sp[0]);
    img.alt = '';
    const info = h('div', 'pcq-target-info');
    const line = h('div', 'pcq-target-line');
    line.append(h('span', 'pcq-target-name', sp[3]), h('span', 'pcq-dex', 'No.' + String(sp[0]).padStart(3, '0')));
    const types = h('div', 'pcq-types');
    sp[4].forEach((type) => types.append(typeChip(type)));
    const summary = h('div', 'pcq-summary');
    for (const key of ['team', 'pc', 'pension']) {
      const item = h('span', '');
      item.append(document.createTextNode(GROUPS[key].label + ' '), h('b', '', String(groups[key].length)));
      summary.append(item);
    }
    info.append(line, types, summary);
    wrap.append(img, info);
    return wrap;
  }

  function buildGroup(key, rows) {
    const group = h('div', 'pcq-group' + (state.collapsed[key] ? ' closed' : ''));
    const head = h('button', 'pcq-group-head');
    head.type = 'button';
    head.append(
      document.createTextNode(GROUPS[key].label),
      h('span', 'pcq-count', String(rows.length)),
      h('span', 'pcq-chev', '▾'),
    );
    const body = h('div', 'pcq-group-body');
    body.hidden = state.collapsed[key];
    for (const row of rows) body.append(buildCard(row, false));
    head.addEventListener('click', () => {
      state.collapsed[key] = !state.collapsed[key];
      group.classList.toggle('closed', state.collapsed[key]);
      body.hidden = state.collapsed[key];
    });
    group.append(head, body);
    return group;
  }

  function buildCard(row, weak) {
    const sp = row.sp;
    const mon = row.mon;
    const move = row.move;
    const card = h('div', 'pcq-card');
    const img = h('img', 'pcq-sprite');
    img.src = spriteUrl(sp[0]);
    img.alt = '';
    img.loading = 'lazy';
    const main = h('div', 'pcq-main');
    const line = h('div', 'pcq-line');
    const level = h('span', 'pcq-lv', 'Lv.' + (mon.level || 1) + ' · 按100算');
    level.title = '排序与招式解锁按 Lv100 计算';
    line.append(
      h('span', 'pcq-name', sp[3]),
      level,
      h('span', 'pcq-badge ' + row.group, GROUPS[row.group].label),
    );
    if (row.group === 'pension') line.append(h('span', 'pcq-note', '需领回'));
    const types = h('div', 'pcq-types');
    sp[4].forEach((type) => types.append(typeChip(type)));
    const moveLine = h('div', 'pcq-move');
    moveLine.append(
      h('span', 'pcq-eff' + (move.eff >= 4 ? ' eff4' : ''), formatMult(move.eff)),
      h('span', 'pcq-move-name', move.name),
    );
    moveLine.append(typeChip(move.type), h('span', 'pcq-power', '威力 ' + move.power));
    const defLine = h('div', 'pcq-def' + (row.incoming <= 0.5 ? ' good' : row.incoming >= 2 ? ' bad' : ''), '对手本系 ' + formatMult(row.incoming));
    main.append(line, types, moveLine, defLine);
    if (row.group === 'pc') {
      const busy = state.addingUid === mon.uid;
      const disabled = !!state.addingUid && !busy;
      card.classList.add('addable');
      if (busy) card.classList.add('busy');
      card.tabIndex = disabled ? -1 : 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', (busy ? '正在加入队伍：' : '加入队伍：') + sp[3]);
      if (busy) card.setAttribute('aria-busy', 'true');
      if (disabled) card.setAttribute('aria-disabled', 'true');
      main.append(h('div', 'pcq-add-hint', busy ? '正在加入队伍…' : '点击加入队伍'));
      if (!disabled) {
        const activate = () => {
          if (state.addingUid) return;
          addToTeam(mon.uid);
        };
        card.addEventListener('click', activate);
        card.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          activate();
        });
      }
    }
    card.append(img, main);
    if (weak) card.title = '对目标没有 2 倍以上伤害，仅作为备选' + (row.group === 'pc' ? '；点击可加入队伍' : '');
    else if (row.group === 'pc') card.title = '点击加入当前队伍';
    return card;
  }

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function waitFor(check, timeout, step) {
    const deadline = Date.now() + (timeout || 2000);
    for (;;) {
      const value = check();
      if (value) return value;
      if (Date.now() >= deadline) return null;
      await sleep(step || 50);
    }
  }

  function findContinueButton() {
    return Array.from(document.querySelectorAll('button')).find((button) => {
      const text = (button.textContent || '').trim();
      if (!/^(CONTINUE|继续|Continue|Continuer)$/i.test(text)) return false;
      if (button.closest('#screen-map')) return false;
      return button.getClientRects().length > 0;
    }) || null;
  }

  function teamScreenReady() {
    return !!document.querySelector('#screen-team.active')
      && document.querySelectorAll('#team-slots .slot').length > 0;
  }

  async function ensureTeamScreen() {
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const save = readSave();
      if (save && save.adv && save.adv.battle) return false;
      if (teamScreenReady()) return true;
      const cont = findContinueButton();
      if (cont) {
        cont.click();
        await sleep(350);
        continue;
      }
      const nav = document.querySelector('.side-nav [data-screen="team"], #side [data-screen="team"]');
      if (nav) {
        nav.click();
        await sleep(450);
      } else {
        await sleep(200);
      }
    }
    return teamScreenReady();
  }

  function teamContainer() {
    const mini = document.querySelector('#team-mini');
    return mini && mini.classList.contains('show') ? mini : document.querySelector('#team-slots');
  }

  function teamSlots() {
    const container = teamContainer();
    return container ? Array.from(container.children).filter((node) => node.classList.contains('slot')) : [];
  }

  function firstEmptyTeamSlot() {
    return teamSlots().find((slot) => !slot.classList.contains('filled') && !slot.dataset.uid) || null;
  }

  function pcCellFor(uid) {
    return Array.from(document.querySelectorAll('#pc-grid .pc-cell')).find((cell) => cell.dataset.uid === uid) || null;
  }

  function setInputValue(input, value) {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  async function clearPcSearch() {
    const input = document.querySelector('#pc-search');
    if (!input || !input.value) return;
    setInputValue(input, '');
    await sleep(300);
  }

  async function clearPcFilters() {
    let last = -1;
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const active = document.querySelector('#pc-active');
      if (!active) break;
      const all = active.querySelector('[data-clear="all"]');
      if (all) {
        all.click();
        await sleep(150);
        break;
      }
      const pills = active.querySelectorAll('[data-clear]');
      if (!pills.length || pills.length === last) break;
      last = pills.length;
      pills[0].click();
      await sleep(150);
    }
    await clearPcSearch();
  }

  async function findPcCell(uid, save) {
    let cell = pcCellFor(uid);
    if (cell) return cell;
    const mon = (save.mons || []).find((item) => item && item.uid === uid);
    const input = document.querySelector('#pc-search');
    if (!mon || !input) return null;
    setInputValue(input, String(mon.id));
    cell = await waitFor(() => pcCellFor(uid), 2500, 50);
    return cell;
  }

  function isVisibleInViewport(node) {
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0
      && rect.bottom > 0 && rect.top < window.innerHeight
      && rect.right > 0 && rect.left < window.innerWidth;
  }

  async function getDropSlot() {
    let slot = firstEmptyTeamSlot();
    if (slot && isVisibleInViewport(slot)) return slot;
    window.scrollTo(0, 0);
    await sleep(250);
    slot = firstEmptyTeamSlot();
    if (slot && isVisibleInViewport(slot)) return slot;
    if (slot) {
      slot.scrollIntoView({ block: 'center', inline: 'nearest' });
      await sleep(250);
    }
    return firstEmptyTeamSlot();
  }

  function dragPcToTeamSlot(cell, slot) {
    const cellRect = cell.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const startX = cellRect.left + cellRect.width / 2;
    const startY = cellRect.top + cellRect.height / 2;
    const targetX = slotRect.left + slotRect.width / 2;
    const targetY = slotRect.top + slotRect.height / 2;
    const fire = (type, x, y, target) => target.dispatchEvent(new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      buttons: type === 'pointerup' ? 0 : 1,
      isPrimary: true,
    }));
    fire('pointerdown', startX, startY, cell);
    fire('pointermove', startX + 24, startY + 12, cell);
    fire('pointermove', targetX, targetY, document.body);
    fire('pointerup', targetX, targetY, document.body);
  }

  async function addToTeam(uid) {
    if (!ui || state.addingUid) return;
    const initial = readSave();
    if (!initial) {
      setStatus('未找到本地存档，请先进入游戏并保存一次', 'error');
      return;
    }
    if (!(initial.mons || []).some((mon) => mon && mon.uid === uid)) {
      setStatus('这只宝可梦已不在电脑中，已刷新列表', 'error');
      await refreshCurrentQuery();
      return;
    }
    if ((initial.team || []).includes(uid)) {
      setStatus('这只宝可梦已经在队伍中', 'info');
      await refreshCurrentQuery();
      return;
    }

    state.addingUid = uid;
    setStatus('正在打开队伍界面…', 'info');
    await refreshCurrentQuery();
    try {
      if (!(await ensureTeamScreen())) {
        const current = readSave();
        setStatus(current && current.adv && current.adv.battle
          ? '当前正在战斗，无法切换队伍界面'
          : '无法打开队伍界面，请手动切换到“队伍/电脑”后重试', 'error');
        return;
      }

      const slots = teamSlots();
      if (!slots.length) {
        setStatus('未找到队伍槽位', 'error');
        return;
      }
      let save = readSave();
      if (!save) {
        setStatus('未找到本地存档，请先进入游戏并保存一次', 'error');
        return;
      }
      if ((save.team || []).includes(uid)) {
        setStatus('这只宝可梦已经在队伍中', 'info');
        return;
      }
      const beforeTeam = [...(save.team || [])];
      if (beforeTeam.length >= slots.length) {
        setStatus('队伍已满（' + beforeTeam.length + '/' + slots.length + '），未替换任何宝可梦', 'error');
        return;
      }

      await clearPcFilters();
      let placed = false;
      for (let attempt = 0; attempt < 2 && !placed; attempt += 1) {
        save = readSave();
        if (!save) break;
        if ((save.team || []).includes(uid)) {
          placed = true;
          break;
        }
        const cell = await findPcCell(uid, save);
        if (!cell) break;
        const slot = await getDropSlot();
        if (!slot) break;
        dragPcToTeamSlot(cell, slot);
        placed = !!await waitFor(() => (readSave()?.team || []).includes(uid), 1800, 50);
        await clearPcSearch();
      }
      await clearPcSearch();

      if (placed) {
        const afterTeam = readSave()?.team || [];
        const removed = beforeTeam.filter((id) => !afterTeam.includes(id));
        setStatus(removed.length ? '已加入队伍（游戏已按规则调整队员）' : '已加入队伍', 'success');
      } else {
        setStatus('加入失败：可能受当前地区或队伍规则限制，请查看游戏内提示', 'error');
      }
    } catch (error) {
      setStatus('加入失败：' + (error && error.message ? error.message : '未知错误'), 'error');
    } finally {
      state.addingUid = null;
      await refreshCurrentQuery();
    }
  }

  function findAppUrl() {
    const scripts = Array.from(document.scripts).map((node) => node.src).filter(Boolean);
    return scripts.find((src) => /\/bundle\/app\.[^/]+\.js(?:\?|$)/.test(src)) || null;
  }

  async function findLangUrl() {
    const files = window.LANG_FILES && window.LANG_FILES['zh-Hans'];
    if (Array.isArray(files) && files[0]) return new URL(files[0], location.href).href;
    const bootUrl = new URL('/boot.js', location.href).href;
    const boot = await fetchText(bootUrl);
    const match = boot.match(/["']zh-Hans["']\s*:\s*\[\s*["']([^"']+)["']/);
    if (!match) throw new Error('找不到中文语言包');
    return new URL(match[1], location.href).href;
  }

  async function fetchText(url) {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.text();
  }

  function extractBalanced(text, marker, open, close) {
    const start = text.indexOf(marker);
    if (start < 0) throw new Error('缺少数据段 ' + marker);
    let index = text.indexOf(open, start);
    if (index < 0) throw new Error('缺少起始符号 ' + marker);
    let depth = 0;
    let quote = null;
    let escape = false;
    for (let i = index; i < text.length; i += 1) {
      const ch = text[i];
      if (quote) {
        if (escape) escape = false;
        else if (ch === '\\') escape = true;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
        continue;
      }
      if (ch === open) depth += 1;
      else if (ch === close) {
        depth -= 1;
        if (depth === 0) return text.slice(index, i + 1);
      }
    }
    throw new Error('数据段不完整 ' + marker);
  }

  function parseLiteral(text, marker, open, close) {
    const slice = extractBalanced(text, marker, open, close);
    return new Function('return (' + slice + ')')();
  }

  function buildRawData(pokedex, moves, chart, evolutions, i18n) {
    const parents = new Map();
    for (const [from, list] of Object.entries(evolutions || {})) {
      for (const evo of list || []) {
        const to = evo && evo.to;
        if (to == null) continue;
        if (!parents.has(to)) parents.set(to, []);
        parents.get(to).push(Number(from));
      }
    }
    const collectPre = (id) => {
      const out = [];
      const seen = new Set();
      const walk = (current) => {
        for (const parent of parents.get(current) || []) {
          if (seen.has(parent)) continue;
          seen.add(parent);
          out.push(parent);
          walk(parent);
        }
      };
      walk(id);
      return out;
    };
    const validIds = new Set(pokedex.map((mon) => mon.id));
    const usedMoves = new Set();
    for (const mon of pokedex) {
      for (const pair of mon.learn || []) {
        const move = moves[pair[1]];
        if (move && move.power > 0) usedMoves.add(pair[1]);
      }
    }
    const species = pokedex.map((mon) => [
      mon.id,
      mon.key,
      mon.name,
      i18n.pokemon[mon.id] ? i18n.pokemon[mon.id][0] : mon.name,
      mon.types,
      {
        hp: mon.stats.hp,
        atk: mon.stats.atk,
        def: mon.stats.def,
        spa: mon.stats.spa,
        spd: mon.stats.spd,
        spe: mon.stats.spe,
      },
      (mon.learn || []).filter((pair) => usedMoves.has(pair[1])),
      collectPre(mon.id).filter((id) => validIds.has(id)),
    ]);
    const used = {};
    for (const key of usedMoves) {
      const move = moves[key];
      used[key] = {
        n: i18n.moves[key] || move.name,
        t: move.type,
        p: move.power,
        c: move.cat,
      };
    }
    return { species, moves: used, chart };
  }

  function hydrate(raw) {
    const map = new Map();
    for (const sp of raw.species) map.set(sp[0], sp);
    return { species: map, list: raw.species, moves: raw.moves, chart: raw.chart };
  }

  function readCache(appUrl, langUrl) {
    try {
      const raw = GM_getValue(CACHE_KEY, '');
      if (!raw) return null;
      const cached = JSON.parse(raw);
      if (cached && cached.appUrl === appUrl && cached.langUrl === langUrl && cached.data) {
        return hydrate(cached.data);
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  function writeCache(appUrl, langUrl, raw) {
    try {
      GM_setValue(CACHE_KEY, JSON.stringify({ appUrl, langUrl, data: raw }));
    } catch (error) {
      // Cache is optional; the script still works without it.
    }
  }

  function loadData() {
    if (data) return Promise.resolve(data);
    if (dataPromise) return dataPromise;
    dataPromise = (async () => {
      const appUrl = findAppUrl();
      if (!appUrl) throw new Error('找不到游戏数据脚本');
      const langUrl = await findLangUrl();
      const cached = readCache(appUrl, langUrl);
      if (cached) {
        data = cached;
        return data;
      }
      const [appText, langText] = await Promise.all([fetchText(appUrl), fetchText(langUrl)]);
      const pokedex = parseLiteral(appText, 'POKEDEX=[', '[', ']');
      const moves = parseLiteral(appText, 'MOVES={', '{', '}');
      const chart = parseLiteral(appText, 'TYPE_CHART={', '{', '}');
      const evolutions = parseLiteral(appText, 'EVOLUTIONS={', '{', '}');
      const i18n = parseLiteral(langText, '["zh-Hans"]=', '{', '}');
      if (!i18n.pokemon || !i18n.moves) throw new Error('中文图鉴数据不完整');
      const raw = buildRawData(pokedex, moves, chart, evolutions, i18n);
      writeCache(appUrl, langUrl, raw);
      data = hydrate(raw);
      return data;
    })().catch((error) => {
      dataPromise = null;
      throw error;
    });
    return dataPromise;
  }

  function init() {
    if (document.getElementById('pcq-root')) return;
    injectCss();
    buildUi();
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('打开克制查询', openPanel);
    }
    document.addEventListener('keydown', onDocKeyDown, true);
    document.addEventListener('pointerdown', onDocPointerDown, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
