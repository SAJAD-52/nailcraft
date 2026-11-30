import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CalendarPlus,
  Check,
  Coffee,
  Shuffle,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { BOOKS_CATALOG, BookMood, BookSetting, CuratedBook } from '../../data/ritualCatalogs';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { RitualCopy } from '../../i18n/ritualTranslations';
import { JewelryMetal } from '../../types/studio';

interface BookStudioProps {
  beautyCopy: BeautyCopy;
  ritualCopy: RitualCopy;
  savedBookIds: string[];
  onToggleSaveBook: (bookId: string) => void;
  onScheduleReadingSession: (bookTitle: string) => void;
  onApplyBookAesthetic: (pairing: { nailHex: string; lipHex: string; metal: JewelryMetal; bookTitle: string }) => void;
}

const MOOD_LIST: BookMood[] = ['elegance', 'calm', 'ambition', 'romance', 'fiction'];
const SETTING_LIST: BookSetting[] = ['cafe_15', 'weekend', 'bedtime'];

const HardcoverBookSvg: React.FC<{ book: CuratedBook; vibeTag: string }> = ({ book, vibeTag }) => {
  return (
    <svg
      viewBox="0 0 180 245"
      className="w-full max-w-[148px] h-auto drop-shadow-[0_14px_22px_rgba(30,24,24,0.16)]"
      aria-label={book.title}
    >
      {/* Page edges */}
      <rect x="26" y="10" width="142" height="224" rx="5" fill="#F5EFE8" stroke="#D5CBC4" strokeWidth="1" />
      <line x1="162" y1="14" x2="162" y2="230" stroke="#DDD3CB" strokeWidth="1" />
      {/* Spine */}
      <rect x="14" y="8" width="20" height="226" rx="4" fill={book.coverPalette.spine} />
      {/* Main Linen Hardcover */}
      <rect x="26" y="8" width="136" height="226" rx="3" fill={book.coverPalette.bg} />
      {/* Embossed Foil Border */}
      <rect
        x="36"
        y="20"
        width="116"
        height="202"
        rx="2"
        fill="none"
        stroke={book.coverPalette.accent}
        strokeWidth="1"
        strokeOpacity="0.7"
      />
      <line x1="58" y1="42" x2="130" y2="42" stroke={book.coverPalette.accent} strokeWidth="0.9" strokeOpacity="0.8" />
      {/* Minimalist Foil Emblem */}
      <circle cx="94" cy="182" r="10" fill="none" stroke={book.coverPalette.accent} strokeWidth="1" />
      <circle cx="94" cy="182" r="3" fill={book.coverPalette.accent} />

      <text
        x="94"
        y="36"
        textAnchor="middle"
        fill={book.coverPalette.accent}
        fontSize="6.5"
        fontWeight="700"
        letterSpacing="1.2"
      >
        {vibeTag.slice(0, 22).toUpperCase()}
      </text>

      {/* Book Title Split cleanly across 2 lines */}
      <foreignObject x="42" y="58" width="104" height="90">
        <div
          style={{
            color: book.coverPalette.text,
            fontFamily: 'Georgia, serif',
            fontSize: '12.5px',
            lineHeight: '1.3',
            fontWeight: 600,
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: '0 4px',
          }}
        >
          {book.title}
        </div>
      </foreignObject>

      <text
        x="94"
        y="212"
        textAnchor="middle"
        fill={book.coverPalette.text}
        fillOpacity="0.78"
        fontSize="6.8"
      >
        {book.author.split(',')[0].slice(0, 24)}
      </text>
    </svg>
  );
};

export const BookStudio: React.FC<BookStudioProps> = ({
  beautyCopy,
  ritualCopy,
  savedBookIds,
  onToggleSaveBook,
  onScheduleReadingSession,
  onApplyBookAesthetic,
}) => {
  const bc = ritualCopy.books;

  const [moodFilter, setMoodFilter] = useState<'all' | BookMood>('all');
  const [settingFilter, setSettingFilter] = useState<'all' | BookSetting>('all');
  const [shelfOnly, setShelfOnly] = useState<boolean>(false);
  const [spotlightId, setSpotlightId] = useState<string>(BOOKS_CATALOG[0].id);
  const [appliedBookId, setAppliedBookId] = useState<string | null>(null);

  const visibleBooks = useMemo(() => {
    return BOOKS_CATALOG.filter((book) => {
      if (shelfOnly && !savedBookIds.includes(book.id)) return false;
      if (moodFilter !== 'all' && book.mood !== moodFilter) return false;
      if (settingFilter !== 'all' && book.setting !== settingFilter) return false;
      return true;
    });
  }, [moodFilter, settingFilter, shelfOnly, savedBookIds]);

  const spotlightBook = useMemo(() => {
    return (
      visibleBooks.find((b) => b.id === spotlightId) ||
      visibleBooks[0] ||
      BOOKS_CATALOG.find((b) => b.id === spotlightId) ||
      BOOKS_CATALOG[0]
    );
  }, [visibleBooks, spotlightId]);

  const spotlightLoc = bc.catalog[spotlightBook.id] || bc.catalog.parisian_chic;
  const spotlightPerfumeName =
    (ritualCopy.perfume.catalog[spotlightBook.pairing.perfumeId] || ritualCopy.perfume.catalog.iris_suede_minimal)
      .name;

  const handleSurpriseMe = () => {
    const pool = visibleBooks.length > 1 ? visibleBooks : BOOKS_CATALOG;
    const candidates = pool.filter((b) => b.id !== spotlightBook.id);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    setSpotlightId(chosen.id);
    if (shelfOnly && !savedBookIds.includes(chosen.id)) {
      setShelfOnly(false);
    }
  };

  const handleApplyBeauty = (book: CuratedBook) => {
    onApplyBookAesthetic({
      nailHex: book.pairing.nailHex,
      lipHex: book.pairing.lipHex,
      metal: book.pairing.metal,
      bookTitle: book.title,
    });
    setAppliedBookId(book.id);
    window.setTimeout(() => setAppliedBookId(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Studio Header & Shelf Toggle */}
      <div className="rounded-3xl border border-[#E5DDDB] bg-white p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D]">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{beautyCopy.studioDomains.books}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl text-[#1E1818] [text-wrap:balance]">{bc.title}</h1>
          <p className="text-sm text-[#5C504E] max-w-2xl">{bc.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex items-center gap-2 rounded-full bg-[#8C3B4D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#762E3E] transition-colors whitespace-nowrap min-h-[42px]"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>{bc.surpriseMeBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setShelfOnly((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${
              shelfOnly
                ? 'border-[#8C3B4D] bg-[#FAF3F5] text-[#8C3B4D]'
                : 'border-[#DFD5D2] bg-white text-[#1E1818] hover:border-[#8C3B4D]'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-[#8C3B4D]" />
            <span>
              {shelfOnly ? bc.allCatalogBtn : bc.savedShelfBtn} ({savedBookIds.length})
            </span>
          </button>
        </div>
      </div>

      {/* Mood & Reading Rhythm Filter Bar */}
      <div className="rounded-3xl border border-[#E5DDDB] bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMoodFilter('all')}
            className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
              moodFilter === 'all' ? 'bg-[#1E1818] text-white' : 'bg-[#FAF8F7] text-[#5C504E] hover:text-[#1E1818]'
            }`}
          >
            {bc.allMoods}
          </button>
          {MOOD_LIST.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMoodFilter(m)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                moodFilter === m ? 'bg-[#8C3B4D] text-white' : 'bg-[#FAF8F7] text-[#5C504E] hover:text-[#1E1818]'
              }`}
            >
              {bc.moods[m]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t lg:border-t-0 lg:border-s border-[#EFE8E6] pt-3 lg:pt-0 lg:ps-4">
          <button
            type="button"
            onClick={() => setSettingFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              settingFilter === 'all'
                ? 'border border-[#8C3B4D] text-[#8C3B4D] bg-[#FAF3F5]'
                : 'border border-[#E5DDDB] text-[#6B5E5B] hover:text-[#1E1818]'
            }`}
          >
            {bc.allSettings}
          </button>
          {SETTING_LIST.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSettingFilter(s)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                settingFilter === s
                  ? 'border border-[#8C3B4D] text-[#8C3B4D] bg-[#FAF3F5]'
                  : 'border border-[#E5DDDB] text-[#6B5E5B] hover:text-[#1E1818]'
              }`}
            >
              {bc.settings[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Book Spotlight + Aesthetic Reading Ritual */}
      <div className="rounded-3xl border border-[#E5DDDB] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 bg-[#FAF8F7] border-b lg:border-b-0 lg:border-e border-[#EFE8E6] p-7 flex flex-col items-center justify-center gap-4 text-center">
          <HardcoverBookSvg book={spotlightBook} vibeTag={spotlightLoc.vibeTag} />
          <div className="text-xs text-[#6B5E5B] font-mono-num">
            {spotlightBook.year} · {spotlightBook.pages} {bc.pagesLabel} · {spotlightBook.readingHours}
          </div>
        </div>

        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#8C3B4D]">
                {bc.moods[spotlightBook.mood]} · {bc.settings[spotlightBook.setting]}
              </span>
              <span className="text-[#6B5E5B]">{spotlightLoc.vibeTag}</span>
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl text-[#1E1818] [text-wrap:balance]">
                {spotlightBook.title}
              </h2>
              <p className="text-xs font-medium text-[#6B5E5B]">{spotlightBook.author}</p>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#8C3B4D]">
                {bc.whyLoveLabel}
              </div>
              <p className="text-sm leading-[1.68] text-[#1E1818]">{spotlightLoc.whyWomenLoveIt}</p>
            </div>

            {/* Book + Scent + Nail + Beverage Ritual Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#EFE8E6]">
              <div className="rounded-2xl border border-[#EFE8E6] bg-[#FAF8F7] p-3.5 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8C3B4D]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{bc.ritualLabel}</span>
                </div>
                <p className="text-xs text-[#5C504E] leading-relaxed">{spotlightLoc.ritualPairing}</p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#1E1818] font-medium">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: spotlightBook.pairing.nailHex }}
                  />
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: spotlightBook.pairing.lipHex }}
                  />
                  <span>{spotlightPerfumeName}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EFE8E6] bg-[#FAF8F7] p-3.5 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8C3B4D]">
                  <Coffee className="w-3.5 h-3.5" />
                  <span>{bc.drinkLabel}</span>
                </div>
                <p className="text-xs text-[#1E1818] font-medium leading-relaxed">{spotlightLoc.drinkPairing}</p>
                <div className="text-[11px] text-[#6B5E5B]">
                  {beautyCopy.jewelry.metals[spotlightBook.pairing.metal]}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onToggleSaveBook(spotlightBook.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${
                savedBookIds.includes(spotlightBook.id)
                  ? 'bg-[#6F8C7B] text-white'
                  : 'bg-[#8C3B4D] text-white hover:bg-[#762E3E]'
              }`}
            >
              {savedBookIds.includes(spotlightBook.id) ? (
                <BookmarkCheck className="w-3.5 h-3.5" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              <span>
                {savedBookIds.includes(spotlightBook.id) ? bc.savedOnShelfTag : bc.saveToShelfBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleApplyBeauty(spotlightBook)}
              className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-white px-4 py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] whitespace-nowrap min-h-[42px]"
            >
              {appliedBookId === spotlightBook.id ? (
                <Check className="w-3.5 h-3.5 text-[#6F8C7B]" />
              ) : (
                <Wand2 className="w-3.5 h-3.5 text-[#8C3B4D]" />
              )}
              <span>
                {appliedBookId === spotlightBook.id ? bc.appliedBookBeautyNotice : bc.applyBookBeautyBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onScheduleReadingSession(spotlightBook.title)}
              className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2.5 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D] whitespace-nowrap min-h-[42px]"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>{bc.scheduleReadingBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Curated Book Shelf Grid */}
      {visibleBooks.length === 0 ? (
        <div className="rounded-3xl border border-[#E5DDDB] bg-white p-10 text-center space-y-3">
          <BookOpen className="w-6 h-6 text-[#8C3B4D] mx-auto" />
          <p className="text-sm text-[#5C504E] max-w-md mx-auto">{bc.emptyShelf}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleBooks.map((book) => {
            const loc = bc.catalog[book.id] || bc.catalog.parisian_chic;
            const isSaved = savedBookIds.includes(book.id);
            const isFocused = spotlightBook.id === book.id;
            return (
              <article
                key={book.id}
                onClick={() => setSpotlightId(book.id)}
                className={`cursor-pointer rounded-3xl border p-5 transition-colors flex flex-col justify-between gap-4 ${
                  isFocused
                    ? 'border-[#8C3B4D] bg-[#FAF3F5]/60'
                    : 'border-[#E5DDDB] bg-white hover:border-[#8C3B4D]'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-16 rounded-lg shrink-0 border border-black/10 flex flex-col justify-between p-1.5"
                    style={{ backgroundColor: book.coverPalette.bg, color: book.coverPalette.text }}
                  >
                    <span
                      className="block w-full h-1 rounded-full"
                      style={{ backgroundColor: book.coverPalette.accent }}
                    />
                    <span className="text-[7px] font-serif leading-tight line-clamp-2 font-semibold">
                      {book.title}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] font-medium text-[#8C3B4D]">
                      {bc.moods[book.mood]} · {book.readingHours}
                    </div>
                    <h3 className="font-display text-lg leading-snug text-[#1E1818]">{book.title}</h3>
                    <p className="text-[11px] text-[#6B5E5B] truncate">{book.author}</p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#5C504E] line-clamp-2">{loc.whyWomenLoveIt}</p>

                <div className="pt-2 border-t border-[#EFE8E6] flex items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] text-[#6B5E5B] truncate">{loc.drinkPairing}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSaveBook(book.id);
                    }}
                    aria-label={isSaved ? bc.savedOnShelfTag : bc.saveToShelfBtn}
                    className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                      isSaved
                        ? 'border-[#6F8C7B] bg-[#6F8C7B] text-white'
                        : 'border-[#E5DDDB] bg-white text-[#8C3B4D] hover:border-[#8C3B4D]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
