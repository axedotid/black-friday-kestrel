// Markup for the board, the single-deal page and the grading notes. Every string from the
// data is escaped before it is placed in HTML; store and source links are ordinary anchors.

import { deals, SOURCES, CHECKED_DAY } from './data.js';
import { assess, checkedLabel, discount, money } from './score.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const categories = ['All', ...new Set(deals.map((d) => d.category))];
const stores = ['All', ...new Set(deals.map((d) => d.store))];

function verdictBadge(d) {
  const v = assess(d);
  return `<span class="verdict ${v.tone}" title="${escape(v.why)}">${v.label}</span>`;
}

function card(d) {
  const v = assess(d);
  const src = SOURCES[d.source];
  return `<article class="card" data-store="${escape(d.store)}" data-category="${escape(d.category)}">
    <div class="card-top"><span class="cat">${escape(d.category)}</span>${verdictBadge(d)}</div>
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    <div class="storeline">at <strong>${escape(d.store)}</strong></div>
    <div class="priceline"><span class="now">${money(d.price)}</span><s>${money(d.was)}</s><span class="off">−${discount(d)}%</span></div>
    <p class="signal"><span class="signal-tag">REAL DEAL?</span> ${escape(v.why)}</p>
    <div class="card-foot">
      <span>Checked ${checkedLabel(d.checked)}</span>
      <a class="src" href="${escape(src.url)}" target="_blank" rel="noopener">${escape(src.name)} ↗</a>
    </div>
    <a class="storebtn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} <span aria-hidden="true">↗</span></a>
  </article>`;
}

function chip(cat, active) {
  return `<button type="button" class="chip${active ? ' active' : ''}" data-cat="${escape(cat)}" aria-pressed="${active}">${escape(cat)}</button>`;
}

export function board(state, shown) {
  const lowCount = deals.filter((d) => /all-time low|lowest|new low|even lower/i.test(d.evidence)).length;
  return `<section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">BLACK FRIDAY / CYBER MONDAY · ${CHECKED_DAY}</p>
      <h1>Good deals, <em>without</em> the guesswork.</h1>
      <p class="lede">${deals.length} prices read from named sources today. Each one carries its store link, its old price, the moment it was checked — and a plain answer to the question that matters: is it really a deal?</p>
      <p class="hero-stats"><span><b>${deals.length}</b> checked deals</span><span><b>${stores.length - 1}</b> stores</span><span><b>${lowCount}</b> record lows</span></p>
    </div>
    <div class="hero-panel" aria-hidden="true">
      <div class="panel-kicker">TODAY'S READ</div>
      <div class="panel-big">−${Math.max(...deals.map(discount))}%</div>
      <div class="panel-sub">deepest cut on the board</div>
      <div class="panel-bars"><i style="height:38%"></i><i style="height:62%"></i><i style="height:46%"></i><i style="height:88%"></i><i style="height:70%"></i><i style="height:100%"></i><i style="height:54%"></i></div>
    </div>
  </section>

  <section class="controls" aria-label="Filter deals">
    <div class="searchrow">
      <label class="search"><span aria-hidden="true">⌕</span><input id="q" type="search" placeholder="Search a product, store or category…" value="${escape(state.query)}" aria-label="Search deals"></label>
      <label class="select"><span>Sort</span><select id="sort" aria-label="Sort deals">
        <option value="verdict"${state.sort === 'verdict' ? ' selected' : ''}>Best verdict first</option>
        <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
        <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
        <option value="name"${state.sort === 'name' ? ' selected' : ''}>Name A–Z</option>
      </select></label>
    </div>
    <div class="filterrow">
      <div class="chips" role="group" aria-label="Category">${categories.map((c) => chip(c, state.category === c)).join('')}</div>
      <label class="select"><span>Store</span><select id="store" aria-label="Filter by store">${stores.map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`).join('')}</select></label>
      <label class="select"><span>At least</span><select id="off" aria-label="Minimum discount">${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${state.minOff === n ? ' selected' : ''}>${n === 0 ? 'any discount' : n + '% off'}</option>`).join('')}</select></label>
      <button type="button" id="reset" class="reset">Reset</button>
    </div>
    <div class="countline"><b>${shown.length}</b> of ${deals.length} deals shown${state.query ? ` · search “${escape(state.query)}”` : ''}</div>
  </section>

  <section class="grid" id="results">${shown.length ? shown.map(card).join('') : '<p class="empty">Nothing matches those filters. Try a wider discount or another store.</p>'}</section>`;
}

export function detail(d) {
  const v = assess(d);
  const src = SOURCES[d.source];
  return `<section class="detail">
    <p class="back"><a href="#/">← Back to the board</a></p>
    <div class="detail-grid">
      <div class="detail-main">
        <p class="eyebrow">${escape(d.category)} · ${escape(d.store)}</p>
        <h1>${escape(d.title)}</h1>
        <div class="priceline big"><span class="now">${money(d.price)}</span><s>${money(d.was)}</s><span class="off">−${discount(d)}%</span></div>
        <h2>Is this really a deal?</h2>
        <p class="verdict-line"><span class="verdict ${v.tone}">${v.label}</span> ${escape(v.why)}</p>
        <h2>What the source said</h2>
        <blockquote>“${escape(d.evidence)}”</blockquote>
        <p class="condition">${escape(d.condition)}</p>
      </div>
      <aside class="detail-side">
        <div class="fact"><span>SALE PRICE</span><b>${money(d.price)}</b></div>
        <div class="fact"><span>USUAL PRICE</span><b>${money(d.was)}</b></div>
        <div class="fact"><span>DISCOUNT</span><b>${discount(d)}%</b></div>
        <div class="fact"><span>CHECKED</span><b>${checkedLabel(d.checked)}</b></div>
        <div class="fact"><span>PRICE READ IN</span><b><a href="${escape(src.url)}" target="_blank" rel="noopener">${escape(src.name)} ↗</a></b></div>
        <a class="storebtn wide" href="${escape(d.url)}" target="_blank" rel="noopener">Open at ${escape(d.store)} <span aria-hidden="true">↗</span></a>
        <p class="tiny">Store links open the product page. Prices are a snapshot, not a guarantee.</p>
      </aside>
    </div>
  </section>`;
}

export function method() {
  return `<section class="method">
    <p class="back"><a href="#/">← Back to the board</a></p>
    <p class="eyebrow">THE METHOD</p>
    <h1>How we call a deal</h1>
    <p class="lede">A percentage alone is easy to inflate. The verdict on every card combines the cut against the listed usual price with what the source itself said about price history.</p>
    <div class="tiers">
      <div><span class="verdict low">TRUE LOW</span><p>The source calls it an all-time low, lowest tracked or a new low. A small cut can still be a real record.</p></div>
      <div><span class="verdict deep">DEEP CUT</span><p>45% or more off the usual price, with no record-low claim. Strong sale; we say so without overstating it.</p></div>
      <div><span class="verdict solid">SOLID SAVE</span><p>25–44% off with no low-price evidence. Useful if you were already shopping for it.</p></div>
      <div><span class="verdict routine">ROUTINE</span><p>Under 25% and no low-price evidence. A normal sale, not a reason to rush.</p></div>
    </div>
    <h2>Sources read on ${CHECKED_DAY}</h2>
    <ul class="sources">${Object.values(SOURCES).map((s) => `<li><a href="${escape(s.url)}" target="_blank" rel="noopener">${escape(s.name)} ↗</a></li>`).join('')}</ul>
    <p class="tiny">Prices were read from these published deal sources, which name the retailer and product link. Every card shows the exact source and the time of the read.</p>
  </section>`;
}

export function missing() {
  return `<section class="method"><p class="back"><a href="#/">← Back to the board</a></p><h1>No deal at that address</h1><p class="lede">That link has no deal behind it. The <a href="#/">full board</a> is still here.</p></section>`;
}
