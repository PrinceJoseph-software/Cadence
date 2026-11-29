import type { LanguageCode } from './types';

export interface ImportExtraStrings {
  otherLabel: string;
  otherHint: string;
  dateOrderLabel: string;
  dateAuto: string;
  dateDMY: string;
  dateMDY: string;
  dateYMD: string;
  selfNotFound: string;
  /** {mb} = size limit in MB */
  fileTooLarge: string;
  noOtherMessages: string;
  privacyNote: string;
}

export const IMPORT_EXTRA_I18N: Record<LanguageCode, ImportExtraStrings> = {
  en: {
    otherLabel: 'Person to analyse',
    otherHint: 'Group chat detected: messages from everyone else are ignored.',
    dateOrderLabel: 'Date format',
    dateAuto: 'Auto-detect',
    dateDMY: 'Day / Month / Year',
    dateMDY: 'Month / Day / Year',
    dateYMD: 'Year / Month / Day',
    selfNotFound: 'This name does not appear in the chat, so every message would count as theirs. Pick your name from the list.',
    fileTooLarge: 'That file is larger than {mb} MB. Export a shorter date range and try again.',
    noOtherMessages: 'No messages from the other person were found. Check the names above.',
    privacyNote: 'Your chat is analysed in this browser and is not uploaded or stored by Cadence. Only import conversations you are entitled to process.',
  },
  es: {
    otherLabel: 'Persona a analizar',
    otherHint: 'Chat grupal detectado: se ignoran los mensajes de los demás.',
    dateOrderLabel: 'Formato de fecha',
    dateAuto: 'Detectar automáticamente',
    dateDMY: 'Día / Mes / Año',
    dateMDY: 'Mes / Día / Año',
    dateYMD: 'Año / Mes / Día',
    selfNotFound: 'Este nombre no aparece en el chat, así que todos los mensajes contarían como suyos. Elige tu nombre de la lista.',
    fileTooLarge: 'El archivo supera los {mb} MB. Exporta un periodo más corto e inténtalo de nuevo.',
    noOtherMessages: 'No se encontraron mensajes de la otra persona. Revisa los nombres.',
    privacyNote: 'Tu chat se analiza en este navegador; Cadence no lo sube ni lo guarda. Importa solo conversaciones que tengas derecho a procesar.',
  },
  fr: {
    otherLabel: 'Personne à analyser',
    otherHint: 'Discussion de groupe détectée : les messages des autres sont ignorés.',
    dateOrderLabel: 'Format de date',
    dateAuto: 'Détection automatique',
    dateDMY: 'Jour / Mois / Année',
    dateMDY: 'Mois / Jour / Année',
    dateYMD: 'Année / Mois / Jour',
    selfNotFound: 'Ce nom n’apparaît pas dans la discussion : tous les messages seraient attribués à l’autre personne. Choisissez votre nom dans la liste.',
    fileTooLarge: 'Ce fichier dépasse {mb} Mo. Exportez une période plus courte et réessayez.',
    noOtherMessages: 'Aucun message de l’autre personne n’a été trouvé. Vérifiez les noms.',
    privacyNote: 'Votre conversation est analysée dans ce navigateur ; Cadence ne l’envoie ni ne la conserve. N’importez que des conversations que vous avez le droit de traiter.',
  },
  de: {
    otherLabel: 'Zu analysierende Person',
    otherHint: 'Gruppenchat erkannt: Nachrichten aller anderen werden ignoriert.',
    dateOrderLabel: 'Datumsformat',
    dateAuto: 'Automatisch erkennen',
    dateDMY: 'Tag / Monat / Jahr',
    dateMDY: 'Monat / Tag / Jahr',
    dateYMD: 'Jahr / Monat / Tag',
    selfNotFound: 'Dieser Name kommt im Chat nicht vor, daher würden alle Nachrichten der anderen Person zugeordnet. Wähle deinen Namen aus der Liste.',
    fileTooLarge: 'Die Datei ist größer als {mb} MB. Exportiere einen kürzeren Zeitraum und versuche es erneut.',
    noOtherMessages: 'Keine Nachrichten der anderen Person gefunden. Prüfe die Namen.',
    privacyNote: 'Dein Chat wird in diesem Browser ausgewertet und von Cadence weder hochgeladen noch gespeichert. Importiere nur Gespräche, die du verarbeiten darfst.',
  },
  pt: {
    otherLabel: 'Pessoa a analisar',
    otherHint: 'Conversa em grupo detectada: as mensagens dos demais são ignoradas.',
    dateOrderLabel: 'Formato de data',
    dateAuto: 'Detectar automaticamente',
    dateDMY: 'Dia / Mês / Ano',
    dateMDY: 'Mês / Dia / Ano',
    dateYMD: 'Ano / Mês / Dia',
    selfNotFound: 'Este nome não aparece na conversa, então todas as mensagens contariam como da outra pessoa. Escolha seu nome na lista.',
    fileTooLarge: 'O arquivo tem mais de {mb} MB. Exporte um período menor e tente novamente.',
    noOtherMessages: 'Nenhuma mensagem da outra pessoa foi encontrada. Confira os nomes.',
    privacyNote: 'Sua conversa é analisada neste navegador; o Cadence não a envia nem a armazena. Importe apenas conversas que você tem direito de processar.',
  },
  it: {
    otherLabel: 'Persona da analizzare',
    otherHint: 'Chat di gruppo rilevata: i messaggi degli altri vengono ignorati.',
    dateOrderLabel: 'Formato data',
    dateAuto: 'Rilevamento automatico',
    dateDMY: 'Giorno / Mese / Anno',
    dateMDY: 'Mese / Giorno / Anno',
    dateYMD: 'Anno / Mese / Giorno',
    selfNotFound: 'Questo nome non compare nella chat, quindi tutti i messaggi verrebbero attribuiti all’altra persona. Scegli il tuo nome dall’elenco.',
    fileTooLarge: 'Il file supera i {mb} MB. Esporta un periodo più breve e riprova.',
    noOtherMessages: 'Nessun messaggio dell’altra persona trovato. Controlla i nomi.',
    privacyNote: 'La chat viene analizzata in questo browser; Cadence non la carica né la conserva. Importa solo conversazioni che hai il diritto di trattare.',
  },
  ja: {
    otherLabel: '分析する相手',
    otherHint: 'グループチャットを検出しました。他の参加者のメッセージは無視されます。',
    dateOrderLabel: '日付形式',
    dateAuto: '自動検出',
    dateDMY: '日 / 月 / 年',
    dateMDY: '月 / 日 / 年',
    dateYMD: '年 / 月 / 日',
    selfNotFound: 'この名前はチャットに見つかりません。すべてのメッセージが相手のものとして扱われます。一覧からご自身の名前を選んでください。',
    fileTooLarge: 'ファイルが {mb} MB を超えています。期間を短くしてエクスポートし直してください。',
    noOtherMessages: '相手のメッセージが見つかりません。名前を確認してください。',
    privacyNote: 'チャットはこのブラウザ内で分析され、Cadence がアップロードや保存をすることはありません。処理する権利のある会話だけをインポートしてください。',
  },
  zh: {
    otherLabel: '要分析的对象',
    otherHint: '检测到群聊：将忽略其他人的消息。',
    dateOrderLabel: '日期格式',
    dateAuto: '自动识别',
    dateDMY: '日 / 月 / 年',
    dateMDY: '月 / 日 / 年',
    dateYMD: '年 / 月 / 日',
    selfNotFound: '聊天中没有这个名字，所有消息都会被算作对方的。请从列表中选择你的名字。',
    fileTooLarge: '文件超过 {mb} MB。请导出更短的时间范围后重试。',
    noOtherMessages: '未找到对方的消息，请检查名字。',
    privacyNote: '聊天内容只在本浏览器中分析，Cadence 不会上传或保存。请仅导入你有权处理的对话。',
  },
  ko: {
    otherLabel: '분석할 상대',
    otherHint: '그룹 채팅이 감지되었습니다. 다른 사람의 메시지는 무시됩니다.',
    dateOrderLabel: '날짜 형식',
    dateAuto: '자동 감지',
    dateDMY: '일 / 월 / 년',
    dateMDY: '월 / 일 / 년',
    dateYMD: '년 / 월 / 일',
    selfNotFound: '이 이름이 채팅에 없어 모든 메시지가 상대의 것으로 처리됩니다. 목록에서 내 이름을 선택하세요.',
    fileTooLarge: '파일이 {mb}MB를 초과합니다. 기간을 줄여 다시 내보낸 후 시도하세요.',
    noOtherMessages: '상대의 메시지를 찾지 못했습니다. 이름을 확인하세요.',
    privacyNote: '채팅은 이 브라우저 안에서만 분석되며 Cadence가 업로드하거나 저장하지 않습니다. 처리할 권리가 있는 대화만 가져오세요.',
  },
  ar: {
    otherLabel: 'الشخص المراد تحليله',
    otherHint: 'تم اكتشاف محادثة جماعية: سيتم تجاهل رسائل الآخرين.',
    dateOrderLabel: 'تنسيق التاريخ',
    dateAuto: 'اكتشاف تلقائي',
    dateDMY: 'يوم / شهر / سنة',
    dateMDY: 'شهر / يوم / سنة',
    dateYMD: 'سنة / شهر / يوم',
    selfNotFound: 'هذا الاسم غير موجود في المحادثة، لذا ستُحسب كل الرسائل للطرف الآخر. اختر اسمك من القائمة.',
    fileTooLarge: 'حجم الملف يتجاوز {mb} ميغابايت. صدّر فترة أقصر وحاول مجددًا.',
    noOtherMessages: 'لم يتم العثور على رسائل من الطرف الآخر. تحقّق من الأسماء.',
    privacyNote: 'تُحلَّل محادثتك داخل هذا المتصفح ولا يرفعها Cadence أو يخزّنها. استورد فقط المحادثات التي يحق لك معالجتها.',
  },
};
