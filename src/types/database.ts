export type Category =
  | 'food'
  | 'transport'
  | 'housing'
  | 'health'
  | 'entertainment'
  | 'shopping'
  | 'other'

export const CATEGORIES: { value: Category; label: string; emoji: string }[] = [
  { value: 'food', label: 'Еда', emoji: '🍕' },
  { value: 'transport', label: 'Транспорт', emoji: '🚗' },
  { value: 'housing', label: 'Жильё', emoji: '🏠' },
  { value: 'health', label: 'Здоровье', emoji: '💊' },
  { value: 'entertainment', label: 'Развлечения', emoji: '🎬' },
  { value: 'shopping', label: 'Покупки', emoji: '🛍️' },
  { value: 'other', label: 'Другое', emoji: '📦' },
]

// Application types (used in components)
export interface Space {
  id: string
  name: string
  invite_code: string
  created_at: string
}

export interface Profile {
  id: string
  email: string
  name: string | null
  space_id: string | null
  created_at: string
}

export interface Expense {
  id: string
  space_id: string
  user_id: string
  user_email: string | null
  amount: number
  description: string | null
  category: Category
  receipt_url: string | null
  date: string
  created_at: string
}

// Supabase Database schema (matches generated type format)
export type Database = {
  public: {
    Tables: {
      spaces: {
        Row: {
          id: string
          name: string
          invite_code: string
          created_at: string
        }
        Insert: {
          id?: string
          name?: string
          invite_code?: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          invite_code?: string
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          email: string
          name: string | null
          space_id: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          name?: string | null
          space_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          space_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          id: string
          space_id: string
          user_id: string
          user_email: string | null
          amount: number
          description: string | null
          category: string
          receipt_url: string | null
          date: string
          created_at: string
        }
        Insert: {
          id?: string
          space_id: string
          user_id: string
          user_email?: string | null
          amount: number
          description?: string | null
          category?: string
          receipt_url?: string | null
          date?: string
          created_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          user_id?: string
          user_email?: string | null
          amount?: number
          description?: string | null
          category?: string
          receipt_url?: string | null
          date?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
