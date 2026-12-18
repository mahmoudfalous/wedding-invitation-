'use client';

import { ThemeConfig } from '@/app/constants/themes';
import { formatLocalizedDate } from '@/app/lib/i18n';

interface Props {
  isCreator: boolean;
  theme: ThemeConfig;
  rsvps: any[];
  rsvpsLoading: boolean;
  fetchRsvps: () => void;
  langConfig: {
    lang: 'en' | 'ar';
    isAr: boolean;
    dir: 'ltr' | 'rtl';
    fontTitle: string;
    fontBody: string;
    t: Record<string, string>;
  };
}

export default function CreatorDashboard({
  isCreator,
  theme,
  rsvps,
  rsvpsLoading,
  fetchRsvps,
  langConfig,
}: Props) {
  const { lang, isAr, dir, fontTitle, fontBody, t } = langConfig;

  if (!isCreator) return null;

  const formattedDate = (dString: string) =>
    formatLocalizedDate(dString, lang, { month: 'short', day: 'numeric' });

  const totalGuestsCount = rsvps.reduce(
    (acc, r) => acc + (r.attending ? r.guests_count || 1 : 0),
    0
  );

  return (
    <section dir={dir} className="py-16 px-6 max-w-4xl mx-auto">
      <div
        className={`border-2 border-dashed rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-xl ${theme.cardBg} ${theme.border}`}
      >
        <div
          className={`absolute top-0 px-4 py-1.5 text-[10px] font-bold select-none text-stone-950 ${
            isAr
              ? 'left-0 rounded-br-2xl font-tajawal arabic-text'
              : 'right-0 rounded-bl-2xl uppercase tracking-widest'
          }`}
          style={{ backgroundColor: theme.accentHex }}
        >
          {t.creatorAccess}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pt-2">
          <div>
            <h2 className={`text-2xl sm:text-3xl font-bold ${fontTitle}`} style={{ color: theme.accentHex }}>
              {t.rsvpDashboard}
            </h2>
            <p className={`text-xs opacity-65 mt-1 ${fontBody}`}>{t.realtimeStats}</p>
          </div>
          <button
            type="button"
            onClick={fetchRsvps}
            disabled={rsvpsLoading}
            className={`px-4 py-2 rounded-full border ${theme.border} text-xs font-bold hover:opacity-80 transition-all flex items-center gap-1.5 disabled:opacity-40 cursor-pointer ${
              isAr ? 'font-tajawal arabic-text' : 'uppercase tracking-widest'
            }`}
          >
            {rsvpsLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              `🔄 ${t.refreshList}`
            )}
          </button>
        </div>

        {/* Statistics Row */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className={`border ${theme.border} p-4 rounded-2xl text-center`}>
            <span className={`text-[11px] font-semibold opacity-60 block mb-1 ${fontBody}`}>
              {t.responses}
            </span>
            <span className="text-2xl sm:text-3xl font-bold" style={{ color: theme.accentHex }}>
              {rsvps.length}
            </span>
          </div>
          <div className={`border ${theme.border} p-4 rounded-2xl text-center`}>
            <span className={`text-[11px] font-semibold opacity-60 block mb-1 ${fontBody}`}>
              {t.attending}
            </span>
            <span className="text-2xl sm:text-3xl font-bold text-emerald-500">
              {rsvps.filter((r) => r.attending).length}
            </span>
          </div>
          <div className={`border ${theme.border} p-4 rounded-2xl text-center`}>
            <span className={`text-[11px] font-semibold opacity-60 block mb-1 ${fontBody}`}>
              {t.totalGuests}
            </span>
            <span className="text-2xl sm:text-3xl font-bold text-sky-500">
              {totalGuestsCount}
            </span>
          </div>
        </div>

        {/* RSVP Guest List */}
        <div className={`border ${theme.border} rounded-2xl overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className={`w-full text-xs ${fontBody} ${isAr ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className={`border-b ${theme.border} opacity-75 font-bold`}>
                  <th className="p-4">{t.guestName}</th>
                  <th className="p-4">{t.status}</th>
                  <th className="p-4 text-center">{t.count}</th>
                  <th className="p-4">{t.messageNotes}</th>
                  <th className={`p-4 ${isAr ? 'text-left' : 'text-right'}`}>{t.rsvpDate}</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${theme.border}`}>
                {rsvps.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center opacity-50">
                      {rsvpsLoading ? t.loadingGuests : t.noResponses}
                    </td>
                  </tr>
                ) : (
                  rsvps.map((rsvp) => (
                    <tr key={rsvp.id} className="hover:opacity-90 transition-all">
                      <td className="p-4 font-semibold" dir="auto">
                        {rsvp.name}
                      </td>
                      <td className="p-4">
                        {rsvp.attending ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                            {t.attending}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                            {t.declined}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center font-bold" style={{ color: theme.accentHex }}>
                        {rsvp.attending ? rsvp.guests_count : '—'}
                      </td>
                      <td className="p-4 max-w-xs truncate opacity-80" title={rsvp.notes} dir="auto">
                        {rsvp.notes || <span className="opacity-35">—</span>}
                      </td>
                      <td className={`p-4 opacity-60 ${isAr ? 'text-left' : 'text-right'}`}>
                        {formattedDate(rsvp.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
