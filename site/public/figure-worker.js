self.window = self;
importScripts(`/xray-kit.js${self.location.search}`);
onmessage = async ({ data: path }) => {
  try {
    const reply = await fetch(path);
    if (!reply.ok) throw new Error(`no figure at ${path}`);
    const { packed, table, ...figure } = await reply.json(), { prepared, buffers } = self.XrayKit.prepareXray(self.XrayKit.unpackPrims(packed, table));
    postMessage({ figure, prepared }, buffers);
  } catch (error) { postMessage({ error: String(error?.message ?? error) }); }
};
