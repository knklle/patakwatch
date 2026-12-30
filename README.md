# PatakWatch

Community water status reporting for Barangay Tibanga, Iligan City. React and
TypeScript frontend, Express backend, WebGL map rendering, and server-sent
events (SSE) for live updates across multiple connected browsers.

## Run locally

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No Gemini API key is needed. Optional settings are
listed in `.env.example`; copy it to `.env` to customize them.

## Deploy on Render (classroom demo)

1. Upload this folder to a GitHub repository. Include `package-lock.json` and
   `render.yaml`; exclude `node_modules`, `.env`, `dist`, and `server.js`.
   Never upload a database containing actual user records or sessions. The
   included `data/patakwatch-db.json` is sample data only.
2. Sign in at https://dashboard.render.com and choose **New > Blueprint**.
3. Connect the repository and review the service defined in `render.yaml`.
4. Deploy. Render supplies a public HTTPS address after the build succeeds.

The configuration builds and serves both the frontend and API from one Node
web service. If creating a Web Service manually instead, use:

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Build command | `npm ci && npm run build` |
| Start command | `npm start` |
| Health check | `/api/health` |
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22.16.0` |
| `DEMO_MODE` | `true` (classroom demo only) |

The free plan can sleep while idle. Its filesystem is temporary: reports,
accounts, and sessions can disappear on restarts or redeploys. For persistence,
choose a paid service, attach a disk mounted at `/var/data`, and set
`DATA_DIR=/var/data/patakwatch`. Keep **one service instance**: the JSON store and
live connection registry belong to one server process. Multiple instances need
a shared database and event broker.

`DEMO_MODE=true` deliberately enables sample-account access (including admin)
and public sample reset for presentations. Use sample information only. With
`DEMO_MODE=false`, demo login, sample-password login, and reset are disabled.
This classroom build needs further account administration and authentication
hardening before collecting real resident information.

Hosting references: https://render.com/docs/deploy-node-express-app and
https://render.com/docs/disks.

## Demonstrate the instructor requirements

- **WebGL:** Open the dashboard and check **WebGL map renderer active**. The
  status areas are drawn with GLSL vertex/fragment shaders, a GPU vertex buffer,
  and `gl.drawArrays` in `src/components/WebGLZoneLayer.tsx`. SVG supplies labels,
  outlines, and accessible selection. If WebGL is unavailable, the map explicitly
  reports an SVG fallback; use a browser with WebGL enabled for assessment.
- **Multiple connected users:** Open the deployed address on two devices or in
  separate browser profiles. The header should show two connected browsers.
  Sign into separate demo resident accounts, post a report in one, and observe
  it appear on the other without reloading. Announcements and deletions also
  synchronize. `/api/events` maintains separate SSE connections and notifies
  every client when shared data changes. The count is open connections/tabs,
  not unique people. SSE reconnects automatically after interruptions.

This is a collaborative multiuser application, not a multiplayer game.

## Check a production build locally

```sh
npm run lint
npm run build
NODE_ENV=production DEMO_MODE=true npm start
```

The bundled server uses the `PORT` provided by the host (default 3000), serves
`dist`, and exposes `/api/health` for deployment health checks.
