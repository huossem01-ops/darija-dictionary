"use client";

import { BookOpen, Globe2, Languages, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { DictionaryEntry, WordSource } from "@/data/dictionary";

type DictionaryProps = {
  entries: DictionaryEntry[];
};

const sourceLabels: Record<WordSource, string> = {
  arabic: "阿语来源",
  french: "法语来源",
  amazigh: "柏柏尔语-Amazigh 来源",
};

const sourceIcons: Record<WordSource | "all", React.ReactNode> = {
  all: <Sparkles aria-hidden="true" />,
  arabic: <BookOpen aria-hidden="true" />,
  french: <Languages aria-hidden="true" />,
  amazigh: <Globe2 aria-hidden="true" />,
};

const filters: Array<{ value: WordSource | "all"; label: string }> = [
  { value: "all", label: "全部来源" },
  { value: "arabic", label: sourceLabels.arabic },
  { value: "french", label: sourceLabels.french },
  { value: "amazigh", label: sourceLabels.amazigh },
];

function normalizeSearch(value: string) {
  return value.trim().toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

function normalizeDarijaSounds(value: string) {
  return normalizeSearch(value)
    .replace(/7/g, "h")
    .replace(/9/g, "q")
    .replace(/3/g, "a")
    .replace(/2/g, "a");
}

function createSearchVariants(value: string) {
  const normalized = normalizeSearch(value);
  const soundNormalized = normalizeDarijaSounds(value);

  return Array.from(new Set([normalized, soundNormalized].filter(Boolean)));
}

function entryMatchesQuery(entry: DictionaryEntry, query: string) {
  if (!query) {
    return true;
  }

  const searchable = [
    entry.darija,
    entry.sourceText,
    entry.chinese,
    sourceLabels[entry.source],
    entry.source,
    entry.tifinagh ?? "",
    entry.note ?? "",
    ...entry.tags,
  ]
    .flatMap(createSearchVariants)
    .join(" ");

  return searchable.includes(query);
}

export function Dictionary({ entries }: DictionaryProps) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<WordSource | "all">("all");

  const normalizedQuery = normalizeSearch(query);

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const sourceMatches = source === "all" || entry.source === source;
      return sourceMatches && entryMatchesQuery(entry, normalizedQuery);
    });
  }, [entries, normalizedQuery, source]);

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-inner">
          <div className="masthead">
            <div>
              <p className="eyebrow">Algerian Darija for Chinese learners</p>
              <h1>Darija Atlas</h1>
              <p className="hero-copy">
                一个给中文学习者看的阿尔及利亚 Darija 词典。先从当地拉丁字母数字写法、词源和中文释义开始，把语言一点点收进自己的地图里。
              </p>
            </div>
            <aside className="culture-note" aria-label="文化说明">
              <strong>三条语言线索</strong>
              这里的词条按阿语、法语、柏柏尔语 / Amazigh 来源标注。Amazigh 来源词如果有提非纳文字，会在卡片里一起显示。
            </aside>
          </div>
        </div>
      </section>

      <section className="search-panel" aria-label="词典搜索">
        <div className="search-row">
          <label className="search-box">
            <Search size={22} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索 Darija、中文、来源或标签，例如 saha / 谢谢 / 法语来源"
              aria-label="搜索词条"
            />
          </label>
          <div className="stats" aria-live="polite">
            <span>
              找到 <strong>{filteredEntries.length}</strong> / {entries.length} 个词
            </span>
          </div>
        </div>

        <div className="filters" aria-label="来源筛选">
          {filters.map((filter) => (
            <button
              key={filter.value}
              className={`filter-button${source === filter.value ? " active" : ""}`}
              type="button"
              onClick={() => setSource(filter.value)}
              aria-pressed={source === filter.value}
            >
              {sourceIcons[filter.value]}
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      <section className="content">
        {filteredEntries.length > 0 ? (
          <div className="dictionary-grid">
            {filteredEntries.map((entry) => (
              <article className="entry-card" key={entry.id}>
                <div className="entry-top">
                  <div className="darija">{entry.darija}</div>
                  <span className={`source ${entry.source}`}>{sourceLabels[entry.source]}</span>
                </div>
                <p className="chinese">{entry.chinese}</p>
                {entry.sourceText ? (
                  <div className="source-text">
                    <span>原词</span>
                    {entry.sourceText}
                  </div>
                ) : null}
                {entry.source === "amazigh" && entry.tifinagh ? (
                  <div className="tifinagh" aria-label="提非纳文字">
                    {entry.tifinagh}
                  </div>
                ) : null}
                <div className="tags">
                  {entry.tags.map((tag) => (
                    <span className="tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                {entry.note ? <p className="note">{entry.note}</p> : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <strong>词库现在是空的</strong>
            以后你只需要补 data/words.csv，网页会自动读取你亲自整理的词条。
          </div>
        )}
      </section>
    </main>
  );
}
