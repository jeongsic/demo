export interface Note {
  id: string;
  notebook_id: string | null;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Notebook {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  note_count?: number;
}
