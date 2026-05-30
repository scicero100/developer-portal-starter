import * as React from 'react';

const STORAGE_KEY = 'btc_trader_state';
const STARTING_CASH = 10000;
const PRICE_HISTORY_MAX = 60;
const REFRESH_INTERVAL_MS = 15000;

interface Trade {
  id: number;
  type: 'BUY' | 'SELL';
  btcAmount: number;
  price: number;
  total: number;
  timestamp: number;
}

interface State {
  cash: number;
  btcHeld: number;
  trades: Trade[];
  priceHistory: { price: number; timestamp: number }[];
}

function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { cash: STARTING_CASH, btcHeld: 0, trades: [], priceHistory: [] };
}

function saveState(s: State) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
}

function PriceChart({ history }: { history: { price: number; timestamp: number }[] }) {
  if (history.length < 2) {
    return (
      <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: 13 }}>
        Waiting for price data…
      </div>
    );
  }

  const W = 600;
  const H = 120;
  const pad = { top: 10, right: 10, bottom: 20, left: 60 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const prices = history.map((h) => h.price);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const range = maxP - minP || 1;

  const toX = (i: number) => pad.left + (i / (history.length - 1)) * innerW;
  const toY = (p: number) => pad.top + innerH - ((p - minP) / range) * innerH;

  const points = history.map((h, i) => `${toX(i)},${toY(h.price)}`).join(' ');
  const areaPoints = `${toX(0)},${pad.top + innerH} ${points} ${toX(history.length - 1)},${pad.top + innerH}`;

  const first = history[0].price;
  const last = history[history.length - 1].price;
  const up = last >= first;
  const color = up ? '#22c55e' : '#ef4444';

  const labelY = [minP, (minP + maxP) / 2, maxP];
  const formatK = (v: number) => v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: H, display: 'block' }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {labelY.map((v, i) => (
        <g key={i}>
          <line x1={pad.left} y1={toY(v)} x2={W - pad.right} y2={toY(v)} stroke="#333" strokeDasharray="3 3" />
          <text x={pad.left - 4} y={toY(v) + 4} textAnchor="end" fill="#888" fontSize={10}>{formatK(v)}</text>
        </g>
      ))}
      <polygon points={areaPoints} fill="url(#areaGrad)" />
      <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={toX(history.length - 1)} cy={toY(last)} r={4} fill={color} />
    </svg>
  );
}

function fmt(n: number, decimals = 2) {
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtUSD(n: number) {
  return '$' + fmt(n, 2);
}

function fmtBTC(n: number) {
  return fmt(n, 6) + ' BTC';
}

export function BitcoinTrader() {
  const [state, setState] = React.useState<State>(() => loadState());
  const [price, setPrice] = React.useState<number | null>(null);
  const [prevPrice, setPrevPrice] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [amount, setAmount] = React.useState('');
  const [mode, setMode] = React.useState<'USD' | 'BTC'>('USD');
  const [lastFlash, setLastFlash] = React.useState<'up' | 'down' | null>(null);
  const tradeIdRef = React.useRef(Date.now());

  const fetchPrice = React.useCallback(async () => {
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
        { cache: 'no-store' }
      );
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      const newPrice: number = data.bitcoin.usd;
      setPrevPrice((prev) => {
        if (prev !== null) setLastFlash(newPrice > prev ? 'up' : newPrice < prev ? 'down' : null);
        return newPrice;
      });
      setPrice(newPrice);
      setState((s) => {
        const entry = { price: newPrice, timestamp: Date.now() };
        const priceHistory = [...s.priceHistory, entry].slice(-PRICE_HISTORY_MAX);
        const next = { ...s, priceHistory };
        saveState(next);
        return next;
      });
      setError(null);
      setLoading(false);
    } catch (e) {
      setError('Could not fetch price — retrying…');
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchPrice();
    const id = setInterval(fetchPrice, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchPrice]);

  React.useEffect(() => {
    if (lastFlash) {
      const t = setTimeout(() => setLastFlash(null), 800);
      return () => clearTimeout(t);
    }
  }, [lastFlash]);

  const portfolioValue = price !== null ? state.cash + state.btcHeld * price : state.cash;
  const totalInvested = STARTING_CASH;
  const pnl = portfolioValue - totalInvested;
  const pnlPct = (pnl / totalInvested) * 100;

  const parsedAmount = parseFloat(amount) || 0;
  const btcToBuy = mode === 'USD' ? (price ? parsedAmount / price : 0) : parsedAmount;
  const usdCost = mode === 'USD' ? parsedAmount : (price ? parsedAmount * price : 0);

  function executeTrade(type: 'BUY' | 'SELL') {
    if (!price || parsedAmount <= 0) return;
    const btcAmt = type === 'BUY' ? btcToBuy : parsedAmount;
    const usdTotal = btcAmt * price;

    setState((s) => {
      if (type === 'BUY') {
        if (usdTotal > s.cash) return s;
        const trade: Trade = { id: ++tradeIdRef.current, type, btcAmount: btcAmt, price, total: usdTotal, timestamp: Date.now() };
        const next = { ...s, cash: s.cash - usdTotal, btcHeld: s.btcHeld + btcAmt, trades: [trade, ...s.trades].slice(0, 50) };
        saveState(next);
        return next;
      } else {
        if (btcAmt > s.btcHeld) return s;
        const trade: Trade = { id: ++tradeIdRef.current, type, btcAmount: btcAmt, price, total: usdTotal, timestamp: Date.now() };
        const next = { ...s, cash: s.cash + usdTotal, btcHeld: s.btcHeld - btcAmt, trades: [trade, ...s.trades].slice(0, 50) };
        saveState(next);
        return next;
      }
    });
    setAmount('');
  }

  function reset() {
    const fresh: State = { cash: STARTING_CASH, btcHeld: 0, trades: [], priceHistory: state.priceHistory };
    saveState(fresh);
    setState(fresh);
  }

  const priceFlashColor = lastFlash === 'up' ? '#22c55e' : lastFlash === 'down' ? '#ef4444' : '#f7931a';

  const canBuy = !loading && parsedAmount > 0 && usdCost <= state.cash;
  const canSell = !loading && parsedAmount > 0 && (mode === 'BTC' ? parsedAmount <= state.btcHeld : (price ? parsedAmount / price <= state.btcHeld : false));

  const styles: Record<string, React.CSSProperties> = {
    root: { fontFamily: 'system-ui, sans-serif', background: '#0f0f0f', color: '#e5e5e5', borderRadius: 12, padding: 24, maxWidth: 700, margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
    title: { fontSize: 22, fontWeight: 700, color: '#f7931a', margin: 0 },
    subtitle: { fontSize: 13, color: '#888', marginTop: 2 },
    priceBox: { textAlign: 'right' as const },
    priceValue: { fontSize: 28, fontWeight: 800, color: priceFlashColor, transition: 'color 0.3s' },
    priceLabel: { fontSize: 11, color: '#888', textTransform: 'uppercase' as const, letterSpacing: 1 },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 },
    statCard: { background: '#1a1a1a', borderRadius: 8, padding: '12px 16px' },
    statLabel: { fontSize: 11, color: '#888', textTransform: 'uppercase' as const, letterSpacing: 1, marginBottom: 4 },
    statValue: { fontSize: 16, fontWeight: 700 },
    chartBox: { background: '#1a1a1a', borderRadius: 8, padding: 12, marginBottom: 20 },
    chartTitle: { fontSize: 11, color: '#888', textTransform: 'uppercase' as const, letterSpacing: 1, marginBottom: 8 },
    tradeBox: { background: '#1a1a1a', borderRadius: 8, padding: 16, marginBottom: 20 },
    tradeTitle: { fontSize: 13, fontWeight: 600, marginBottom: 12 },
    modeToggle: { display: 'flex', gap: 0, marginBottom: 10, borderRadius: 6, overflow: 'hidden', border: '1px solid #333' },
    modeBtn: (active: boolean): React.CSSProperties => ({ flex: 1, padding: '6px 0', fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', background: active ? '#f7931a' : 'transparent', color: active ? '#000' : '#888', transition: 'all 0.15s' }),
    inputRow: { display: 'flex', gap: 8, marginBottom: 10 },
    input: { flex: 1, background: '#111', border: '1px solid #333', borderRadius: 6, color: '#e5e5e5', fontSize: 15, padding: '8px 12px', outline: 'none' },
    hint: { fontSize: 12, color: '#888', marginBottom: 10 },
    btnRow: { display: 'flex', gap: 8 },
    btn: (color: string, disabled: boolean): React.CSSProperties => ({ flex: 1, padding: '10px 0', borderRadius: 6, border: 'none', fontSize: 14, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer', background: disabled ? '#2a2a2a' : color, color: disabled ? '#555' : '#fff', transition: 'all 0.15s' }),
    historyBox: { background: '#1a1a1a', borderRadius: 8, padding: 16 },
    historyTitle: { fontSize: 13, fontWeight: 600, marginBottom: 10 },
    tradeRow: { display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '6px 0', borderBottom: '1px solid #222' },
    resetBtn: { background: 'none', border: '1px solid #333', borderRadius: 6, color: '#888', fontSize: 11, padding: '4px 10px', cursor: 'pointer', marginTop: 12 },
  };

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>BTC Trader</h2>
          <div style={styles.subtitle}>Paper trading · Real prices · $10k starting cash</div>
        </div>
        <div style={styles.priceBox}>
          <div style={styles.priceLabel}>BTC / USD</div>
          {loading ? (
            <div style={{ color: '#888', fontSize: 18 }}>Loading…</div>
          ) : error ? (
            <div style={{ color: '#ef4444', fontSize: 13 }}>{error}</div>
          ) : (
            <div style={styles.priceValue}>{price ? fmtUSD(price) : '—'}</div>
          )}
          <div style={{ fontSize: 11, color: '#555', marginTop: 2 }}>Refreshes every 15s</div>
        </div>
      </div>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>Cash</div>
          <div style={styles.statValue}>{fmtUSD(state.cash)}</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>BTC held</div>
          <div style={{ ...styles.statValue, color: '#f7931a' }}>{fmtBTC(state.btcHeld)}</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statLabel}>P&amp;L</div>
          <div style={{ ...styles.statValue, color: pnl >= 0 ? '#22c55e' : '#ef4444' }}>
            {pnl >= 0 ? '+' : ''}{fmtUSD(pnl)}<br />
            <span style={{ fontSize: 12 }}>({pnlPct >= 0 ? '+' : ''}{fmt(pnlPct)}%)</span>
          </div>
        </div>
      </div>

      <div style={styles.chartBox}>
        <div style={styles.chartTitle}>Price History (last {state.priceHistory.length} readings)</div>
        <PriceChart history={state.priceHistory} />
      </div>

      <div style={styles.tradeBox}>
        <div style={styles.tradeTitle}>Place a Trade</div>
        <div style={styles.modeToggle}>
          <button style={styles.modeBtn(mode === 'USD')} onClick={() => { setMode('USD'); setAmount(''); }}>Amount in USD</button>
          <button style={styles.modeBtn(mode === 'BTC')} onClick={() => { setMode('BTC'); setAmount(''); }}>Amount in BTC</button>
        </div>
        <div style={styles.inputRow}>
          <input
            style={styles.input}
            type="number"
            min="0"
            step={mode === 'USD' ? '100' : '0.0001'}
            placeholder={mode === 'USD' ? 'e.g. 500 USD' : 'e.g. 0.005 BTC'}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        {parsedAmount > 0 && price && (
          <div style={styles.hint}>
            {mode === 'USD'
              ? `≈ ${fmtBTC(btcToBuy)} @ ${fmtUSD(price)}`
              : `≈ ${fmtUSD(usdCost)} @ ${fmtUSD(price)}`}
          </div>
        )}
        <div style={styles.btnRow}>
          <button style={styles.btn('#22c55e', !canBuy)} onClick={() => canBuy && executeTrade('BUY')} disabled={!canBuy}>
            BUY BTC
          </button>
          <button style={styles.btn('#ef4444', !canSell)} onClick={() => canSell && executeTrade('SELL')} disabled={!canSell}>
            SELL BTC
          </button>
        </div>
        {!canBuy && parsedAmount > 0 && mode === 'USD' && usdCost > state.cash && (
          <div style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>Insufficient cash (need {fmtUSD(usdCost)})</div>
        )}
        {!canSell && parsedAmount > 0 && (mode === 'BTC' ? parsedAmount > state.btcHeld : (price && parsedAmount / price > state.btcHeld)) && (
          <div style={{ color: '#ef4444', fontSize: 12, marginTop: 8 }}>Insufficient BTC (held: {fmtBTC(state.btcHeld)})</div>
        )}
      </div>

      <div style={styles.historyBox}>
        <div style={styles.historyTitle}>Trade History</div>
        {state.trades.length === 0 ? (
          <div style={{ color: '#555', fontSize: 13 }}>No trades yet — go long!</div>
        ) : (
          state.trades.map((t) => (
            <div key={t.id} style={styles.tradeRow}>
              <span style={{ color: t.type === 'BUY' ? '#22c55e' : '#ef4444', fontWeight: 700, width: 36 }}>{t.type}</span>
              <span style={{ color: '#f7931a' }}>{fmtBTC(t.btcAmount)}</span>
              <span>@ {fmtUSD(t.price)}</span>
              <span style={{ color: '#aaa' }}>{fmtUSD(t.total)}</span>
              <span style={{ color: '#555' }}>{new Date(t.timestamp).toLocaleTimeString()}</span>
            </div>
          ))
        )}
        <button style={styles.resetBtn} onClick={reset}>Reset portfolio</button>
      </div>
    </div>
  );
}
