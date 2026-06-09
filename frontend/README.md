# Smart Agricultural — Frontend

> React 18 + TypeScript 6 + Vite 8 frontend cho hệ thống IoT smart greenhouse.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Folder Structure](#folder-structure)
3. [Coding Conventions](#coding-conventions)
4. [Data Fetching: React Query + WebSocket](#data-fetching-react-query--websocket)
5. [Form Handling với react-hook-form + Zod](#form-handling-với-react-hook-form--zod)
6. [State Handling Pattern](#state-handling-pattern)
7. [Error Handling Pattern](#error-handling-pattern)
8. [LeafyGreen UI — Component Guide](#leafygreen-ui--component-guide)
9. [Shared UI Components](#shared-ui-components)
10. [New Feature Checklist](#new-feature-checklist)
11. [Dev Scripts](#dev-scripts)

---

## Tech Stack

### Core

| Thư viện     | Version | Mục đích                |
| ------------ | ------- | ----------------------- |
| React        | 18      | UI framework            |
| TypeScript   | 6       | Type safety             |
| Vite         | 8       | Build tool + dev server |
| React Router | v7      | Client-side routing     |

> **React 18, không phải 19.** LeafyGreen UI chưa tương thích type với `@types/react@19`
> (mọi component LG fail `tsc -b` với `TS2786`). Vì vậy runtime + types đều pin về
> **18** (`react`, `react-dom`, `@types/react`, `@types/react-dom` = `^18`). Không bump
> lên 19 cho tới khi LeafyGreen hỗ trợ.

### Styling

**Tailwind-only.** Toàn bộ styling dùng Tailwind utility classes. **Không** CSS Modules
(`.module.css`), **không** `style={{ ... }}` với CSS variable. Component = LeafyGreen + Tailwind.

| Thư viện                       | Mục đích                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------ |
| Tailwind CSS v4                | Toàn bộ styling — layout, spacing, color, typography                           |
| `lg-tokens.css` (generated)    | Color utilities (`bg-surface-*`, `text-content-*`, `bg-mongo-green`…) sinh từ LeafyGreen qua `npm run gen:tokens` |
| `@leafygreen-ui/tokens`        | Nguồn semantic color (flip light/dark) cho codegen + dùng trong JS             |
| `@leafygreen-ui/palette`       | Color values dạng JS cho Recharts + nguồn brand color cố định cho codegen      |
| `clsx`                         | Conditional className composition                                             |

Xem chi tiết ở [Styling Conventions](#styling--tailwind-only).

### Data Fetching & State

| Thư viện                | Mục đích                                                 |
| ----------------------- | -------------------------------------------------------- |
| Axios                   | HTTP client + interceptors (auth token, 401 redirect)    |
| TanStack React Query v5 | Server state: caching, loading states, refetch, devtools |
| Native WebSocket        | Real-time telemetry streaming (bidirectional)            |
| Zustand                 | Client-side UI state shared across features              |

### UI Components

| Thư viện                 | Mục đích                                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| LeafyGreen UI            | MongoDB design system — dùng **trực tiếp**, không wrapper (`Button`, `Card`, `Badge`, `Table`, `Select`, `TextInput`…) |
| `@leafygreen-ui/card`    | Card primitive — thay cho custom Card cũ                                                                               |
| `@leafygreen-ui/palette` | LG color values dạng JS object (dùng trong Recharts, v.v.)                                                             |
| Lucide React             | SVG icon set                                                                                                           |
| Recharts                 | Time-series charts cho telemetry data                                                                                  |

### Form

| Thư viện              | Mục đích                                      |
| --------------------- | --------------------------------------------- |
| react-hook-form       | Performant uncontrolled form management       |
| Zod                   | Schema validation + TypeScript type inference |
| `@hookform/resolvers` | Bridge giữa react-hook-form và Zod            |

### Dates

| Thư viện | Mục đích                               |
| -------- | -------------------------------------- |
| date-fns | Date formatting, parsing, manipulation |

### Dev Tools

| Thư viện                | Mục đích                                   |
| ----------------------- | ------------------------------------------ |
| ESLint 10 (flat config) | Linting với TypeScript + React Hooks rules |
| Prettier                | Code formatting                            |
| React Query Devtools    | Inspect query cache trong dev              |

---

## Folder Structure

```
src/
├── features/                   # Tổ chức theo domain/feature
│   ├── auth/
│   │   ├── api/
│   │   │   ├── auth.api.ts
│   │   │   └── auth.keys.ts
│   │   ├── components/
│   │   │   └── LoginForm/
│   │   │       ├── LoginForm.tsx
│   │   │       ├── LoginForm.schema.ts
│   │   │       ├── useLoginForm.ts     # Logic hook (tách khỏi JSX)
│   │   │       └── index.ts
│   │   ├── hooks/
│   │   │   └── useLogin.ts
│   │   ├── pages/
│   │   │   └── LoginPage.tsx
│   │   ├── types/
│   │   │   └── auth.types.ts
│   │   └── index.ts
│   │
│   ├── dashboard/
│   │   ├── api/
│   │   │   ├── telemetry.api.ts
│   │   │   └── telemetry.keys.ts
│   │   ├── components/
│   │   │   ├── MetricCard/
│   │   │   │   ├── MetricCard.tsx
│   │   │   │   ├── useMetricCard.ts    # Logic hook
│   │   │   │   └── index.ts
│   │   │   ├── TelemetryChart/
│   │   │   └── RealtimeIndicator/
│   │   ├── contexts/                   # Optional: feature-scoped state
│   │   │   └── DashboardContext.tsx    # Time range, active metrics filter
│   │   ├── hooks/
│   │   │   ├── useTelemetryHistory.ts
│   │   │   └── useTelemetrySocket.ts   # Dùng useWebSocket từ shared
│   │   ├── pages/
│   │   │   └── DashboardPage.tsx
│   │   ├── types/
│   │   │   └── telemetry.types.ts
│   │   ├── utils/                      # Optional: data transforms
│   │   │   └── telemetry.utils.ts      # TelemetryReading → ChartDataPoint
│   │   ├── constants/                  # Optional: thresholds, units, labels
│   │   │   └── telemetry.constants.ts
│   │   └── index.ts
│   │
│   ├── alerts/
│   ├── device/
│   └── recommendations/
│
├── shared/                     # Dùng chung giữa nhiều features
│   ├── components/
│   │   ├── layouts/            # Layout components (Tailwind, không CSS module)
│   │   │   ├── AppLayout/
│   │   │   │   ├── AppLayout.tsx
│   │   │   │   └── index.ts
│   │   │   └── Header/
│   │   │       ├── Header.tsx
│   │   │       └── index.ts
│   │   ├── ui/                 # Generic reusable UI primitives (LG + Tailwind)
│   │   │   ├── StatusBadge.tsx    # Alert/device status → LG Badge variant
│   │   │   ├── EmptyState.tsx     # Empty list/query state với icon, message, action
│   │   │   └── index.ts
│   │   ├── NotFoundPage.tsx   # 404 page với icon, message, backlink
│   │   └── index.ts
│   │   # Button/Card: import trực tiếp từ @leafygreen-ui — KHÔNG tự wrap
│   ├── hooks/
│   │   ├── useWebSocket.ts     # Base WebSocket hook (domain-agnostic)
│   │   ├── useToast.ts
│   │   └── index.ts
│   ├── lib/
│   │   ├── axios.ts            # Axios instance + interceptors
│   │   └── queryClient.ts      # QueryClient config
│   ├── stores/                 # Zustand stores
│   │   ├── greenhouse.store.ts
│   │   ├── alertFilter.store.ts
│   │   └── wsStatus.store.ts
│   ├── utils/                  # Shared utility functions
│   │   ├── format.ts           # Date/number formatting helpers
│   │   ├── cn.ts               # clsx wrapper (className helper)
│   │   └── sensor.ts           # Unit/range helpers cho sensor metrics
│   ├── constants/              # App-wide constants (không phải env vars)
│   │   ├── routes.ts           # Route path strings
│   │   ├── api.ts              # WS URL, default timeouts
│   │   └── query.ts            # staleTime values theo loại data
│   ├── types/
│   │   ├── api.types.ts        # Base response wrapper types
│   │   └── index.ts
│   └── index.ts
│
├── contexts/
│   ├── ThemeContext.tsx         # ThemeProvider: darkMode state + LeafyGreenProvider
│   └── theme.ts                 # ThemeToggleContext + useThemeToggle (non-component)
│
├── styles/
│   ├── global.css              # @import tailwindcss + lg-tokens + fonts + base + keyframes
│   └── lg-tokens.css           # GENERATED — color vars (@theme light + .theme-dark)
│
├── routes.tsx
├── App.tsx                     # Tất cả providers + BrowserRouter
└── main.tsx                    # createRoot only
```

### `App.tsx` — entry point cho providers

`main.tsx` chỉ gọi `createRoot`. Tất cả providers nằm trong `App.tsx`:

```
QueryClientProvider
  └── ThemeProvider (owns darkMode + wraps LeafyGreenProvider)
        └── ToastProvider
              └── BrowserRouter
                    └── AppRoutes
```

### Quy tắc `index.ts` cho mỗi feature

File `index.ts` chỉ export những gì feature khác có thể cần dùng — **không export nội bộ**.

```ts
// features/alerts/index.ts
export { AlertsPage } from './pages/AlertsPage'
export type { Alert, AlertSummary } from './types/alert.types'
// KHÔNG export hook nội bộ, component con, utils nội bộ
```

### Khi nào dùng feature-level `contexts/`

Dùng khi **nhiều components trong cùng một feature** cần share state mà không cần đến Zustand (state chỉ sống trong một page/subtree):

```tsx
// features/dashboard/contexts/DashboardContext.tsx
// Lưu timeRange, activeMetics — chỉ DashboardPage và con của nó cần
const DashboardContext = createContext<DashboardContextValue>(...)

export function DashboardProvider({ children }: ...) { ... }
export const useDashboard = () => useContext(DashboardContext)
```

Nếu state cần đọc từ **nhiều feature khác nhau** → dùng Zustand store thay vì Context.

---

## Coding Conventions

### Naming

| Đối tượng                | Convention                                  | Ví dụ                                   |
| ------------------------ | ------------------------------------------- | --------------------------------------- |
| Component file           | PascalCase                                  | `MetricCard.tsx`, `LoginForm.tsx`       |
| Logic hook của component | camelCase, prefix `use`, tên khớp component | `useMetricCard.ts`, `useLoginForm.ts`   |
| Feature hook             | camelCase, prefix `use`                     | `useTelemetryHistory.ts`                |
| API file                 | dot case                                    | `telemetry.api.ts`, `telemetry.keys.ts` |
| Type file                | dot case                                    | `telemetry.types.ts`                    |
| Utils file               | dot case + `.utils.ts`                      | `telemetry.utils.ts`, `format.ts`       |
| Constants file           | dot case                                    | `routes.ts`, `query.ts`                 |
| Store file               | camelCase + `.store.ts`                     | `greenhouse.store.ts`                   |

### Styling — Tailwind-only

**Quy tắc cứng:**

- ✅ Chỉ dùng **Tailwind utility classes**. Component = LeafyGreen + Tailwind.
- ❌ Không `.module.css`. ❌ Không `style={{ color: 'var(--…)' }}` (inline CSS variable).
- Design token = Tailwind utility. Color tokens được **generate** vào `lg-tokens.css` từ LeafyGreen (`npm run gen:tokens`) — không tự define màu, không hard-code hex:

| Token                  | Utility ví dụ                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------- |
| Brand (cố định)        | `bg-mongo-green`, `text-forest-black`, `text-dark-green`, `border-teal-gray`, `text-silver-teal` |
| Semantic (theme-aware) | `bg-surface-primary`, `bg-surface-secondary`, `text-content-primary`, `text-content-secondary`, `border-edge-secondary` |
| Status hue (theme-aware)| `text-content-error`, `bg-surface-warning`, `border-edge-info`, `text-icon-success`               |
| Radius                 | `rounded-sm` (4) `rounded-lg` (8) `rounded-xl` (12) `rounded-2xl` (16) — scale Tailwind |
| Shadow                 | `shadow-sm`, `shadow-md`, `shadow-lg` — scale Tailwind                                |
| Font                   | `font-sans` (Euclid), `font-serif` (Value Serif), `font-mono` (Source Code Pro)      |
| Font size              | scale mặc định Tailwind (`text-sm`, `text-base`, `text-lg`, `text-4xl`…)             |

- Spacing dùng scale mặc định của Tailwind (khớp 8px base: `p-2`=8px, `p-6`=24px, `p-8`=32px…).
- Pattern lặp lại → **component** (không phải `@utility`): `<PageContainer>` (wrapper 1200px), `<TechLabel>`, `<PulseDot>`, `<PageHero>`, `<SectionHeader>` trong `shared/components/`.
- Theme tối: `.theme-dark` trên `<html>` (ThemeProvider toggle) override các semantic var;
  utility `bg-surface-*`/`text-content-*` tự đổi theo. Light là mặc định (không có `.theme-light`).
- **Color value dạng JS** (Recharts stroke, tick, tooltip) → import từ `@leafygreen-ui/palette`
  (`palette.red.base`, `palette.gray.dark1`…) hoặc `color[theme]` từ `@leafygreen-ui/tokens`, không hard-code hex.
- Override style của LG component → Tailwind arbitrary variant: `className="[&_button]:w-full"`,
  hoặc `!` important khi cần thắng style nội bộ của LG (`!text-mongo-green`).

```tsx
// ✅ Tailwind + LG, không CSS module, không inline var
import { Card } from '@leafygreen-ui/card'
import Button from '@leafygreen-ui/button'

;<Card className="border-t-4 border-t-mongo-green">
  <h3 className="mb-3 text-xl text-content-primary">Title</h3>
  <p className="text-sm text-content-secondary">Subtitle</p>
  <Button variant="primary" size="small" className="mt-4">
    Save
  </Button>
</Card>
```

### Types và Interfaces

**API response shapes** — dùng `snake_case` cho attributes:

```ts
export interface TelemetryReading {
  metric_name: string
  value: number
  device_id: number
  recorded_at: string // ISO string từ API
}
```

**Frontend-only types** — dùng `camelCase`:

```ts
interface ChartDataPoint {
  timestamp: Date
  displayValue: string
  metricName: string
}
```

**Quy tắc**:

- Không dùng prefix `I` cho interface (`IUser` → `User`).
- Không define interface cho form values — luôn infer từ Zod schema: `z.infer<typeof schema>`.
- Tách API type vs UI type: nếu cần transform, define type riêng thay vì sửa API type.

### Component — named export, không default export

```ts
// ✅
export function MetricCard({ label, value }: MetricCardProps) {}

// ❌
export default function MetricCard() {}
```

Props interface đặt ngay trên component:

```ts
interface MetricCardProps {
  label: string
  value: number
  unit: string
  trend?: 'up' | 'down' | 'stable'
}
```

### Component Division

Chia theo **single responsibility** và **data flow** — không phải theo số dòng:

| Loại               | Trách nhiệm                                    | Gọi hook?              | Nơi đặt                                    |
| ------------------ | ---------------------------------------------- | ---------------------- | ------------------------------------------ |
| **Page**           | Route entry point, ghép layout + containers    | Data hooks ở mức trang | `features/<name>/pages/`                   |
| **Container**      | Sở hữu data/state; truyền xuống presentational | ✅                     | `features/<name>/components/<Name>/`       |
| **Presentational** | Nhận props, render UI thuần                    | Chỉ `useState` UI-only | `shared/components/ui/` hoặc sub-component |

**Container** — gọi hook, truyền data xuống:

```tsx
// AlertList.tsx — container
export function AlertList() {
  const { data, isLoading } = useAlerts()
  const { mutate: resolve } = useResolveAlert()

  if (isLoading) return <ParagraphSkeleton />
  return (
    <ul>
      {data?.data.map((alert) => (
        <AlertRow key={alert.id} alert={alert} onResolve={resolve} />
      ))}
    </ul>
  )
}
```

**Presentational** — chỉ props, không gọi fetch hook:

```tsx
// AlertRow.tsx — presentational
interface AlertRowProps {
  alert: Alert
  onResolve: (id: number) => void
}

export function AlertRow({ alert, onResolve }: AlertRowProps) {
  return (
    <li className="flex items-center gap-3">
      <Badge variant={severityToVariant(alert.severity)}>
        {alert.severity}
      </Badge>
      <span>{alert.message}</span>
      <Button onClick={() => onResolve(alert.id)}>Resolve</Button>
    </li>
  )
}
```

**Page** — assembles containers, không trực tiếp gọi fetch hook:

```tsx
// AlertsPage.tsx — page
export function AlertsPage() {
  return (
    <AppLayout>
      <AlertFilterBar /> {/* container — tự manage filter state */}
      <AlertList /> {/* container — tự fetch data */}
    </AppLayout>
  )
}
```

**Khi nào tách component**:

- Một section JSX có thể đứng độc lập và có tên rõ nghĩa → extract
- JSX vượt ~80 dòng → tách theo semantic, không phải cơ học theo số dòng
- List item có behavior riêng (expand, hover, actions) → extract `<Name>Row` / `<Name>Card`
- Component dùng ở nhiều feature → chuyển vào `shared/components/ui/`

### UI Logic Hook — tách logic khỏi JSX

**Rule**: nếu component có hơn ~10 dòng logic không phải JSX (useState, useEffect, useMemo, data transform, store reads), extract một `use<ComponentName>.ts` đặt cùng folder.

Component chỉ chứa JSX. Hook chứa data fetching, state, side effects, computed values:

```ts
// MetricCard/useMetricCard.ts
export function useMetricCard(metricName: string) {
  const selectedId = useGreenhouseStore((s) => s.selectedId)
  const { data, isLoading } = useQuery({
    queryKey: telemetryKeys.latest(selectedId, metricName),
    queryFn: () => getLatestTelemetry(selectedId, metricName),
  })
  const trend = useMemo(() => computeTrend(data?.history), [data])

  return { value: data?.value, unit: data?.unit, trend, isLoading }
}
```

```tsx
// MetricCard/MetricCard.tsx — chỉ JSX
export function MetricCard({ metricName }: MetricCardProps) {
  const { value, unit, trend, isLoading } = useMetricCard(metricName)

  if (isLoading) return <ParagraphSkeleton />

  return (
    <div className={styles.card}>
      <span className={styles.value}>{value}</span>
      <span className={styles.unit}>{unit}</span>
    </div>
  )
}
```

Logic hook này **không cần** nếu component nhỏ và đơn giản. Dùng khi component bắt đầu khó đọc vì lẫn lộn logic và JSX.

### Utils

Shared utils đặt ở `shared/utils/`, feature utils đặt ở `features/<name>/utils/`:

```ts
// shared/utils/cn.ts — className helper
import { clsx, type ClassValue } from 'clsx'
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// shared/utils/format.ts
export function formatSensorValue(value: number, unit: string) {
  return `${value.toFixed(1)} ${unit}`
}

// features/dashboard/utils/telemetry.utils.ts — transform API shape → UI shape
export function toChartDataPoint(reading: TelemetryReading): ChartDataPoint {
  return {
    timestamp: new Date(reading.recorded_at),
    displayValue: formatSensorValue(
      reading.value,
      getUnit(reading.metric_name)
    ),
    metricName: reading.metric_name,
  }
}
```

**Shared vs Feature utils**:

- `shared/utils/` — dùng được ở nhiều feature (format date/number, `cn`, sensor unit lookup)
- `features/<name>/utils/` — chỉ liên quan domain này (transform API shape → UI shape, compute derived values)

**Khi nào tạo utils file**:

- Logic transform/calculation xuất hiện ≥2 lần → extract
- Logic làm hook/component khó đọc (>5 dòng không liên quan đến React) → extract
- Utils phải là **pure functions** — không import từ React, không có state, không có side effects

### Constants

`shared/constants/` cho app-wide constants. Tránh magic strings và số trong code:

```ts
// shared/constants/routes.ts
export const ROUTES = {
  home: '/',
  login: '/login',
  dashboard: '/dashboard',
  alerts: '/alerts',
  devices: '/devices',
} as const

// shared/constants/query.ts — staleTime theo loại data
export const STALE_TIME = {
  realtime: Infinity, // WS handle freshness
  frequent: 30_000, // alerts, active devices
  stable: 5 * 60_000, // config, user profile
} as const
```

**Màu sắc cho JS (Recharts, v.v.)**: dùng `@leafygreen-ui/palette` thay vì tự define:

```ts
import { palette } from '@leafygreen-ui/palette'

const CHART_COLORS = {
  temperature: palette.red.base,
  humidity: palette.blue.base,
  co2: palette.green.base,
  light: palette.yellow.base,
} as const
```

**Shared vs Feature constants**:

- `shared/constants/` — dùng được ở nhiều feature (`ROUTES`, `STALE_TIME`, API config)
- `features/<name>/constants/` — chỉ liên quan domain này:

```ts
// features/dashboard/constants/telemetry.constants.ts
export const SENSOR_THRESHOLDS = {
  temperature: { min: 15, max: 35 },
  humidity: { min: 30, max: 90 },
  co2: { min: 0, max: 2000 },
} as const

export const METRIC_UNITS: Record<string, string> = {
  temperature: '°C',
  humidity: '%',
  co2: 'ppm',
  light: 'lux',
}
```

**Khi nào tạo constants**:

- Magic string/number xuất hiện ≥2 lần → đưa vào constants
- Config có thể thay đổi (threshold, label, unit) → constants thay vì inline
- Enum-like values (status, severity, variant) → `as const` object thay vì `enum`

### Zustand Store — selector pattern

```ts
// ✅ Chỉ re-render khi selectedId thay đổi
const selectedId = useGreenhouseStore((s) => s.selectedId)

// ❌ Re-render khi bất kỳ state nào thay đổi
const { selectedId } = useGreenhouseStore()
```

---

## Data Fetching: React Query + WebSocket

### Tại sao không dùng React Query thuần cho telemetry?

React Query được thiết kế cho **request/response** (HTTP). Telemetry dùng **WebSocket bidirectional streaming** — dữ liệu push từ server liên tục, không phải pull.

**Giải pháp**: Hybrid pattern.

| Loại data                       | Cách fetch     | Tool                          |
| ------------------------------- | -------------- | ----------------------------- |
| Alerts, config, recommendations | GET HTTP       | React Query `useQuery`        |
| Auth, actuator commands         | POST HTTP      | React Query `useMutation`     |
| Telemetry history (chart)       | GET HTTP       | React Query `useQuery`        |
| Telemetry real-time             | WebSocket push | `useWebSocket` + cache update |

---

### Luồng dữ liệu HTTP (React Query)

```
API Server
  │
  ▼
features/alerts/api/alerts.api.ts     ← fetch function thuần, return typed data
  │
  ▼
features/alerts/api/alerts.keys.ts    ← query key factory
  │
  ▼
features/alerts/hooks/useAlerts.ts    ← useQuery / useMutation wrapper
  │
  ▼
features/alerts/pages/AlertsPage.tsx  ← tiêu thụ hook, render UI
```

#### 1. API function (`alerts.api.ts`)

```ts
import { api } from '@/shared/lib/axios'
import type { Alert, AlertSummary } from '../types/alert.types'

interface GetAlertsResponse {
  data: Alert[]
  summary: AlertSummary
}

export async function getAlerts(status?: 'open' | 'resolved') {
  const { data } = await api.get<GetAlertsResponse>('/alerts', {
    params: status ? { status } : {},
  })
  return data
}

export async function resolveAlert(alertId: number) {
  const { data } = await api.post(`/alerts/read/${alertId}`)
  return data
}
```

#### 2. Query keys (`alerts.keys.ts`)

```ts
export const alertKeys = {
  all: ['alerts'] as const,
  list: (status?: string) => ['alerts', 'list', status] as const,
  detail: (id: number) => ['alerts', 'detail', id] as const,
}
```

#### 3. Hooks (`hooks/useAlerts.ts`)

```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { alertKeys } from '../api/alerts.keys'
import { getAlerts, resolveAlert } from '../api/alerts.api'
import { useToast } from '@/shared/hooks/useToast'

export function useAlerts(status?: 'open' | 'resolved') {
  return useQuery({
    queryKey: alertKeys.list(status),
    queryFn: () => getAlerts(status),
  })
}

export function useResolveAlert() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: resolveAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertKeys.all })
      toast.success('Alert resolved')
    },
    onError: () => {
      toast.error('Failed to resolve alert')
    },
  })
}
```

#### 4. Component (`pages/AlertsPage.tsx`)

```tsx
import { useAlerts, useResolveAlert } from '../hooks/useAlerts'
import { ParagraphSkeleton } from '@leafygreen-ui/skeleton-loader'

export function AlertsPage() {
  const { data, isLoading, isError } = useAlerts('open')
  const { mutate: resolve, isPending } = useResolveAlert()

  if (isLoading) return <ParagraphSkeleton />
  if (isError) return <p className="text-red-600">Failed to load alerts.</p>
  if (!data?.data.length) return <EmptyState message="No alerts found." />

  return (
    <ul>
      {data?.data.map((alert) => (
        <AlertItem
          key={alert.id}
          alert={alert}
          onResolve={() => resolve(alert.id)}
          isResolving={isPending}
        />
      ))}
    </ul>
  )
}
```

---

### Base WebSocket Hook (`shared/hooks/useWebSocket.ts`)

Hook domain-agnostic, tái sử dụng được cho bất kỳ WebSocket endpoint nào. Tương đương `axios.ts` nhưng cho WebSocket:

```ts
import { useEffect, useRef, useCallback } from 'react'
import { useWsStatusStore } from '../stores/wsStatus.store'

interface UseWebSocketOptions<T> {
  url: string
  onMessage: (data: T) => void
  enabled?: boolean
}

export function useWebSocket<T>({
  url,
  onMessage,
  enabled = true,
}: UseWebSocketOptions<T>) {
  const wsRef = useRef<WebSocket | null>(null)
  const setConnected = useWsStatusStore((s) => s.setConnected)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  useEffect(() => {
    if (!enabled) return

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onerror = () => console.error(`WebSocket error: ${url}`)
    ws.onmessage = (event) => {
      try {
        onMessageRef.current(JSON.parse(event.data) as T)
      } catch {
        console.error('WebSocket parse error', event.data)
      }
    }

    return () => ws.close()
  }, [url, enabled, setConnected])

  const send = useCallback((data: unknown) => {
    wsRef.current?.send(JSON.stringify(data))
  }, [])

  return { send }
}
```

### Luồng dữ liệu WebSocket (Telemetry real-time)

```
WebSocket Server
  │  (push message liên tục)
  ▼
features/dashboard/hooks/useTelemetrySocket.ts
  │  → dùng useWebSocket từ shared
  │  → queryClient.setQueryData(['telemetry', 'latest'], updatedData)
  ▼
React Query cache
  │
  ▼
features/dashboard/pages/DashboardPage.tsx
  │  useQuery(['telemetry', 'latest'])  ← tự re-render khi cache thay đổi
  ▼
UI
```

#### `hooks/useTelemetrySocket.ts` — dùng base hook

```ts
import { useQueryClient } from '@tanstack/react-query'
import { useWebSocket } from '@/shared/hooks/useWebSocket'
import { telemetryKeys } from '../api/telemetry.keys'
import type { TelemetryReading } from '../types/telemetry.types'

const WS_URL = import.meta.env.VITE_WS_URL ?? 'ws://localhost:4000/ws/telemetry'

export function useTelemetrySocket() {
  const queryClient = useQueryClient()
  const token = localStorage.getItem('auth_token')

  useWebSocket<TelemetryReading>({
    url: `${WS_URL}?token=${token}`,
    onMessage: (reading) => {
      queryClient.setQueryData<TelemetryReading[]>(
        telemetryKeys.latest(),
        (prev = []) => [
          ...prev.filter((r) => r.metric_name !== reading.metric_name),
          reading,
        ]
      )
    },
  })
}
```

#### Dùng trong DashboardPage

```tsx
export function DashboardPage() {
  useTelemetrySocket() // mở WebSocket, update cache tự động

  const { data: readings, isLoading } = useQuery({
    queryKey: telemetryKeys.latest(),
    queryFn: getLatestTelemetry,
    staleTime: STALE_TIME.realtime,
  })

  // ...render
}
```

> **Nếu backend dùng Socket.io**: install `socket.io-client`, thay `new WebSocket(...)` bằng `io(url)`. API tương tự.

---

## Form Handling với react-hook-form + Zod

### Cấu trúc file

```
features/auth/
├── components/
│   └── LoginForm/
│       ├── LoginForm.tsx         # JSX only
│       ├── LoginForm.schema.ts   # Zod schema
│       ├── useLoginForm.ts       # useForm + register + errors
│       └── index.ts
└── hooks/
    └── useLogin.ts               # useMutation
```

### 1. Schema (`LoginForm.schema.ts`)

```ts
import { z } from 'zod'

export const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
```

### 2. Mutation hook (`hooks/useLogin.ts`)

```ts
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { login } from '../api/auth.api'
import { useToast } from '@/shared/hooks/useToast'

export function useLogin() {
  const navigate = useNavigate()
  const toast = useToast()

  return useMutation({
    mutationFn: login,
    onSuccess: () => navigate('/'),
    onError: () => toast.error('Login failed', 'Invalid credentials'),
  })
}
```

### 3. Form logic hook (`useLoginForm.ts`)

```ts
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginFormValues } from './LoginForm.schema'
import { useLogin } from '../../hooks/useLogin'

export function useLoginForm() {
  const { mutate: login, isPending } = useLogin()
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  return {
    ...form,
    isPending,
    onSubmit: form.handleSubmit((data) => login(data)),
  }
}
```

### 4. Form component (`LoginForm.tsx`) — chỉ JSX

```tsx
import TextInput from '@leafygreen-ui/text-input'
import PasswordInput from '@leafygreen-ui/password-input'
import { useLoginForm } from './useLoginForm'

export function LoginForm() {
  const {
    register,
    formState: { errors },
    isPending,
    onSubmit,
  } = useLoginForm()

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <TextInput
        label="Username"
        state={errors.username ? 'error' : 'none'}
        errorMessage={errors.username?.message}
        {...register('username')}
      />
      <PasswordInput
        label="Password"
        state={errors.password ? 'error' : 'none'}
        errorMessage={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" disabled={isPending} fullWidth>
        {isPending ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  )
}
```

### Quy tắc form

- Schema nằm trong `*.schema.ts` — không duplicate validation ở hook hay component.
- Type luôn infer từ schema: `z.infer<typeof schema>`.
- Logic `useForm` + submit handler → `use<FormName>.ts`.
- Error display dùng `errorMessage` prop của LG TextInput.

---

## State Handling Pattern

### State nên ở đâu?

| Loại state                               | Tool                        |
| ---------------------------------------- | --------------------------- |
| Data từ server (fetched / cached)        | React Query cache           |
| Form values                              | react-hook-form local state |
| UI state của một component               | `useState`                  |
| UI state share trong một feature/subtree | Feature-level Context       |
| Theme (dark/light)                       | `ThemeContext`              |
| UI state shared cross-feature            | Zustand store               |

**Rule**: `useState` đầu tiên → Context nếu chỉ trong một feature → Zustand nếu cross-feature. Không dùng Zustand cho server data.

### Zustand store cơ bản

```ts
// shared/stores/greenhouse.store.ts
import { create } from 'zustand'

interface GreenhouseState {
  selectedId: number | null
  setSelectedId: (id: number) => void
  clearSelection: () => void
}

export const useGreenhouseStore = create<GreenhouseState>()((set) => ({
  selectedId: null,
  setSelectedId: (id) => set({ selectedId: id }),
  clearSelection: () => set({ selectedId: null }),
}))
```

```ts
// DeviceListPage — ghi
const setSelected = useGreenhouseStore((s) => s.setSelectedId)

// DashboardPage — đọc (component độc lập, không có quan hệ cha-con)
const selectedId = useGreenhouseStore((s) => s.selectedId)
```

### Persist store (filter, preferences)

```ts
// shared/stores/alertFilter.store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AlertFilterState {
  status: 'all' | 'open' | 'resolved'
  setStatus: (s: AlertFilterState['status']) => void
}

export const useAlertFilterStore = create<AlertFilterState>()(
  persist(
    (set) => ({
      status: 'all',
      setStatus: (status) => set({ status }),
    }),
    { name: 'alert-filter' }
  )
)
```

### Use cases trong app này

| Store                  | State              | Ghi            | Đọc                      |
| ---------------------- | ------------------ | -------------- | ------------------------ |
| `greenhouse.store.ts`  | `selectedId`       | DeviceListPage | DashboardPage            |
| `alertFilter.store.ts` | `status` (persist) | AlertsPage     | AlertsPage, Header badge |
| `wsStatus.store.ts`    | `connected`        | `useWebSocket` | Header indicator         |

---

## Error Handling Pattern

### Khi nào dùng Toast vs Inline Error

| Tình huống                                       | Pattern                                       |
| ------------------------------------------------ | --------------------------------------------- |
| Mutation thành công (resolve alert, save config) | Toast `success`                               |
| Mutation thất bại (network error, 500)           | Toast `warning`                               |
| Query lỗi và data cần thiết để render trang      | Inline error state                            |
| Form validation                                  | Inline error dưới field                       |
| Session hết hạn (401)                            | Redirect `/login` — xử lý ở axios interceptor |

### Toast

```ts
// shared/hooks/useToast.ts
import { useToast as useLGToast } from '@leafygreen-ui/toast'

export function useToast() {
  const { pushToast } = useLGToast()

  return {
    success: (title: string, description?: string) =>
      pushToast({ variant: 'success', title, description }),
    error: (title: string, description?: string) =>
      pushToast({ variant: 'warning', title, description }),
    info: (title: string, description?: string) =>
      pushToast({ variant: 'note', title, description }),
  }
}
```

`ToastProvider` đã có trong `App.tsx` — không cần thêm ở nơi khác.

### Inline Error

```tsx
const { data, isError } = useAlerts()

if (isError) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-red-600">
      <AlertTriangle size={24} />
      <p className="text-sm">Failed to load. Please refresh the page.</p>
    </div>
  )
}
```

---

## LeafyGreen UI — Component Guide

> Tất cả components tự đổi màu theo `darkMode` từ `LeafyGreenProvider` trong `App.tsx`.
> Import **trực tiếp** từ `@leafygreen-ui/*` — không tự viết wrapper. Tinh chỉnh layout/spacing
> bằng Tailwind `className`.

### Button

```tsx
import Button from '@leafygreen-ui/button'
// variant: 'default' | 'primary' | 'primaryOutline' | 'danger' | 'dangerOutline' | 'baseGreen'
// size: 'xsmall' | 'small' | 'default' | 'large'

<Button variant="primary" onClick={handleSave}>Save</Button>
<Button variant="default" onClick={handleCancel}>Cancel</Button>
<Button disabled={isPending} isLoading={isPending}>Submit</Button>

// Full width / căn layout → Tailwind className (LG Button không có prop fullWidth)
<Button variant="primary" className="w-full">Sign In</Button>

// Với Lucide icon
import { Plus } from 'lucide-react'
<Button leftGlyph={<Plus size={14} />}>Add Device</Button>
```

### Card

```tsx
import { Card } from '@leafygreen-ui/card'
// padding/border/shadow đã built-in. Thêm accent/layout bằng Tailwind className.

<Card className="border-t-4 border-t-mongo-green">
  <h3 className="text-xl text-content-primary">Optimized</h3>
</Card>

// Card "rỗng" kiểu dashed (vd. step card)
<Card className="border border-dashed border-edge-secondary bg-transparent shadow-none">…</Card>
```

### Badge — trạng thái, nhãn

```tsx
import Badge from '@leafygreen-ui/badge'
// variant: 'lightgray' | 'darkgray' | 'red' | 'yellow' | 'blue' | 'green'

<Badge variant="red">Critical</Badge>
<Badge variant="yellow">Warning</Badge>
<Badge variant="green">Resolved</Badge>
```

### Toggle — thiết bị on/off

```tsx
import Toggle from '@leafygreen-ui/toggle'

;<Toggle
  checked={isDeviceOn}
  onChange={(_, checked) => handleToggle(checked)}
  aria-label="Device power"
  size="default" // 'small' | 'default' | 'large'
/>
```

### Select — dropdown filter

```tsx
import { Select, Option } from '@leafygreen-ui/select'

;<Select label="Aggregate by" value={aggregate} onChange={setAggregate}>
  <Option value="minute">Minute</Option>
  <Option value="hour">Hour</Option>
  <Option value="day">Day</Option>
</Select>
```

### Tabs — chuyển giữa views

```tsx
import { Tabs, Tab } from '@leafygreen-ui/tabs'

;<Tabs setSelected={setActiveTab} selected={activeTab}>
  <Tab name="Overview">...</Tab>
  <Tab name="History">...</Tab>
  <Tab name="Settings">...</Tab>
</Tabs>
```

### TextInput và PasswordInput

```tsx
import TextInput from '@leafygreen-ui/text-input'
import PasswordInput from '@leafygreen-ui/password-input'

<TextInput
  label="Username"
  state={errors.username ? 'error' : 'none'}
  errorMessage={errors.username?.message}
  {...register('username')}
/>

<PasswordInput
  label="Password"
  {...register('password')}
/>
```

### DatePicker — chọn khoảng thời gian cho chart

```tsx
import { DatePicker } from '@leafygreen-ui/date-picker'

;<DatePicker
  label="From"
  value={startDate}
  onDateChange={(date) => setStartDate(date)}
/>
```

### RadioBoxGroup — chọn mode/loại

```tsx
import { RadioBoxGroup, RadioBox } from '@leafygreen-ui/radio-box-group'

;<RadioBoxGroup
  value={chartType}
  onChange={(e) => setChartType(e.target.value)}
>
  <RadioBox value="line">Line</RadioBox>
  <RadioBox value="bar">Bar</RadioBox>
  <RadioBox value="area">Area</RadioBox>
</RadioBoxGroup>
```

### Popover — tooltip, contextual info

```tsx
import Popover from '@leafygreen-ui/popover'

;<Popover active={isOpen} align="bottom" justify="start">
  <div className="p-3 text-sm">
    Last updated: {format(lastUpdated, 'HH:mm:ss')}
  </div>
</Popover>
```

### Modal

```tsx
import Modal from '@leafygreen-ui/modal'

;<Modal open={isOpen} setOpen={setIsOpen} title="Confirm Action">
  <p>Are you sure?</p>
  <div className="flex justify-end gap-2 mt-4">
    <Button onClick={() => setIsOpen(false)}>Cancel</Button>
    <Button variant="primary" onClick={handleConfirm}>
      Confirm
    </Button>
  </div>
</Modal>
```

### ConfirmationModal — destructive actions

```tsx
import ConfirmationModal from '@leafygreen-ui/confirmation-modal'

;<ConfirmationModal
  open={isOpen}
  onConfirm={handleDelete}
  onCancel={() => setIsOpen(false)}
  title="Delete device?"
  buttonText="Delete"
  variant="danger"
>
  This action cannot be undone.
</ConfirmationModal>
```

### Table

```tsx
import {
  Table,
  TableHead,
  HeaderRow,
  HeaderCell,
  TableBody,
  Row,
  Cell,
} from '@leafygreen-ui/table'

;<Table>
  <TableHead>
    <HeaderRow>
      <HeaderCell>Metric</HeaderCell>
      <HeaderCell>Value</HeaderCell>
      <HeaderCell>Time</HeaderCell>
    </HeaderRow>
  </TableHead>
  <TableBody>
    {readings.map((r) => (
      <Row key={r.metric_name}>
        <Cell>{r.metric_name}</Cell>
        <Cell>{r.value}</Cell>
        <Cell>{format(new Date(r.recorded_at), 'HH:mm:ss')}</Cell>
      </Row>
    ))}
  </TableBody>
</Table>
```

### SkeletonLoader — loading state

```tsx
import { ParagraphSkeleton } from '@leafygreen-ui/skeleton-loader'

{
  isLoading ? <ParagraphSkeleton /> : <MetricValue value={data.value} />
}
```

### Palette — màu LG trong JS (Recharts, v.v.)

```ts
import { palette } from '@leafygreen-ui/palette'

// Dùng trong Recharts hoặc bất kỳ nơi nào cần hex value
const CHART_COLORS = {
  temperature: palette.red.base,
  humidity: palette.blue.base,
  co2: palette.green.base,
  light: palette.yellow.base,
} as const
```

---

## Shared UI Components

Components tự tạo trong `shared/components/ui/` — dùng được ở mọi feature, không phụ thuộc domain.

### EmptyState

Dùng khi list/query trả về **kết quả rỗng**. `message` là bắt buộc; `icon` và `action` tùy chọn.

```tsx
import { EmptyState } from '@/shared/components/ui/EmptyState'
import { InboxIcon } from 'lucide-react'

// Minimal
<EmptyState message="No alerts found." />

// Với icon
<EmptyState
  icon={<InboxIcon size={24} />}
  message="No alerts at the moment."
/>

// Với action button
<EmptyState
  icon={<InboxIcon size={24} />}
  message="No devices added yet."
  action={{ label: 'Add Device', onClick: () => navigate('/operations') }}
/>
```

| Prop      | Type                                     | Bắt buộc | Mô tả                                                          |
| --------- | ---------------------------------------- | -------- | -------------------------------------------------------------- |
| `message` | `string`                                 | ✅       | Văn bản mô tả trạng thái rỗng                                  |
| `icon`    | `React.ReactNode`                        | ❌       | Icon hiển thị phía trên message (Lucide hoặc bất kỳ ReactNode) |
| `action`  | `{ label: string; onClick: () => void }` | ❌       | Nút hành động phía dưới message                                |

### NotFoundPage

Dùng cho route `*` (404) hoặc khi một resource cụ thể không tồn tại. Tất cả props đều có default.

```tsx
import { NotFoundPage } from '@/shared/components/ui/NotFoundPage'
import { ServerCrash } from 'lucide-react'

// Mặc định: icon FileQuestion, message generic, backLink về "/"
<NotFoundPage />

// Custom hoàn toàn
<NotFoundPage
  icon={<ServerCrash size={40} />}
  message="This greenhouse no longer exists."
  backLink={{ label: 'Back to Dashboard', to: '/' }}
/>
```

| Prop       | Type                            | Default                                          |
| ---------- | ------------------------------- | ------------------------------------------------ |
| `icon`     | `React.ReactNode`               | `<FileQuestion size={40} />`                     |
| `message`  | `string`                        | `'The page you are looking for does not exist.'` |
| `backLink` | `{ label: string; to: string }` | `{ label: 'Go back home', to: '/' }`             |

> `routes.tsx` đã dùng `<NotFoundPage />` cho `path: '*'`. Truyền `backLink` khác nếu cần điều hướng về page cụ thể.

---

## New Feature Checklist

```
[ ] Tạo folder features/<name>/ với sub-folders: api/, components/, hooks/, pages/, types/
[ ] types/<name>.types.ts
    [ ] API response interfaces — attributes snake_case
    [ ] Frontend-only types — attributes camelCase
[ ] api/<name>.api.ts — fetch functions return typed data
[ ] api/<name>.keys.ts — query key factory (all, list, detail)
[ ] hooks/ — useQuery cho read, useMutation cho write (toast trong onSuccess/onError)
[ ] components/ — mỗi component có loading (SkeletonLoader) và error state
    [ ] Logic phức tạp → extract use<ComponentName>.ts cùng folder
    [ ] Destructive actions dùng ConfirmationModal
    [ ] List/query rỗng → dùng <EmptyState> thay vì render null
[ ] pages/<Name>Page.tsx
[ ] features/<name>/index.ts — chỉ export public API
[ ] routes.tsx — thêm route
[ ] Header.tsx — thêm nav link nếu cần
[ ] Có form? → tạo *.schema.ts + useLoginForm.ts, dùng zodResolver
[ ] Có real-time? → tạo use<Name>Socket.ts dùng useWebSocket từ shared
[ ] Có shared UI state cross-feature? → tạo shared/stores/<name>.store.ts, selector
[ ] Có state chỉ trong feature/subtree? → feature-level Context trong contexts/
[ ] Có data transform (API → UI shape)? → tạo utils/<name>.utils.ts
[ ] Có magic strings/numbers lặp lại? → thêm vào shared/constants/
[ ] npm run lint && npm run format:check
```

---

## Dev Scripts

```bash
npm run dev            # Dev server tại http://localhost:5173
npm run build          # TypeScript check + Vite build
npm run lint           # ESLint check
npm run lint:fix       # ESLint auto-fix
npm run format         # Prettier format toàn bộ
npm run format:check   # Prettier check (dùng trong CI)
npm run preview        # Preview production build
npm run typecheck      # Chỉ TypeScript check, không build
npm run gen:tokens     # Generate design tokens từ leafygreen
```

### Environment Variables

Tạo `.env.local` (không commit):

```bash
VITE_API_URL=http://localhost:4000/api/v1
VITE_WS_URL=ws://localhost:4000/ws/telemetry
```
