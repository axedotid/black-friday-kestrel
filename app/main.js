// Board controller: hash routes for the board, one deal and the method page; live search and
// filters held in memory so the site needs no server and no network request to work.

import { deals } from './data.js';
import { filterDeals } from './score.js';
import { board, detail, method, missing } from './views.js';

const view = document.getElementById('view');

const state = { query: '', category: 'All', store: 'All', minOff: 0, sort: 'verdict' };

function paintBoard(scroll) {
  window.__shotReady = false;
  view.innerHTML = board(state, filterDeals(deals, state));
  document.title = 'Kestrel Deal Desk — Black Friday price board';

  const search = view.querySelector('#q');
  search.addEventListener('input', () => {
    state.query = search.value;
    const caret = search.selectionStart;
    paintBoard(false);
    const again = view.querySelector('#q');
    again.focus();
    again.setSelectionRange(caret, caret);
  });

  view.querySelector('#sort').addEventListener('change', (e) => { state.sort = e.target.value; paintBoard(false); });
  view.querySelector('#store').addEventListener('change', (e) => { state.store = e.target.value; paintBoard(false); });
  view.querySelector('#off').addEventListener('change', (e) => { state.minOff = Number(e.target.value); paintBoard(false); });
  view.querySelector('#reset').addEventListener('click', () => {
    Object.assign(state, { query: '', category: 'All', store: 'All', minOff: 0, sort: 'verdict' });
    paintBoard(false);
  });
  view.querySelectorAll('.chip').forEach((button) => {
    button.addEventListener('click', () => { state.category = button.dataset.cat; paintBoard(false); });
  });

  if (scroll) window.scrollTo(0, 0);
  window.__shotReady = true;
}

function render() {
  window.__shotReady = false;
  const hash = location.hash;
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    view.innerHTML = found ? detail(found) : missing();
    document.title = found ? `${found.title} | Kestrel Deal Desk` : 'Not found | Kestrel Deal Desk';
  } else if (hash === '#/method') {
    view.innerHTML = method();
    document.title = 'How we grade | Kestrel Deal Desk';
  } else {
    paintBoard(true);
    return;
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
