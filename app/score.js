// Price maths and the honest "is this really a deal" verdict. A record low claimed by the
// source outranks a big percentage; a big cut without a low claim is called a strong sale,
// never a record. The wording shown on a card is the reasoning, not just a badge.

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const discount = (d) => Math.round((1 - d.price / d.was) * 100);

export const checkedLabel = (iso) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  return `${date}, ${time} UTC`;
};

const claimsLow = (d) => /all-time low|lowest|new low|even lower/i.test(d.evidence);

export function assess(d) {
  const off = discount(d);
  if (claimsLow(d)) {
    return {
      label: 'TRUE LOW',
      tone: 'low',
      rank: 100 + off,
      why: `${d.evidence}. ${off}% below the ${money(d.was)} list price.`,
    };
  }
  if (off >= 45) {
    return {
      label: 'DEEP CUT',
      tone: 'deep',
      rank: 80 + off,
      why: `${off}% below ${money(d.was)}, but the source does not call it a record low — a strong sale, not a proven low.`,
    };
  }
  if (off >= 25) {
    return {
      label: 'SOLID SAVE',
      tone: 'solid',
      rank: 50 + off,
      why: `${off}% below ${money(d.was)} with no record-low claim in the source. Worth it if you need it.`,
    };
  }
  return {
    label: 'ROUTINE',
    tone: 'routine',
    rank: off,
    why: `Only ${off}% below ${money(d.was)} and no low-price evidence in the source. Wait if you can.`,
  };
}

export function filterDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  const found = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (discount(d) < state.minOff) return false;
    if (!q) return true;
    return `${d.title} ${d.store} ${d.category} ${d.evidence}`.toLowerCase().includes(q);
  });
  const by = {
    verdict: (a, b) => assess(b).rank - assess(a).rank || discount(b) - discount(a),
    discount: (a, b) => discount(b) - discount(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  return found.sort(by[state.sort] ?? by.verdict);
}
