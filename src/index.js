/**
 * fallescape-api · HTTP wrapper
 * MIT · AI Native Solutions
 *
 * Thin Express layer over @ai-native-solutions/fallescape-sdk.
 * Stateless. Every request carries the manifest in the body.
 */

import express from 'express';
import fe from '@ai-native-solutions/fallescape-sdk';

const app = express();
app.use(express.json({ limit: '2mb' }));

// No analytics. No logging of request bodies (they may contain manifests).
app.use((req, _res, next) => { console.log(`${req.method} ${req.path}`); next(); });

app.get('/', (_req, res) => {
  res.json({
    name: 'fallescape-api',
    version: '1.0.0',
    sdk_version: fe.version,
    endpoints: [
      'GET  /health',
      'GET  /locations',
      'GET  /threats',
      'GET  /recovery-walk',
      'GET  /kit-categories',
      'POST /manifest/new         { owner_name, fingerprint? }',
      'POST /manifest/add-repo    { manifest, name, url, mirrors? }',
      'POST /manifest/add-mirror  { manifest, host, url, note? }',
      'POST /manifest/add-domain  { manifest, domain, registrar?, dns_records? }',
      'POST /manifest/add-contact { manifest, name, role?, channels? }',
      'POST /manifest/add-pointer { manifest, pointer }',
      'POST /manifest/validate    { manifest }',
      'POST /manifest/fingerprint { manifest }',
      'POST /manifest/plan-push   { manifest }',
      'POST /manifest/paper-card  { manifest, recovery_url }',
      'POST /encrypt              { manifest, passphrase }',
      'POST /decrypt              { envelope, passphrase }',
    ],
  });
});

app.get('/health', (_req, res) => res.json({ ok: true, sdk: fe.version }));

app.get('/locations', (_req, res) => res.json(fe.LOCATIONS));
app.get('/threats', (_req, res) => res.json(fe.THREAT_MATRIX));
app.get('/recovery-walk', (_req, res) => res.json(fe.RECOVERY_WALK));
app.get('/kit-categories', (_req, res) => res.json(fe.KIT_CATEGORIES));
app.get('/build-workflow', (_req, res) => res.json(fe.BUILD_WORKFLOW));

function ok(res, body) { res.json(body); }
function bad(res, e) { res.status(400).json({ error: e.message || String(e) }); }

app.post('/manifest/new', (req, res) => {
  try { ok(res, fe.newManifest({ name: req.body.owner_name, fingerprint: req.body.fingerprint })); }
  catch (e) { bad(res, e); }
});

app.post('/manifest/add-repo', (req, res) => {
  try { const { manifest, ...p } = req.body; ok(res, fe.addRepo(manifest, p)); }
  catch (e) { bad(res, e); }
});
app.post('/manifest/add-mirror', (req, res) => {
  try { const { manifest, ...p } = req.body; ok(res, fe.addMirror(manifest, p)); }
  catch (e) { bad(res, e); }
});
app.post('/manifest/add-domain', (req, res) => {
  try { const { manifest, ...p } = req.body; ok(res, fe.addDomain(manifest, p)); }
  catch (e) { bad(res, e); }
});
app.post('/manifest/add-contact', (req, res) => {
  try { const { manifest, ...p } = req.body; ok(res, fe.addContact(manifest, p)); }
  catch (e) { bad(res, e); }
});
app.post('/manifest/add-pointer', (req, res) => {
  try { ok(res, fe.addSecretPointer(req.body.manifest, req.body.pointer)); }
  catch (e) { bad(res, e); }
});

app.post('/manifest/validate', (req, res) => {
  try { ok(res, fe.validateManifest(req.body.manifest)); }
  catch (e) { bad(res, e); }
});

app.post('/manifest/fingerprint', async (req, res) => {
  try { ok(res, { fingerprint: await fe.fingerprint(req.body.manifest) }); }
  catch (e) { bad(res, e); }
});

app.post('/manifest/plan-push', (req, res) => {
  try { ok(res, fe.planPush(req.body.manifest)); }
  catch (e) { bad(res, e); }
});

app.post('/manifest/paper-card', async (req, res) => {
  try {
    const m = req.body.manifest;
    const fp = await fe.fingerprint(m);
    ok(res, {
      card: fe.paperCard({ ownerName: m?.owner?.name || '', fingerprint: fp, recoveryUrl: req.body.recovery_url }),
      fingerprint: fp,
    });
  } catch (e) { bad(res, e); }
});

app.post('/encrypt', async (req, res) => {
  try { ok(res, await fe.encryptManifest(req.body.manifest, req.body.passphrase)); }
  catch (e) { bad(res, e); }
});

app.post('/decrypt', async (req, res) => {
  try { ok(res, await fe.decryptManifest(req.body.envelope, req.body.passphrase)); }
  catch (e) { bad(res, e); }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`fallescape-api listening on :${PORT}`);
});
