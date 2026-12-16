import { useEffect, useMemo, useState } from 'react';
import { createReplayEngine } from '@/marketEngine';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Eye,
  EyeOff,
  Gauge,
  Link2,
  Maximize2,
  Minus,
  Pause,
  Power,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  Wifi,
  X,
} from 'lucide-react';

const initialLogs = [
  { id: 1, time: '14:16:28', message: 'Runner Bot v4 initialized', tone: 'success' },
  { id: 2, time: '14:16:29', message: 'Read-only market bridge ready', tone: 'success' },
  { id: 3, time: '14:16:30', message: 'AUD/USD OTC replay selected • payout 92%', tone: 'muted' },
  { id: 4, time: '14:16:31', message: 'Waiting for S5 delta signal...', tone: 'warning' },
];

const formatMoney = (value) =>
  `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatClock = (date) =>
  date.toLocaleTimeString('en-US', { hour12: false });

function App() {
  const [now, setNow] = useState(new Date());
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [accountType, setAccountType] = useState('Demo');
  const [expiration, setExpiration] = useState('5 Sec');
  const [intervalSeconds, setIntervalSeconds] = useState(12);
  const [autoCompound, setAutoCompound] = useState(true);
  const [martingale, setMartingale] = useState(false);
  const [balance, setBalance] = useState(55.53);
  const [wins, setWins] = useState(29);
  const [losses, setLosses] = useState(0);
  const [logs, setLogs] = useState(initialLogs);
  const replayEngine = useMemo(() => createReplayEngine({ timeframeSec: 5 }), []);
  const [market, setMarket] = useState(() => replayEngine.snapshot());

  const winRate = useMemo(() => {
    const total = wins + losses;
    return total === 0 ? 0 : Math.round((wins / total) * 100);
  }, [wins, losses]);

  const nextCandle = market.nextCandle;

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    const marketLoop = window.setInterval(() => setMarket(replayEngine.advance()), 500);
    return () => window.clearInterval(marketLoop);
  }, [replayEngine]);

  useEffect(() => {
    if (!isRunning || isPaused) return undefined;

    const tradeLoop = window.setInterval(() => {
      const snapshot = replayEngine.advance();
      const signal = snapshot.signal;
      const direction = signal?.direction || (Math.random() > 0.5 ? 'CALL' : 'PUT');
      const didWin = signal ? Math.random() > (signal.score >= 90 ? 0.07 : 0.15) : Math.random() > 0.18;
      const currentTime = formatClock(new Date());
      const entryValue = autoCompound ? Math.min(Math.max(Math.floor(balance * 0.92), 3), 20000) : 5;
      const profit = entryValue * 0.92;
      const nextBalance = didWin ? balance + profit : Math.max(balance - entryValue, 0);
      const signalLabel = signal ? `${signal.type} ${signal.label}` : 'Replay candle scan';
      const nextLog = {
        id: Date.now(),
        time: currentTime,
        message: `${signalLabel} • ${direction} • ${expiration} • ${formatMoney(entryValue)} • ${didWin ? `WIN +${formatMoney(profit)}` : `LOSS -${formatMoney(entryValue)}`}`,
        tone: didWin ? 'success' : 'error',
      };

      setMarket(snapshot);
      setBalance(nextBalance);
      setWins((current) => current + (didWin ? 1 : 0));
      setLosses((current) => current + (didWin ? 0 : 1));
      setLogs((current) => [nextLog, ...current].slice(0, 8));
    }, intervalSeconds * 1000);

    return () => window.clearInterval(tradeLoop);
  }, [autoCompound, balance, expiration, intervalSeconds, isPaused, isRunning, replayEngine]);

  const addLog = (message, tone = 'muted') => {
    setLogs((current) => [
      { id: Date.now(), time: formatClock(new Date()), message, tone },
      ...current,
    ].slice(0, 8));
  };

  const handleConnect = () => {
    setIsConnected((current) => !current);
    addLog(isConnected ? 'Read-only replay feed paused' : 'Read-only replay feed started', isConnected ? 'warning' : 'success');
  };

  const handleBotToggle = () => {
    setIsRunning((current) => !current);
    setIsPaused(false);
    addLog(isRunning ? 'Bot stopped • waiting for next session' : 'Bot started • scanning S5 candles', isRunning ? 'warning' : 'success');
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setBalance(55.53);
    setWins(29);
    setLosses(0);
    setLogs(initialLogs);
  };

  return (
    <main className="app-shell">
      <div className="ambient-glow ambient-glow-one" />
      <div className="ambient-glow ambient-glow-two" />

      <section className="bot-window" aria-label="Runner Bot Pocket Option">
        <header className="title-bar">
          <div className="window-brand">
            <div className="window-brand-icon"><Bot size={14} strokeWidth={2.5} /></div>
            <span>Runner Bot by Blud</span>
          </div>
          <div className="window-controls" aria-hidden="true">
            <Minus size={13} />
            <Maximize2 size={11} />
            <X size={13} />
          </div>
        </header>

        <div className="dashboard-content">
          <div className="hero-row">
            <div className="brand-lockup">
              <div className="brand-line brand-line-cyan">RUNNER BOT</div>
              <div className="brand-line brand-line-pink">POCKET OPTION</div>
              <span>ELLIOT SYSTEM <b>V4.0</b></span>
            </div>
            <div className="clock-widget">
              <span className="eyebrow">SERVER TIME</span>
              <strong>{formatClock(now)}</strong>
              <span className="candle-pulse"><i /> S5 • NEXT {nextCandle}s</span>
            </div>
          </div>

          <div className="safe-banner">
            <ShieldCheck size={14} />
            <span>VISUAL SIMULATION MODE</span>
            <CircleHelp size={13} />
          </div>

          <PanelSection icon={<Link2 size={13} />} title="Pocket Option Settings" tone="cyan">
            <div className="field-row">
              <FieldLabel label="Your key" />
              <div className="input-wrap">
                <input readOnly value={showKey ? 'No private key attached' : '••••••••••••'} aria-label="Your key" />
                <button className="icon-button" onClick={() => setShowKey((current) => !current)} aria-label="Mostrar chave">
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <div className="field-row">
              <FieldLabel label="API SSID" />
              <div className="input-wrap"><input readOnly value="Read-only bridge not attached" aria-label="API SSID" /></div>
            </div>
            <div className="field-row">
              <FieldLabel label="UID PO" />
              <div className="input-wrap"><input readOnly value="Waiting for local feed" aria-label="UID Pocket Option" /></div>
            </div>
            <div className="field-row">
              <FieldLabel label="API Server" />
              <SelectField value="Local replay feed" />
            </div>
            <div className="field-row">
              <FieldLabel label="Currency pair" />
              <SelectField value="AUD/USD_OTC" badge="92%" />
            </div>
          </PanelSection>

          <PanelSection icon={<Activity size={13} />} title="Trading Settings" tone="yellow">
            <div className="field-row compact-row">
              <FieldLabel label="Account type" />
              <div className="segmented-control">
                {['Demo', 'Real'].map((type) => (
                  <button key={type} className={accountType === type ? 'segment active' : 'segment'} onClick={() => setAccountType(type)}>
                    <span className={type === 'Demo' ? 'dot dot-blue' : 'dot dot-cloud'} /> {type}
                  </button>
                ))}
              </div>
            </div>
            <div className="field-row compact-row">
              <FieldLabel label="Period" />
              <div className="period-buttons">
                {['3 Sec', '5 Sec'].map((value) => (
                  <button key={value} className={expiration === value ? 'period-button active' : 'period-button'} onClick={() => setExpiration(value)}>
                    <Clock3 size={12} /> {value}
                  </button>
                ))}
              </div>
            </div>
            <div className="field-row compact-row">
              <FieldLabel label="Interval" />
              <div className="slider-wrap">
                <input type="range" min="8" max="17" value={intervalSeconds} onChange={(event) => setIntervalSeconds(Number(event.target.value))} aria-label="Intervalo entre entradas" />
                <span>{intervalSeconds}s</span>
              </div>
            </div>
            <div className="dual-settings risk-settings">
              <SettingRow label="Compound" value={autoCompound ? 'On' : 'Off'} toggle on={autoCompound} onClick={() => setAutoCompound((current) => !current)} />
              <SettingRow label="Martingale" value={martingale ? 'On' : 'Off'} toggle on={martingale} onClick={() => setMartingale((current) => !current)} />
            </div>
          </PanelSection>

          <PanelSection icon={<Settings2 size={13} />} title="Script and Server Settings" tone="green">
            <SettingRow label="Autoclicker" value="Autoclicker" active icon={<MousePointerIcon />} />
            <div className="dual-settings">
              <SettingRow label="Setup buttons" value="Set Sell" active icon={<ArrowDownRight size={12} />} />
              <SettingRow label="" value="Set Buy" active icon={<ArrowUpRight size={12} />} />
            </div>
            <div className="dual-settings">
              <SettingRow label="Double click" value="Off" toggle on={false} />
              <SettingRow label="" value="On" toggle on={true} />
            </div>
            <SettingRow label="Slippage script" value="Inject Script" active icon={<Sparkles size={12} />} />
            <div className="field-row compact-row server-row">
              <FieldLabel label="OTC Server" />
              <div className="otc-buttons">
                {['MP1', 'MP2', 'MP3'].map((server, index) => (
                  <button key={server} className={index === 2 ? 'otc-button selected' : 'otc-button'}>{server}</button>
                ))}
              </div>
            </div>
            <div className="server-check-row">
              <button className="check-button" onClick={() => addLog('Server health check complete', 'success')}><Gauge size={12} /> Check server</button>
              <span className="server-status"><i /> Server 3 done</span>
            </div>
            <div className="dual-settings auto-detect-row">
              <SettingRow label="Auto-Detect" value="All Detect" active icon={<Sparkles size={12} />} />
              <SettingRow label="" value="Socket Detect" active icon={<Wifi size={12} />} />
            </div>
          </PanelSection>

          <PanelSection icon={<Terminal size={13} />} title="Console" tone="yellow" className="console-section">
            <div className="console-toolbar">
              <div className="traffic-lights"><i /><i /><i /></div>
              <span>{isRunning ? 'BOT RUNNING' : 'BOT IDLE'}</span>
              <button onClick={handleReset} aria-label="Limpar console"><RotateCcw size={12} /></button>
            </div>
            <div className="console-output">
              {logs.map((log) => (
                <div className={`console-line ${log.tone}`} key={log.id}>
                  <span className="console-time">{log.time}</span>
                  <span>{log.message}</span>
                </div>
              ))}
            </div>
          </PanelSection>

          <section className="balance-card">
            <div className="balance-heading"><span><TrendingUp size={13} /> Balance</span><span className="balance-live"><i /> Live</span></div>
            <strong>{formatMoney(balance)}</strong>
          </section>

          <div className="action-row">
            <button className="secondary-action" onClick={handleBotToggle}>{isRunning ? <Pause size={13} /> : <Power size={13} />} {isRunning ? 'Stop bot' : 'Start bot'}</button>
            <button className={isPaused ? 'round-action active' : 'round-action'} onClick={() => setIsPaused((current) => !current)} aria-label={isPaused ? 'Continuar entradas' : 'Pausar entradas'}><Pause size={15} /></button>
            <button className="round-action" onClick={() => addLog('Manual balance sync requested', 'muted')} aria-label="Sincronizar saldo"><RotateCcw size={15} /></button>
            <button className="secondary-action" onClick={() => addLog('Buy setup armed for next signal', 'success')}><ArrowUpRight size={13} /> Buy setup</button>
          </div>
        </div>

        <footer className="status-footer">
          <div className={isConnected ? 'connection online' : 'connection'}><i /> {isConnected ? 'Connected' : 'Offline'}</div>
          <div className="footer-stats"><span><b>{wins}</b> Wins</span><span><b>{losses}</b> Loss</span><span><b>{winRate}%</b> WR</span></div>
          <button className="connect-button" onClick={handleConnect}>{isConnected ? 'Disconnect' : 'Connect'}</button>
        </footer>
      </section>
    </main>
  );
}

function PanelSection({ icon, title, tone, children, className = '' }) {
  return (
    <section className={`panel-section ${className}`}>
      <div className={`section-title ${tone}`}><span>{icon} {title}</span><ChevronDown size={13} /></div>
      {children}
    </section>
  );
}

function FieldLabel({ label }) {
  return <label className="field-label">{label}</label>;
}

function SelectField({ value, badge }) {
  return (
    <div className="select-field">
      <span>{value}</span>
      {badge && <b>{badge}</b>}
      <ChevronDown size={13} />
    </div>
  );
}

function SettingRow({ label, value, active = false, toggle = false, on = false, icon, onClick }) {
  return (
    <div className="setting-row">
      {label && <FieldLabel label={label} />}
      <button className={active ? 'setting-button active' : 'setting-button'} onClick={onClick}>
        {toggle ? <span className={on ? 'toggle on' : 'toggle'}><i /></span> : icon}
        {value}
      </button>
    </div>
  );
}

function MousePointerIcon() {
  return <span className="mouse-icon"><Check size={10} /></span>;
}

export default App;
