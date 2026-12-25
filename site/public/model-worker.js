self.window = self;
importScripts(`/gallery.js${self.location.search}`);
onmessage = async ({ data: path }) => {
  try {
    if (path.startsWith("/prints")) { const levels = await self.XrayGallery.letters(path); return postMessage(levels, levels.map((level) => level.buffer)); }
    const reply = await fetch(path);
    if (!reply.ok) throw new Error(`no model at ${path}`);
    const model = await self.XrayGallery.decode(await reply.arrayBuffer());
    postMessage(model, [model.inst, model.loops, model.verts, model.index.buffer]);
  } catch (error) { postMessage({ error: String(error?.message ?? error) }); }
};
