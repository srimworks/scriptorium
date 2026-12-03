import type { RepoFile } from '../types/necro';

export interface HauntedRepo {
  id: string;
  label: string;
  description: string;
  files: RepoFile[];
}

// ─── crypt-commerce-api ──────────────────────────────────────────────────────

const cryptCommerceFiles: RepoFile[] = [
  {
    path: 'package.json',
    content: JSON.stringify(
      {
        name: 'crypt-commerce-api',
        version: '1.0.0',
        dependencies: {
          react: '^18.0.0',
          'react-dom': '^18.0.0',
          express: '^4.18.0',
          lodash: '^4.17.21',
          'dead-sdk': '^2.0.0',
          axios: '^1.6.0',
          cors: '^2.8.5',
        },
      },
      null,
      2
    ),
  },
  {
    path: 'src/index.ts',
    content: `import { createServer } from './server';
import { connectDatabase } from './database';

async function main() {
  const db = await connectDatabase();
  const app = createServer(db);
  app.listen(3000, () => {
    console.log('Crypt Commerce API awakened on port 3000');
  });
}

main();
`,
  },
  {
    path: 'src/server.ts',
    content: `import express from 'express';
import cors from 'cors';
import { ProductRouter } from './routes/products';
import { OrderRouter } from './routes/orders';
import type { Database } from './database';

export function createServer(db: Database): express.Application {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/products', new ProductRouter(db).router);
  app.use('/orders', new OrderRouter(db).router);
  return app;
}

// FIXME: add authentication middleware before launch
// TODO: rate limiting per IP is missing
`,
  },
  {
    path: 'src/database.ts',
    content: `export interface Database {
  query: (sql: string, params?: unknown[]) => Promise<unknown[]>;
  close: () => Promise<void>;
}

export async function connectDatabase(): Promise<Database> {
  // HACK: in-memory stub until real DB migration is done
  const store = new Map<string, unknown>();
  return {
    query: async (sql: string, _params?: unknown[]) => {
      console.log('Query:', sql);
      return [...store.values()];
    },
    close: async () => { store.clear(); },
  };
}

export function buildConnectionString(
  host: string,
  port: number,
  dbName: string,
  user: string,
  password: string,
  ssl: boolean,
  timeout: number,
  poolSize: number
): string {
  // XXX: this function has grown out of control
  if (!host) throw new Error('host required');
  if (port <= 0 || port > 65535) {
    if (ssl) {
      return \`postgresql://\${user}:\${password}@\${host}:443/\${dbName}?pool=\${poolSize}&timeout=\${timeout}\`;
    } else {
      throw new Error('invalid port without ssl');
    }
  }
  if (timeout < 0) {
    if (poolSize > 10) {
      return \`postgresql://\${user}@\${host}:\${port}/\${dbName}?pool=\${poolSize}\`;
    } else if (poolSize > 5) {
      return \`postgresql://\${user}@\${host}:\${port}/\${dbName}\`;
    } else {
      timeout = 30;
    }
  }
  if (ssl && poolSize > 0 && timeout > 0) {
    if (host.includes('prod')) {
      return \`postgresql://\${user}:\${password}@\${host}:\${port}/\${dbName}?ssl=true&pool=\${poolSize}&timeout=\${timeout}\`;
    } else if (host.includes('staging')) {
      return \`postgresql://\${user}:\${password}@\${host}:\${port}/\${dbName}?ssl=true&pool=\${poolSize}\`;
    } else {
      return \`postgresql://\${user}:\${password}@\${host}:\${port}/\${dbName}?ssl=true\`;
    }
  }
  return \`postgresql://\${user}@\${host}:\${port}/\${dbName}\`;
}

export function formatQueryResult(rows: unknown[]): string {
  return JSON.stringify(rows, null, 2);
}

export function validateQueryParams(params: unknown[]): boolean {
  return params.every(p => p !== null && p !== undefined);
}
`,
  },
  {
    path: 'src/routes/products.ts',
    content: `import { Router } from 'express';
import { CryptProduct } from '../models/product';
import { validateProductInput } from '../utils/validators';
import type { Database } from '../database';

export class ProductRouter {
  router: Router;
  constructor(private db: Database) {
    this.router = Router();
    this.setup();
  }
  private setup(): void {
    this.router.get('/', async (_req, res) => {
      const rows = await this.db.query('SELECT * FROM products');
      res.json(rows);
    });
    this.router.post('/', async (req, res) => {
      const input = validateProductInput(req.body as Record<string, unknown>);
      const p = new CryptProduct(input.name, input.price, input.cursedLevel);
      await this.db.query('INSERT INTO products VALUES (?, ?, ?)', [p.name, p.price, p.cursedLevel]);
      res.status(201).json(p);
    });
  }
}
`,
  },
  {
    path: 'src/routes/orders.ts',
    content: `import { Router } from 'express';
import type { Database } from '../database';

export class OrderRouter {
  router: Router;
  constructor(private db: Database) {
    this.router = Router();
    this.setup();
  }
  private setup(): void {
    this.router.get('/', async (_req, res) => {
      const rows = await this.db.query('SELECT * FROM orders');
      res.json(rows);
    });
  }
}

// TODO: implement order creation endpoint
`,
  },
  {
    path: 'src/models/product.ts',
    content: `export class CryptProduct {
  constructor(
    public name: string,
    public price: number,
    public cursedLevel: number
  ) {}

  toJSON(): Record<string, unknown> {
    return { name: this.name, price: this.price, cursedLevel: this.cursedLevel };
  }
}

export interface ProductDTO {
  id: string;
  name: string;
  price: number;
  cursedLevel: number;
  createdAt: string;
}

export type ProductStatus = 'cursed' | 'exorcised' | 'unknown';

export function computeProductRisk(product: CryptProduct): number {
  return product.cursedLevel * product.price * 0.01;
}

export function formatProductLabel(p: CryptProduct): string {
  return \`[\${p.cursedLevel}★] \${p.name} — $\${p.price.toFixed(2)}\`;
}

export function isHighRisk(product: CryptProduct): boolean {
  return computeProductRisk(product) > 50;
}

export function archiveProduct(product: CryptProduct): ProductDTO {
  return {
    id: Math.random().toString(36).slice(2),
    name: product.name,
    price: product.price,
    cursedLevel: product.cursedLevel,
    createdAt: new Date().toISOString(),
  };
}
`,
  },
  {
    path: 'src/utils/validators.ts',
    content: `export interface ProductInput {
  name: string;
  price: number;
  cursedLevel: number;
}

export function validateProductInput(raw: Record<string, unknown>): ProductInput {
  const name = typeof raw.name === 'string' ? raw.name : 'Unknown Relic';
  const price = typeof raw.price === 'number' ? raw.price : 0;
  const cursedLevel = typeof raw.cursedLevel === 'number' ? raw.cursedLevel : 1;
  return { name, price, cursedLevel };
}

export function sanitizeString(input: string): string {
  return input.replace(/[<>&"']/g, '');
}

export function parseNumericField(value: unknown, fallback: number): number {
  const n = Number(value);
  return isNaN(n) ? fallback : n;
}

export function validateEmail(email: string): boolean {
  return /^[^@]+@[^@]+\.[^@]+$/.test(email);
}

export function validateCursedLevel(level: number): boolean {
  return level >= 1 && level <= 13;
}

export function normalizeSlug(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}
`,
  },
  {
    path: 'src/utils/cryptoCurrency.ts',
    content: `// HACK: placeholder currency converter — replace with real API
export function convertToGoldCoins(usd: number): number {
  return usd * 42.666;
}

export function formatGoldCoins(amount: number): string {
  return \`\${amount.toFixed(2)} ☽ Gold Coins\`;
}

export function computeExchangeFee(amount: number, tier: string): number {
  if (tier === 'platinum') return amount * 0.005;
  if (tier === 'gold') return amount * 0.01;
  if (tier === 'silver') return amount * 0.02;
  return amount * 0.03;
}
`,
  },
  {
    path: 'src/services/ghostAnalytics.ts',
    content: `// TODO: wire up to real analytics pipeline
export interface AnalyticsEvent {
  eventName: string;
  payload: Record<string, unknown>;
  timestamp: number;
}

export function trackEvent(event: AnalyticsEvent): void {
  console.log('[GhostAnalytics]', event);
}

export function batchTrackEvents(events: AnalyticsEvent[]): void {
  events.forEach(trackEvent);
}

export interface AnalyticsDashboard {
  totalEvents: number;
  uniqueSessions: number;
  conversionRate: number;
}

export function buildDashboard(events: AnalyticsEvent[]): AnalyticsDashboard {
  return {
    totalEvents: events.length,
    uniqueSessions: new Set(events.map(e => e.payload['sessionId'])).size,
    conversionRate: 0,
  };
}
`,
  },
];

// ─── phantom-state-machine ────────────────────────────────────────────────────

const phantomStateMachineFiles: RepoFile[] = [
  {
    path: 'package.json',
    content: JSON.stringify(
      {
        name: 'phantom-state-machine',
        version: '0.3.1',
        dependencies: {
          react: '^18.0.0',
          'react-dom': '^18.0.0',
          xstate: '^5.0.0',
          immer: '^10.0.0',
          'redux-saga': '^1.3.0',
          zustand: '^4.4.0',
        },
      },
      null,
      2
    ),
  },
  {
    path: 'src/index.ts',
    content: `import { PhantomMachine } from './machine/phantom';
import { StateRenderer } from './render/stateRenderer';

const machine = new PhantomMachine();
const renderer = new StateRenderer(machine);
renderer.start();
`,
  },
  {
    path: 'src/machine/phantom.ts',
    content: `import { BaseState } from './baseState';
import { TransitionTable } from './transitions';
import { EventBus } from '../events/eventBus';

export class PhantomMachine {
  private state: BaseState;
  private transitions: TransitionTable;
  private bus: EventBus;

  constructor() {
    this.state = new BaseState('DORMANT');
    this.transitions = new TransitionTable();
    this.bus = new EventBus();
    this.registerTransitions();
  }

  private registerTransitions(): void {
    this.transitions.add('DORMANT', 'AWAKEN', 'HAUNTING');
    this.transitions.add('HAUNTING', 'EXORCISE', 'DORMANT');
    this.transitions.add('HAUNTING', 'POSSESS', 'POSSESSING');
    this.transitions.add('POSSESSING', 'RELEASE', 'DORMANT');
  }

  dispatch(event: string): void {
    const next = this.transitions.resolve(this.state.name, event);
    if (next) {
      this.state = new BaseState(next);
      this.bus.emit('stateChange', next);
    }
  }

  getState(): string {
    return this.state.name;
  }
}

// FIXME: Persistence layer for phantom state snapshots is not implemented
`,
  },
  {
    path: 'src/machine/baseState.ts',
    content: `export class BaseState {
  constructor(public name: string) {}
  toString(): string { return \`[State: \${this.name}]\`; }
}

export interface StateSnapshot {
  name: string;
  enteredAt: number;
  metadata: Record<string, unknown>;
}

export function serializeState(state: BaseState): StateSnapshot {
  return { name: state.name, enteredAt: Date.now(), metadata: {} };
}

export function deserializeState(snap: StateSnapshot): BaseState {
  return new BaseState(snap.name);
}

export type StateValidator = (name: string) => boolean;

export function createValidator(allowedStates: string[]): StateValidator {
  return (name: string) => allowedStates.includes(name);
}

export function mergeSnapshots(a: StateSnapshot, b: StateSnapshot): StateSnapshot {
  return { ...a, ...b, metadata: { ...a.metadata, ...b.metadata } };
}
`,
  },
  {
    path: 'src/machine/transitions.ts',
    content: `import { BaseState } from './baseState';

export class TransitionTable {
  private table = new Map<string, Map<string, string>>();

  add(from: string, event: string, to: string): void {
    if (!this.table.has(from)) this.table.set(from, new Map());
    this.table.get(from)!.set(event, to);
  }

  resolve(from: string, event: string): string | undefined {
    return this.table.get(from)?.get(event);
  }
}

export interface TransitionRule {
  from: string;
  event: string;
  to: string;
  guard?: (ctx: unknown) => boolean;
}

export function buildTransitionMap(rules: TransitionRule[]): Map<string, TransitionRule> {
  const map = new Map<string, TransitionRule>();
  for (const rule of rules) {
    map.set(\`\${rule.from}:\${rule.event}\`, rule);
  }
  return map;
}

export function validateTransitionRules(rules: TransitionRule[]): string[] {
  const errors: string[] = [];
  for (const rule of rules) {
    if (!rule.from) errors.push(\`Missing 'from' in rule \${JSON.stringify(rule)}\`);
    if (!rule.event) errors.push(\`Missing 'event' in rule \${JSON.stringify(rule)}\`);
    if (!rule.to) errors.push(\`Missing 'to' in rule \${JSON.stringify(rule)}\`);
  }
  return errors;
}

export function invertTransitionTable(rules: TransitionRule[]): TransitionRule[] {
  return rules.map(r => ({ from: r.to, event: \`un_\${r.event}\`, to: r.from }));
}

export function computeReachableStates(
  initial: string,
  rules: TransitionRule[]
): Set<string> {
  const visited = new Set<string>();
  const queue = [initial];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const rule of rules) {
      if (rule.from === current && !visited.has(rule.to)) {
        queue.push(rule.to);
      }
    }
  }
  return visited;
}

export type TransitionMiddleware = (
  from: string,
  event: string,
  to: string
) => void;
`,
  },
  {
    path: 'src/events/eventBus.ts',
    content: `type Listener = (data: unknown) => void;

export class EventBus {
  private listeners = new Map<string, Listener[]>();

  on(event: string, fn: Listener): void {
    const existing = this.listeners.get(event) ?? [];
    this.listeners.set(event, [...existing, fn]);
  }

  off(event: string, fn: Listener): void {
    const existing = this.listeners.get(event) ?? [];
    this.listeners.set(event, existing.filter(l => l !== fn));
  }

  emit(event: string, data: unknown): void {
    for (const fn of this.listeners.get(event) ?? []) {
      fn(data);
    }
  }
}

export function createOneTimeListener(
  bus: EventBus,
  event: string,
  fn: Listener
): () => void {
  const wrapper: Listener = (data) => {
    fn(data);
    bus.off(event, wrapper);
  };
  bus.on(event, wrapper);
  return () => bus.off(event, wrapper);
}
`,
  },
  {
    path: 'src/render/stateRenderer.ts',
    content: `import type { PhantomMachine } from '../machine/phantom';

export class StateRenderer {
  constructor(private machine: PhantomMachine) {}

  start(): void {
    setInterval(() => {
      console.log('Current state:', this.machine.getState());
    }, 1000);
  }
}

// TODO: implement DOM/canvas rendering for state visualizer
`,
  },
  {
    path: 'src/utils/deepFreeze.ts',
    content: `// XXX: recursive deep freeze may cause performance issues on large trees
export function deepFreeze<T>(obj: T): Readonly<T> {
  if (obj === null || typeof obj !== 'object') return obj;
  for (const key of Object.getOwnPropertyNames(obj)) {
    deepFreeze((obj as Record<string, unknown>)[key]);
  }
  return Object.freeze(obj);
}

export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export function shallowEqual(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every(k => a[k] === b[k]);
}

export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const k of keys) result[k] = obj[k];
  return result;
}

export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };
  for (const k of keys) delete (result as Record<string, unknown>)[k as string];
  return result as Omit<T, K>;
}

export function computeComplexTransition(
  current: string,
  event: string,
  context: Record<string, unknown>,
  guards: Array<(s: string, e: string, c: Record<string, unknown>) => boolean>,
  actions: Array<(s: string, e: string, c: Record<string, unknown>) => string>,
  fallback: string,
  maxDepth: number
): string {
  // XXX: This function is intentionally a frankenstein monster for demo
  if (maxDepth <= 0) return fallback;
  if (!current || !event) return fallback;
  for (let i = 0; i < guards.length; i++) {
    if (guards[i](current, event, context)) {
      if (i < actions.length) {
        const next = actions[i](current, event, context);
        if (next === current) {
          if (context['retry'] === true) {
            return computeComplexTransition(next, event, context, guards, actions, fallback, maxDepth - 1);
          } else if (context['bail'] === true) {
            return fallback;
          } else {
            return next;
          }
        }
        return next;
      }
    } else if (i === guards.length - 1) {
      return fallback;
    }
  }
  return fallback;
}
`,
  },
  {
    path: 'src/persistence/snapshotStore.ts',
    content: `import type { StateSnapshot } from '../machine/baseState';

export interface SnapshotStore {
  save: (key: string, snapshot: StateSnapshot) => void;
  load: (key: string) => StateSnapshot | undefined;
  list: () => string[];
  clear: () => void;
}

export function createMemorySnapshotStore(): SnapshotStore {
  const store = new Map<string, StateSnapshot>();
  return {
    save: (key, snapshot) => store.set(key, snapshot),
    load: (key) => store.get(key),
    list: () => [...store.keys()],
    clear: () => store.clear(),
  };
}

export function createSerializedStore(raw: string): SnapshotStore {
  const data = JSON.parse(raw) as Record<string, StateSnapshot>;
  const map = new Map(Object.entries(data));
  return {
    save: (key, snapshot) => map.set(key, snapshot),
    load: (key) => map.get(key),
    list: () => [...map.keys()],
    clear: () => map.clear(),
  };
}

export function exportStore(store: SnapshotStore): string {
  const keys = store.list();
  const obj: Record<string, StateSnapshot> = {};
  for (const k of keys) {
    const v = store.load(k);
    if (v) obj[k] = v;
  }
  return JSON.stringify(obj, null, 2);
}
`,
  },
];

// ─── cursed-dashboard-ui ──────────────────────────────────────────────────────

const cursedDashboardFiles: RepoFile[] = [
  {
    path: 'package.json',
    content: JSON.stringify(
      {
        name: 'cursed-dashboard-ui',
        version: '2.1.0',
        dependencies: {
          react: '^18.0.0',
          'react-dom': '^18.0.0',
          'chart.js': '^4.4.0',
          'd3': '^7.9.0',
          'moment': '^2.29.4',
          'react-query': '^3.39.3',
          'styled-components': '^6.1.0',
          'react-beautiful-dnd': '^13.1.1',
        },
      },
      null,
      2
    ),
  },
  {
    path: 'src/index.tsx',
    content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import { Dashboard } from './components/Dashboard';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Dashboard />
  </React.StrictMode>
);
`,
  },
  {
    path: 'src/components/Dashboard.tsx',
    content: `import React from 'react';
import { MetricsPanel } from './MetricsPanel';
import { CursedChart } from './CursedChart';
import { useDashboardData } from '../hooks/useDashboardData';

export function Dashboard(): React.JSX.Element {
  const { metrics, isLoading } = useDashboardData();

  if (isLoading) return <div className="loading">Summoning data...</div>;

  return (
    <div className="dashboard">
      <h1>Cursed Dashboard</h1>
      <MetricsPanel metrics={metrics} />
      <CursedChart data={metrics.chartData} />
    </div>
  );
}
`,
  },
  {
    path: 'src/components/MetricsPanel.tsx',
    content: `import React from 'react';
import type { DashboardMetrics } from '../types/dashboard';

interface Props {
  metrics: DashboardMetrics;
}

export function MetricsPanel({ metrics }: Props): React.JSX.Element {
  return (
    <div className="metrics-panel">
      <div className="metric-card">
        <span>Total Souls</span>
        <strong>{metrics.totalSouls}</strong>
      </div>
      <div className="metric-card">
        <span>Cursed Items</span>
        <strong>{metrics.cursedItems}</strong>
      </div>
      <div className="metric-card">
        <span>Exorcism Rate</span>
        <strong>{(metrics.exorcismRate * 100).toFixed(1)}%</strong>
      </div>
    </div>
  );
}

export function MetricCard({ label, value }: { label: string; value: string | number }): React.JSX.Element {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
`,
  },
  {
    path: 'src/components/CursedChart.tsx',
    content: `import React, { useRef, useEffect } from 'react';

interface ChartPoint {
  label: string;
  value: number;
}

interface Props {
  data: ChartPoint[];
}

export function CursedChart({ data }: Props): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const max = Math.max(...data.map(d => d.value), 1);
    data.forEach((point, i) => {
      const x = (i / data.length) * canvas.width;
      const h = (point.value / max) * canvas.height;
      ctx.fillStyle = '#A78BFA';
      ctx.fillRect(x, canvas.height - h, canvas.width / data.length - 2, h);
    });
  }, [data]);

  return <canvas ref={canvasRef} width={800} height={300} />;
}

export function ChartLegend({ items }: { items: Array<{ label: string; color: string }> }): React.JSX.Element {
  return (
    <div className="chart-legend">
      {items.map(item => (
        <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 12, height: 12, backgroundColor: item.color, display: 'inline-block' }} />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
`,
  },
  {
    path: 'src/hooks/useDashboardData.ts',
    content: `import { useState, useEffect } from 'react';
import type { DashboardMetrics } from '../types/dashboard';
import { generateMockMetrics } from '../utils/mockData';

export function useDashboardData(): { metrics: DashboardMetrics; isLoading: boolean } {
  const [metrics, setMetrics] = useState<DashboardMetrics>(generateMockMetrics());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMetrics(generateMockMetrics());
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return { metrics, isLoading };
}

// TODO: replace mock data with real API endpoint
`,
  },
  {
    path: 'src/types/dashboard.ts',
    content: `export interface ChartPoint {
  label: string;
  value: number;
}

export interface DashboardMetrics {
  totalSouls: number;
  cursedItems: number;
  exorcismRate: number;
  chartData: ChartPoint[];
  lastUpdated: string;
}

export type WidgetType = 'metric' | 'chart' | 'table' | 'gauge';

export interface WidgetConfig {
  id: string;
  type: WidgetType;
  title: string;
  refreshInterval?: number;
}

export interface DashboardLayout {
  widgets: WidgetConfig[];
  columns: number;
  theme: 'dark' | 'light' | 'cursed';
}

export type SortDirection = 'asc' | 'desc';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
}
`,
  },
  {
    path: 'src/utils/mockData.ts',
    content: `import type { DashboardMetrics } from '../types/dashboard';

export function generateMockMetrics(): DashboardMetrics {
  return {
    totalSouls: Math.floor(Math.random() * 1000) + 100,
    cursedItems: Math.floor(Math.random() * 50) + 5,
    exorcismRate: Math.random() * 0.9 + 0.1,
    chartData: Array.from({ length: 12 }, (_, i) => ({
      label: \`Month \${i + 1}\`,
      value: Math.floor(Math.random() * 100),
    })),
    lastUpdated: new Date().toISOString(),
  };
}

export function generateTimeSeriesData(
  points: number,
  baseValue: number,
  variance: number
): Array<{ timestamp: number; value: number }> {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    timestamp: now - (points - i) * 60000,
    value: baseValue + (Math.random() - 0.5) * variance,
  }));
}

export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleTimeString();
}
`,
  },
  {
    path: 'src/utils/chartHelpers.ts',
    content: `// FIXME: these helpers were written for chart.js v3 and may break on v4
export function normalizeDataset(
  values: number[],
  min?: number,
  max?: number
): number[] {
  const lo = min ?? Math.min(...values);
  const hi = max ?? Math.max(...values);
  if (hi === lo) return values.map(() => 0);
  return values.map(v => (v - lo) / (hi - lo));
}

export function computeMovingAverage(values: number[], window: number): number[] {
  return values.map((_, i) => {
    const start = Math.max(0, i - window + 1);
    const slice = values.slice(start, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

export function detectAnomalies(
  values: number[],
  threshold: number
): number[] {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length);
  return values
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => Math.abs(v - mean) > threshold * std)
    .map(({ i }) => i);
}

export function buildGradientColors(start: string, end: string, steps: number): string[] {
  const toRgb = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = toRgb(start);
  const [r2, g2, b2] = toRgb(end);
  return Array.from({ length: steps }, (_, i) => {
    const t = steps > 1 ? i / (steps - 1) : 0;
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return \`#\${r.toString(16).padStart(2, '0')}\${g.toString(16).padStart(2, '0')}\${b.toString(16).padStart(2, '0')}\`;
  });
}
`,
  },
  {
    path: 'src/services/analyticsReporter.ts',
    content: `// TODO: implement analytics reporting service
// HACK: using console.log as placeholder until backend is ready
import type { DashboardMetrics } from '../types/dashboard';

export interface AnalyticsReport {
  generatedAt: string;
  metrics: DashboardMetrics;
  anomalies: number[];
  recommendations: string[];
}

export function generateReport(metrics: DashboardMetrics): AnalyticsReport {
  return {
    generatedAt: new Date().toISOString(),
    metrics,
    anomalies: [],
    recommendations: [
      'Exorcism rate below threshold — consider summoning additional priests',
      'Soul count trending upward — monitor containment capacity',
    ],
  };
}

export function formatReport(report: AnalyticsReport): string {
  return JSON.stringify(report, null, 2);
}

export function scheduleReport(
  metrics: DashboardMetrics,
  intervalMs: number,
  callback: (report: AnalyticsReport) => void
): () => void {
  const id = setInterval(() => callback(generateReport(metrics)), intervalMs);
  return () => clearInterval(id);
}

export function computeHealthScore(
  exorcismRate: number,
  cursedItems: number,
  totalSouls: number,
  anomalyCount: number,
  thresholdMultiplier: number,
  baseWeight: number
): number {
  // XXX: this scoring function has become a frankenstein monster
  if (totalSouls === 0) return 0;
  const ratio = cursedItems / totalSouls;
  if (ratio > 0.5) {
    if (anomalyCount > 10) {
      return baseWeight * (exorcismRate - 0.5) * thresholdMultiplier;
    } else if (anomalyCount > 5) {
      if (thresholdMultiplier > 2) {
        return baseWeight * exorcismRate * thresholdMultiplier * 0.8;
      } else {
        return baseWeight * exorcismRate * thresholdMultiplier;
      }
    } else {
      return baseWeight * exorcismRate;
    }
  } else if (ratio > 0.2) {
    if (anomalyCount > 10) {
      return baseWeight * (1 - ratio) * thresholdMultiplier;
    } else {
      return baseWeight * (1 - ratio);
    }
  } else {
    if (exorcismRate > 0.8 && anomalyCount === 0) {
      return 100;
    } else if (exorcismRate > 0.6) {
      return baseWeight * exorcismRate * 1.2;
    } else {
      return baseWeight * exorcismRate;
    }
  }
}
`,
  },
  {
    path: 'src/components/WidgetGrid.tsx',
    content: `import React from 'react';
import type { WidgetConfig } from '../types/dashboard';

interface Props {
  widgets: WidgetConfig[];
  columns: number;
}

export function WidgetGrid({ widgets, columns }: Props): React.JSX.Element {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: \`repeat(\${columns}, 1fr)\`,
        gap: 16,
      }}
    >
      {widgets.map(w => (
        <div key={w.id} className="widget-card">
          <h3>{w.title}</h3>
          <span className="widget-type">{w.type}</span>
        </div>
      ))}
    </div>
  );
}

export function WidgetSkeleton(): React.JSX.Element {
  return (
    <div className="widget-card widget-skeleton">
      <div className="skeleton-title" />
      <div className="skeleton-body" />
    </div>
  );
}

export function WidgetErrorBoundaryFallback({
  error,
}: {
  error: Error;
}): React.JSX.Element {
  return (
    <div className="widget-error">
      <p>Widget ritual failed: {error.message}</p>
    </div>
  );
}
`,
  },
];

// ─── Exported registry ────────────────────────────────────────────────────────

export const HAUNTED_SAMPLE_REPOS: HauntedRepo[] = [
  {
    id: 'crypt-commerce-api',
    label: '☠ Crypt Commerce API',
    description: 'A REST commerce backend haunted by phantom deps, zombie exports, and arcane complexity.',
    files: cryptCommerceFiles,
  },
  {
    id: 'phantom-state-machine',
    label: '👻 Phantom State Machine',
    description: 'A state machine library possessed by dead utility exports and unresolved FIXMEs.',
    files: phantomStateMachineFiles,
  },
  {
    id: 'cursed-dashboard-ui',
    label: '🕯 Cursed Dashboard UI',
    description: 'A React dashboard cursed with zombie chart helpers, phantom chart.js deps, and frankenstein scoring.',
    files: cursedDashboardFiles,
  },
];
