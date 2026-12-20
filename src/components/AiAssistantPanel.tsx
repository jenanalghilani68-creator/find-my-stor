import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Compass,
  Loader2,
  MessageSquareText,
  Send,
} from 'lucide-react';
import { FLOOR_LABELS, SHOPS, type Shop, type StartingPoint } from '../data/mallData';

export interface AssistantResult {
  query: string;
  reply: string;
  understoodIntent: string;
  suggestedShopIds: string[];
  noExactMatch: boolean;
  followUpQueries: string[];
}

interface AiAssistantPanelProps {
  startingPoint: StartingPoint;
  externalQuery: string | null;
  onExternalQueryConsumed: () => void;
  onSelectShop: (shop: Shop) => void;
}

const SAMPLE_PROMPTS = [
  'I need Arabic perfume as a gift',
  'Where can I get specialty coffee?',
  'Kids toys and a pharmacy',
  'Do you have Zara or Starbucks?',
];

export function AiAssistantPanel({
  startingPoint,
  externalQuery,
  onExternalQueryConsumed,
  onSelectShop,
}: AiAssistantPanelProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssistantResult | null>(null);

  const runQuery = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setInput(trimmed);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          startingPointId: startingPoint.id,
        }),
      });
      const data = (await response.json()) as Partial<AssistantResult> & { error?: string };

      if (!response.ok) {
        setError(data.error || 'Could not reach the AI search assistant right now.');
        setResult(null);
        return;
      }

      setResult({
        query: trimmed,
        reply: data.reply || 'Here are the closest matching shops from the sample directory.',
        understoodIntent: data.understoodIntent || trimmed,
        suggestedShopIds: Array.isArray(data.suggestedShopIds) ? data.suggestedShopIds : [],
        noExactMatch: Boolean(data.noExactMatch),
        followUpQueries: Array.isArray(data.followUpQueries) ? data.followUpQueries : [],
      });
    } catch {
      setError('Network error while contacting the AI search assistant. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalQuery && externalQuery.trim()) {
      const q = externalQuery.trim();
      onExternalQueryConsumed();
      void runQuery(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runQuery(input);
  };

  const suggestedShops = result
    ? result.suggestedShopIds
        .map((id) => SHOPS.find((s) => s.id === id))
        .filter((s): s is Shop => Boolean(s))
    : [];

  return (
    <section
      id="ai-assistant"
      className="scroll-mt-20 bg-[#EAF1F8] border-y border-[#D6E3F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left intro column */}
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold text-[#0B5CAD] flex items-center gap-1.5">
            <MessageSquareText className="h-4 w-4" />
            <span>AI Search Assistant</span>
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F2137] tracking-tight text-balance">
            Describe what you need in your own words
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-[#45596F] leading-relaxed max-w-md">
            Not sure of a shop name or spelling? Ask about gifts, food, phone repairs, coffee, or errands. Suggestions are matched strictly against the Oman Mall sample demo directory.
          </p>

          <div className="mt-6">
            <p className="text-xs font-medium text-[#45596F] mb-2.5">Try an example question</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void runQuery(prompt)}
                  disabled={loading}
                  className="px-3.5 py-2 rounded-lg border border-[#C9D8E8] bg-white text-xs font-medium text-[#0F2137] hover:border-[#0B5CAD] hover:text-[#0B5CAD] transition-colors cursor-pointer disabled:opacity-50 shadow-[0_1px_2px_rgba(15,33,55,0.03)]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right interactive assistant card */}
        <div className="lg:col-span-7 bg-white border border-[#D4E0EC] rounded-2xl p-5 sm:p-6 shadow-[0_1px_4px_rgba(15,33,55,0.05)]">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="ai-query-input" className="sr-only">
              Ask the AI search assistant
            </label>
            <input
              id="ai-query-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., Where can I buy running shoes or fix my phone screen?"
              className="flex-1 h-11 px-4 rounded-lg border border-[#CBD5E1] bg-[#FAFBFD] text-sm text-[#0F2137] placeholder:text-[#7A8A9E] focus:bg-white focus:border-[#0B5CAD] focus:outline-none focus:ring-2 focus:ring-[#0B5CAD]/15"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-11 px-5 rounded-lg bg-[#0B5CAD] text-white text-sm font-semibold hover:bg-[#084482] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span>{loading ? 'Searching…' : 'Ask Assistant'}</span>
            </button>
          </form>

          <p className="mt-2.5 text-[11px] text-[#64748B]">
            Starting point context: <span className="font-medium text-[#0F2137]">{startingPoint.name}</span> ({FLOOR_LABELS[startingPoint.floor]})
          </p>

          {/* Loading State */}
          {loading && (
            <div className="mt-5 pt-5 border-t border-[#E6ECF2] space-y-3" aria-live="polite">
              <div className="h-4 w-2/5 bg-[#EEF3F8] rounded animate-pulse" />
              <div className="h-4 w-full bg-[#EEF3F8] rounded animate-pulse" />
              <div className="h-4 w-4/5 bg-[#EEF3F8] rounded animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="h-20 rounded-lg bg-[#F4F7FA] animate-pulse" />
                <div className="h-20 rounded-lg bg-[#F4F7FA] animate-pulse" />
              </div>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#F2C6C6] bg-[#FEF3F3] p-4 flex items-start gap-3 text-sm text-[#8F1D1D]"
            >
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Assistant unavailable</p>
                <p className="mt-0.5 text-xs leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Empty idle state */}
          {!loading && !error && !result && (
            <div className="mt-5 pt-5 border-t border-[#E6ECF2] flex items-center gap-3 text-xs text-[#526378]">
              <Compass className="h-4.5 w-4.5 text-[#0B5CAD] shrink-0" />
              <span>
                Ask about any store, gift idea, cuisine, or typo — then select a suggested shop to route directly on the Oman Mall map.
              </span>
            </div>
          )}

          {/* Assistant Result */}
          {!loading && !error && result && (
            <div className="mt-5 pt-5 border-t border-[#E6ECF2] space-y-4" aria-live="polite">
              <div className="space-y-1">
                <p className="text-[11px] text-[#526378]">
                  Interpreted as: <span className="font-semibold text-[#0F2137]">{result.understoodIntent}</span>
                  {result.noExactMatch ? (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="font-medium text-[#A65307]">No exact match in demo directory</span>
                    </>
                  ) : null}
                </p>
                <p className="text-sm text-[#0F2137] leading-relaxed">{result.reply}</p>
              </div>

              {suggestedShops.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {suggestedShops.map((shop) => (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => onSelectShop(shop)}
                      className="text-left p-3.5 rounded-lg border border-[#D9E2EC] bg-[#FAFBFD] hover:bg-[#E8F1FB] hover:border-[#0B5CAD] transition-colors flex flex-col justify-between gap-2 cursor-pointer group"
                    >
                      <div>
                        <p className="text-[11px] text-[#526378] flex items-center gap-1.5">
                          <span className="font-mono font-semibold text-[#0B5CAD]">{shop.unitCode}</span>
                          <span aria-hidden="true">·</span>
                          <span>{FLOOR_LABELS[shop.floor]}</span>
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#0F2137]">{shop.name}</p>
                        <p className="mt-0.5 text-xs text-[#526378] line-clamp-2">{shop.description}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#0B5CAD] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        <span>Show route on map</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#526378] bg-[#F4F7FA] rounded-lg px-3.5 py-2.5">
                  No matching demo shops were returned for this query. Try broadening your request or browsing the directory below.
                </p>
              )}

              {result.followUpQueries.length > 0 && (
                <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#526378]">Related searches:</span>
                  {result.followUpQueries.map((fq) => (
                    <button
                      key={fq}
                      type="button"
                      onClick={() => void runQuery(fq)}
                      className="text-[#0B5CAD] font-medium underline underline-offset-2 hover:text-[#084482] cursor-pointer"
                    >
                      {fq}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
