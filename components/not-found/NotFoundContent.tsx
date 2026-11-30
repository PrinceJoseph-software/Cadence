'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Strings = { eyebrow: string; title: string; body: string; home: string; workbench: string; sample: string };

/** The 404 text in every interface language; English is rendered on the server. */
export const TEXT: Record<string, Strings> = {
  en: { eyebrow: 'Page not found', title: 'This conversation went quiet.', body: 'The page you were looking for doesn’t exist or has moved. These might help:', home: 'Home', workbench: 'Open the workbench', sample: 'Try a sample group chat' },
  es: { eyebrow: 'Página no encontrada', title: 'Esta conversación se quedó en silencio.', body: 'La página que buscabas no existe o se ha movido. Esto puede ayudarte:', home: 'Inicio', workbench: 'Abrir el banco de trabajo', sample: 'Probar un chat grupal de ejemplo' },
  fr: { eyebrow: 'Page introuvable', title: 'Cette conversation s’est tue.', body: 'La page que vous cherchiez n’existe pas ou a été déplacée. Ceci peut vous aider :', home: 'Accueil', workbench: 'Ouvrir l’atelier', sample: 'Essayer une discussion de groupe exemple' },
  de: { eyebrow: 'Seite nicht gefunden', title: 'Dieses Gespräch ist verstummt.', body: 'Die gesuchte Seite gibt es nicht oder sie wurde verschoben. Das hier hilft vielleicht:', home: 'Startseite', workbench: 'Werkbank öffnen', sample: 'Beispiel-Gruppenchat ausprobieren' },
  pt: { eyebrow: 'Página não encontrada', title: 'Esta conversa ficou em silêncio.', body: 'A página que você procurava não existe ou foi movida. Isto pode ajudar:', home: 'Início', workbench: 'Abrir a bancada', sample: 'Experimentar uma conversa em grupo de exemplo' },
  it: { eyebrow: 'Pagina non trovata', title: 'Questa conversazione si è fatta silenziosa.', body: 'La pagina che cercavi non esiste o è stata spostata. Questi link possono aiutarti:', home: 'Home', workbench: 'Apri il banco di lavoro', sample: 'Prova una chat di gruppo di esempio' },
  ja: { eyebrow: 'ページが見つかりません', title: 'この会話は途切れてしまったようです。', body: 'お探しのページは存在しないか、移動しました。こちらからどうぞ：', home: 'ホーム', workbench: 'ワークベンチを開く', sample: 'サンプルのグループチャットを試す' },
  zh: { eyebrow: '找不到页面', title: '这段对话安静下来了。', body: '你要找的页面不存在或已移动。也许这些能帮到你：', home: '首页', workbench: '打开工作台', sample: '试用示例群聊' },
  ko: { eyebrow: '페이지를 찾을 수 없음', title: '이 대화는 조용해졌어요.', body: '찾으시는 페이지가 없거나 옮겨졌습니다. 아래에서 시작해 보세요:', home: '홈', workbench: '워크벤치 열기', sample: '샘플 그룹 채팅 사용해 보기' },
  ar: { eyebrow: 'الصفحة غير موجودة', title: 'هدأت هذه المحادثة.', body: 'الصفحة التي تبحث عنها غير موجودة أو نُقلت. قد تساعدك هذه الروابط:', home: 'الرئيسية', workbench: 'افتح منصة العمل', sample: 'جرّب محادثة جماعية نموذجية' },
};


/**
 * The 404 message. English is rendered on the server; after the page loads it switches to the
 * language of the address the visitor tried (/ja/…), or else of their browser.
 */
export function NotFoundContent() {
  const [lang, setLang] = useState('en');
  useEffect(() => {
    const seg = window.location.pathname.split('/')[1];
    const nav = (navigator.language || 'en').slice(0, 2);
    const chosen = TEXT[seg] ? seg : TEXT[nav] ? nav : 'en';
    if (chosen === 'en') return;
    document.documentElement.lang = chosen === 'zh' ? 'zh-Hans' : chosen;
    document.documentElement.dir = chosen === 'ar' ? 'rtl' : 'ltr';
    document.title = `${TEXT[chosen].eyebrow} · Cadence`;
    const id = window.setTimeout(() => setLang(chosen), 0);
    return () => window.clearTimeout(id);
  }, []);
  const t = TEXT[lang];
  const href = (path: string) => (lang === 'en' ? path : `/${lang}${path === '/' ? '' : path}`);

  return (
    <div className="text-center max-w-md">
      {/* The logo's two arcs, drawn apart: a conversation that stopped. */}
      <svg width="96" height="96" viewBox="0 0 36 36" className="mx-auto" aria-hidden="true">
        <g transform="translate(1.8 1.8) scale(0.9)">
          <path d="M 29.08 9.47 A 12.75 12.75 0 1 0 11.40 27.77" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 4" fill="none" />
          <path d="M 15.10 12.64 A 7.0 7.0 0 1 0 24.80 22.68" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="29.08" cy="26.53" r="2.1" fill="#CBD5E1" />
        </g>
      </svg>
      <p className="mt-6 text-[11px] font-mono uppercase tracking-[0.14em] text-blue-700">404 · {t.eyebrow}</p>
      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em]">{t.title}</h1>
      <p className="mt-3 text-sm text-slate-600 leading-relaxed">{t.body}</p>
      <nav className="mt-7 flex flex-wrap justify-center gap-3 text-sm font-medium">
        <Link href={href('/')} className="px-4 py-2 rounded-lg bg-slate-950 text-white hover:bg-slate-800">
          {t.home}
        </Link>
        <Link href={href('/workbench')} className="px-4 py-2 rounded-lg border border-[#E4E7EC] bg-white hover:bg-slate-50">
          {t.workbench}
        </Link>
        <Link href={`${href('/workbench')}?sample=group`} className="px-4 py-2 rounded-lg border border-[#E4E7EC] bg-white hover:bg-slate-50">
          {t.sample}
        </Link>
      </nav>
    </div>
  );
}
