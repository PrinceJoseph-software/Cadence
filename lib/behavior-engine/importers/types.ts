/** A conversation as read from an export, before roles (you / them) are assigned. */
export interface RawMessage {
  sender: string;
  /** ISO-8601; importers never invent "now" — missing times are left null and filled later */
  timestamp: string | null;
  text: string;
  /** optional explicit reply-strategy tag (Cadence format only) */
  strategy?: string;
}

export interface RawConversation {
  formatId: string;
  title?: string;
  /** participants in order of activity (most messages first) */
  participants: string[];
  messages: RawMessage[];
  warnings: string[];
  /** set when the export itself says which participant is the owner of the account */
  selfHint?: string;
}

export interface Importer {
  id: string;
  label: string;
  /** file extensions this importer accepts (for the file picker) */
  extensions: string[];
  /** 0 = not this format, 1 = certain */
  detect(text: string, fileName?: string): number;
  parse(text: string, options?: { dateOrder?: 'auto' | 'DMY' | 'MDY' | 'YMD' }): RawConversation;
}
