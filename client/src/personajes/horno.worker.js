// horno.worker.js — Hornea las esculturas de plastilina en segundo plano para que el juego no se congele.
import { hornear } from './nucleo.js';

self.onmessage = (e) => {
  const { id, prims, nHuesos, h } = e.data;
  try {
    const r = hornear(prims, nHuesos, h);
    self.postMessage({ id, r }, [r.pos.buffer, r.nor.buffer, r.col.buffer, r.tipo.buffer, r.sIdx.buffer, r.sPeso.buffer, r.indice.buffer]);
  } catch (err) {
    self.postMessage({ id, error: String(err && err.message || err) });
  }
};
