export type NoteFolder = {
  id: string
  user_id: string
  name: string
  color: string
  created_at: string
}

export type NoteRow = {
  id: string
  user_id: string
  title: string
  content: string
  folder_id: string | null
  subject: string | null
  tags: string[] | null
  is_starred: boolean
  linked_class: string | null
  created_at: string
  updated_at: string
}

export type NotesFilter = "all" | "recent" | "starred"
