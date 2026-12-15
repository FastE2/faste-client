'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import {
  getStoreSearchHistory,
  setStoreSearchHistory,
  clearStoreSearchHistory,
} from '@/helpers/storage';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSearchStore } from '@/stores/useSearchStore';
import useDebounce from '@/hooks/use-debounce';
import { getSearchSuggest } from '@/services/search.service';
import { hasVietnameseAccent } from '@/helpers/hasVietnameseAccent';
import { useTranslation } from 'react-i18next';
import { Clock, Search, TrendingUp, X } from 'lucide-react';

interface suggestKeywordType {
  keyword: string;
}

const SearchHeaderContent = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const { searchText, setSearchText } = useSearchStore();
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [suggestKeyword, setSuggestKeyword] = useState<suggestKeywordType[]>(
    [],
  );
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const debounce = useDebounce(searchText, 400);

  const POPULAR_KEYWORDS_INTERNAL = React.useMemo(
    () => [
      t('header.keywords.computer'),
      t('header.keywords.ram'),
      t('header.keywords.clothing'),
      t('header.keywords.laptop'),
      t('header.keywords.cosmetics'),
    ],
    [t],
  );

  useEffect(() => {
    const storedHistory = getStoreSearchHistory();
    if (storedHistory) {
      setSearchHistory(storedHistory);
    }
  }, []);

  useEffect(() => {
    if (!debounce) return;
    const fetchGetSearchSuggest = async (keyword: string) => {
      try {
        const res = await getSearchSuggest(keyword);
        const isAccent = keyword
          .trim()
          .split(/\s+/)
          .every((item) => hasVietnameseAccent(item));
        const field = isAccent ? 'keyword_raw' : 'keyword';

        const suggestList = (res.data || []).map((item: any) => ({
          ...item,
          keyword: String(item[field] || '').toLowerCase(),
        }));

        setSuggestKeyword(suggestList);
      } catch {
        setSuggestKeyword([]);
      }
    };
    fetchGetSearchSuggest(debounce);
  }, [debounce]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsVisible(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const saveSearchHistory = (query: string) => {
    const updatedHistory = [
      query,
      ...searchHistory.filter((item) => item !== query),
    ].slice(0, 5);
    setSearchHistory(updatedHistory);
    setStoreSearchHistory(updatedHistory);
  };

  const handleSearch = (keyword: string) => {
    const trimmed = keyword.trim();
    if (trimmed && !searchHistory.includes(trimmed)) {
      saveSearchHistory(trimmed);
    }
    setIsVisible(false);
    const params = new URLSearchParams(searchParams.toString());
    if (trimmed) params.set('keyword', trimmed);
    else params.delete('keyword');
    router.replace(`/product?${params.toString()}`);
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    clearStoreSearchHistory();
  };

  const handleDeleteSearchHistory = (index: number) => {
    const updatedHistory = searchHistory.filter((_, idx) => idx !== index);
    setSearchHistory(updatedHistory);
    setStoreSearchHistory(updatedHistory);
  };

  return (
    <div className="relative hidden md:block w-full" ref={searchRef}>
      {/* Unified Pill Search Bar */}
      <div className="flex h-10 w-full items-center rounded-full border border-border/80 bg-muted/40 pl-3.5 pr-1 transition-all focus-within:border-rose-500/70 focus-within:bg-background focus-within:ring-2 focus-within:ring-rose-500/15">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <input
          type="text"
          placeholder={t('header.searchPlaceholder')}
          className="h-full w-full bg-transparent px-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onFocus={() => setIsVisible(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch(searchText);
            }
          }}
        />
        {searchText && (
          <button
            type="button"
            onClick={() => setSearchText('')}
            aria-label="Xóa từ khóa"
            className="mr-1 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <Button
          type="button"
          size="sm"
          className="h-8 rounded-full bg-rose-600 hover:bg-rose-700 text-white px-4 text-xs font-medium cursor-pointer shrink-0"
          onClick={() => handleSearch(searchText)}
        >
          Tìm kiếm
        </Button>
      </div>

      {/* Dropdown Suggestions */}
      {isVisible && (
        <div className="absolute left-0 top-12 z-50 w-full rounded-2xl border border-border bg-popover p-3 shadow-xl text-popover-foreground">
          {searchText ? (
            <div className="space-y-1">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t('header.searchSuggestions')}
              </p>
              {suggestKeyword.length > 0 ? (
                suggestKeyword.slice(0, 8).map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted transition-colors cursor-pointer"
                    onClick={() => {
                      setSearchText(item.keyword);
                      handleSearch(item.keyword);
                    }}
                  >
                    <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{String(item.keyword)}</span>
                  </button>
                ))
              ) : (
                <p className="px-2.5 py-2 text-xs text-muted-foreground">
                  Nhấn Enter để tìm &ldquo;{searchText}&rdquo;
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* History */}
              <div className="space-y-1">
                <div className="flex items-center justify-between px-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t('header.searchHistory')}
                  </span>
                  {searchHistory.length > 0 && (
                    <button
                      type="button"
                      className="text-xs text-rose-600 hover:underline cursor-pointer"
                      onClick={handleClearHistory}
                    >
                      {t('header.clearAll')}
                    </button>
                  )}
                </div>
                {searchHistory.length > 0 ? (
                  searchHistory.slice(0, 5).map((keyword, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm hover:bg-muted transition-colors cursor-pointer"
                      onClick={() => {
                        setSearchText(keyword);
                        handleSearch(keyword);
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{keyword}</span>
                      </div>
                      <button
                        type="button"
                        aria-label="Xóa lịch sử"
                        className="rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSearchHistory(index);
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="px-2.5 py-1 text-xs text-muted-foreground">
                    {t('header.noSearchHistory')}
                  </p>
                )}
              </div>

              <div className="h-px bg-border/60" />

              {/* Popular Keywords */}
              <div className="space-y-2 px-1">
                <span className="inline-flex items-center gap-1 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
                  {t('header.popularKeywords')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_KEYWORDS_INTERNAL.map((keyword, index) => (
                    <button
                      key={index}
                      type="button"
                      className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-medium text-foreground hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                      onClick={() => {
                        setSearchText(keyword);
                        handleSearch(keyword);
                      }}
                    >
                      {keyword}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const SearchHeader = () => {
  const { t } = useTranslation();
  return (
    <Suspense
      fallback={
        <div className="hidden md:flex h-10 w-full items-center rounded-full border border-border/80 bg-muted/40 px-4">
          <span className="text-sm text-muted-foreground">
            {t('header.searchPlaceholder')}
          </span>
        </div>
      }
    >
      <SearchHeaderContent />
    </Suspense>
  );
};

export default SearchHeader;
