import { useEffect, useState } from 'react';

import { apiRequest } from '../api/client';
import type { BlockchainBlock } from '../types';

type ChainHealth = {
  enabled: boolean;
  configured: boolean;
  chain_valid: boolean | null;
  length: number | null;
};

export function BlockchainPage() {
  const [blocks, setBlocks] = useState<BlockchainBlock[]>([]);
  const [health, setHealth] = useState<ChainHealth | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [h, list] = await Promise.all([
          apiRequest<ChainHealth>('/api/v1/health/blockchain'),
          apiRequest<BlockchainBlock[]>('/api/v1/blockchain/blocks?limit=30'),
        ]);
        setHealth(h);
        setBlocks(list);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erreur');
      }
    })();
  }, []);

  return (
    <div>
      <h2 className="text-xl font-semibold">Blockchain locale</h2>
      <p className="mt-1 text-sm text-slate-600">
        Traçabilité des enregistrements patients et validations de diagnostic.
      </p>
      {error && <p className="mt-4 text-red-700">{error}</p>}
      {health && (
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span className="rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
            Activée : {health.enabled ? 'oui' : 'non'}
          </span>
          <span className="rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
            Configurée : {health.configured ? 'oui' : 'non'}
          </span>
          {health.chain_valid != null && (
            <span className="rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
              Chaîne valide : {health.chain_valid ? 'oui' : 'non'}
            </span>
          )}
          {health.length != null && (
            <span className="rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
              Blocs : {health.length}
            </span>
          )}
        </div>
      )}
      <ul className="mt-6 space-y-2">
        {blocks.map((b) => (
          <li
            key={b.index}
            className="rounded-xl border border-slate-200 bg-white p-4 text-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">Bloc #{b.index}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                {b.type ?? '—'}
              </span>
            </div>
            <p className="mt-2 break-all font-mono text-xs text-slate-500">{b.hash}</p>
          </li>
        ))}
        {blocks.length === 0 && !error && (
          <li className="text-center text-slate-500">Aucun bloc.</li>
        )}
      </ul>
    </div>
  );
}