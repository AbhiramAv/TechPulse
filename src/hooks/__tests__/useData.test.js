import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useData } from '../useData.js';

const CACHE_KEY = 'tech_pulse_cache';
const MOCK_DATA = { github: { pushEventsPerHr: 1 }, hn: {}, npm: {}, pypi: {}, crates: {}, devto: {}, stackoverflow: {}, techs: [], ticker: [] };

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  delete global.fetch;
});

describe('useData', () => {
  it('resolves with data and loading=false', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeDefined();
  });

  it('falls back gracefully and returns data when all fetches fail', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeDefined();
    expect(result.current.data.techs).toBeDefined();
    expect(result.current.error).toBeNull();
  });

  it('reads from localStorage when cache is fresh (< 5 min old)', async () => {
    const freshCache = { ts: Date.now(), data: MOCK_DATA };
    localStorage.setItem(CACHE_KEY, JSON.stringify(freshCache));
    global.fetch = vi.fn();
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.current.data).toEqual(MOCK_DATA);
  });

  it('skips cache and re-fetches when cache is stale (> 5 min)', async () => {
    const staleCache = { ts: Date.now() - 6 * 60 * 1000, data: MOCK_DATA };
    localStorage.setItem(CACHE_KEY, JSON.stringify(staleCache));
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(global.fetch).toHaveBeenCalled();
  });

  it('caches data on successful fetch', async () => {
    // Mock all fetches to return minimal valid JSON so fetchAll succeeds
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('arxiv.org')) {
        const xml = '<?xml version="1.0"?><feed xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/"><opensearch:totalResults>0</opensearch:totalResults></feed>';
        return Promise.resolve({ ok: true, text: () => Promise.resolve(xml) });
      }
      let body;
      if (url.includes('github.com/events'))                           body = [];
      else if (url.includes('github.com/search'))                      body = { items: [], total_count: 0 };
      else if (url.includes('hacker-news.firebaseio.com/v0/topstories')) body = [];
      else if (url.includes('npmjs.org/downloads'))                    body = { downloads: 1000 };
      else if (url.includes('pypistats.org'))                          body = { data: { last_day: 500000 } };
      else if (url.includes('crates.io'))                              body = { crate: { recent_downloads: 200 } };
      else if (url.includes('dev.to'))                                 body = [];
      else if (url.includes('stackexchange.com'))                      body = { total: 100 };
      else if (url.includes('huggingface.co'))                         body = [];
      else body = {};
      return Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
    });

    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBeDefined();
    const cached = JSON.parse(localStorage.getItem('tech_pulse_cache'));
    expect(cached).not.toBeNull();
    expect(cached.ts).toBeTypeOf('number');
    expect(cached.data).toBeDefined();
  });

  it('includes labs data with hf.taskGroups and arxiv.papers when fetches succeed', async () => {
    const arxivXml = `<?xml version="1.0"?>
      <feed xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/">
        <opensearch:totalResults>42</opensearch:totalResults>
        <entry>
          <id>http://arxiv.org/abs/2401.00001v1</id>
          <title>Test Paper Title</title>
          <author><name>Jane Doe</name></author>
          <summary>A test abstract for the paper.</summary>
          <published>2026-05-09T00:00:00Z</published>
          <category term="cs.AI" scheme="http://arxiv.org/schemas/atom"/>
        </entry>
      </feed>`;

    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('arxiv.org')) {
        return Promise.resolve({ ok: true, text: () => Promise.resolve(arxivXml) });
      }
      if (url.includes('huggingface.co')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve([
          { modelId: 'meta-llama/Llama-3', pipeline_tag: 'text-generation', downloads: 1_000_000, likes: 100 },
        ]) });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
    });

    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data.labs).toBeDefined();
    expect(result.current.data.labs.hf.taskGroups).toHaveLength(1);
    expect(result.current.data.labs.hf.taskGroups[0].task).toBe('text-generation');
    expect(result.current.data.labs.papers).toHaveLength(1);
    expect(result.current.data.labs.papers[0].title).toBe('Test Paper Title');
    expect(result.current.data.labs.gap).toHaveLength(1);
  });

  it('returns empty labs arrays when hf, arxiv, spaces and datasets fetches fail', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useData());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data.labs).toBeDefined();
    expect(result.current.data.labs.hf.taskGroups).toHaveLength(0);
    expect(result.current.data.labs.papers).toHaveLength(0);
    expect(result.current.data.labs.spaces).toHaveLength(0);
    expect(result.current.data.labs.datasets).toHaveLength(0);
  });
});
