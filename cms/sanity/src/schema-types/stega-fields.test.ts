import { readFileSync } from 'node:fs';
import { STEGA_TEXT_FIELDS } from '@marketing-blocks/adapter-sanity';
import { describe, expect, it } from 'vitest';

/*
 * Preview reads stega-encode the fields in STEGA_TEXT_FIELDS. Markers in an
 * enum would break validation, so check every such field against the
 * extracted schema: it must be free text wherever it appears.
 */

interface Node {
  type?: string;
  value?: unknown;
  of?: Node | Node[];
  attributes?: Record<string, { value: Node }>;
  [key: string]: unknown;
}

const schema: Node[] = JSON.parse(
  readFileSync(new URL('../../schema.json', import.meta.url), 'utf8'),
);

function isLiteralString(node: Node | undefined): boolean {
  if (!node) return false;
  if (node.type === 'string') return node.value !== undefined;
  if (node.type === 'union') return [node.of ?? []].flat().some(isLiteralString);
  return false;
}

/** Every attribute in the schema with the given name, at any depth. */
function attributesNamed(name: string): Node[] {
  const found: Node[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    const record = node as Node;
    for (const [key, attribute] of Object.entries(record.attributes ?? {})) {
      if (key === name) found.push(attribute.value);
    }
    Object.values(record).forEach(walk);
  };
  walk(schema);
  return found;
}

describe('STEGA_TEXT_FIELDS', () => {
  it.each([...STEGA_TEXT_FIELDS])('%s is free text everywhere it appears', (field) => {
    const nodes = attributesNamed(field);
    expect(nodes.length, `${field} is not in the schema`).toBeGreaterThan(0);
    for (const node of nodes) {
      const leaf = node.type === 'array' ? [node.of ?? []].flat()[0] : node;
      expect(isLiteralString(leaf), `${field} is an enum`).toBe(false);
    }
  });
});
