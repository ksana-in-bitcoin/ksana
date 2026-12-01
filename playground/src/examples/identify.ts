/** Which example a deployed contract is: the one whose distinctive view answers and decodes with its ABI. */
import { readMethod } from '../chain/views';
import type { Connection } from '../chain/connection';
import { EXAMPLES, exampleAbi, type ExampleId } from '.';

const PROBES: Record<ExampleId, string> = {
  counter: 'get', token: 'info', ks20: 'metadata', nft: 'collection', amm: 'tokens', lending: 'market', multisig: 'wallet', vesting: 'count',
};

/**
 * `prefer` wins when its view answers too (a KS-20 token that also has a `get` stays on the page it was opened on), and Counter, whose
 * `get() -> u64` many contracts have, only when no other does
 */
export async function identify(conn: Connection, contract: string, prefer?: ExampleId): Promise<ExampleId | null> {
  const results = await Promise.all(EXAMPLES.map(async (def) => {
    const abi = exampleAbi(def);
    if (!abi) return null;
    try {
      await readMethod(conn, contract, abi, PROBES[def.id], []);
      return def.id;
    } catch {
      return null;
    }
  }));
  const found = results.filter((r): r is ExampleId => r !== null);
  if (prefer && found.includes(prefer)) return prefer;
  return found.find((r) => r !== 'counter') ?? found[0] ?? null;
}
