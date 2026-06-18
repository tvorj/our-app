'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { CATEGORIES } from '@/types/database'
import type { Category } from '@/types/database'
import { Camera, X } from 'lucide-react'

const SPACE_ID = process.env.NEXT_PUBLIC_SPACE_ID!

export default function AddPage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<Category>('other')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function removePhoto() {
    setPhoto(null)
    setPhotoPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const numAmount = parseFloat(amount.replace(',', '.'))
    if (!numAmount || numAmount <= 0) { setError('Введите корректную сумму'); return }

    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    let receiptUrl: string | null = null
    if (photo) {
      const ext = photo.name.split('.').pop()
      const path = `${SPACE_ID}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('receipts').upload(path, photo)
      if (!uploadError) {
        const { data } = supabase.storage.from('receipts').getPublicUrl(path)
        receiptUrl = data.publicUrl
      }
    }

    const { error: insertError } = await supabase.from('expenses').insert({
      space_id: SPACE_ID,
      user_id: user.id,
      user_email: user.email,
      amount: numAmount,
      description: description || null,
      category,
      receipt_url: receiptUrl,
      date,
    })

    if (insertError) { setError('Ошибка сохранения'); setLoading(false); return }

    router.push('/feed')
    router.refresh()
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Новый расход</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Сумма</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="flex-1 text-4xl font-bold text-gray-900 bg-transparent focus:outline-none placeholder-gray-200"
              placeholder="0"
              min="0"
              step="any"
            />
            <span className="text-2xl font-semibold text-gray-300">₽</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Описание</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-gray-900 bg-transparent focus:outline-none placeholder-gray-300"
            placeholder="Кофе, продукты, кино..."
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Категория</label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl text-xs font-medium transition-all ${
                  category === cat.value
                    ? 'bg-emerald-50 text-emerald-600 ring-2 ring-emerald-400'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{cat.emoji}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Дата</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-gray-900 bg-transparent focus:outline-none"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4">
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Фото чека</label>
          {photoPreview ? (
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoPreview} alt="Чек" className="w-24 h-24 object-cover rounded-xl" />
              <button type="button" onClick={removePhoto} className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-0.5">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl px-4 py-3 hover:border-emerald-300 hover:text-emerald-500 transition-colors"
            >
              <Camera size={18} />
              Сфотографировать чек
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoChange} />
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-emerald-500 text-white font-semibold rounded-2xl shadow-sm hover:bg-emerald-600 active:bg-emerald-700 transition-colors disabled:opacity-50 text-base"
        >
          {loading ? 'Сохраняем...' : 'Сохранить'}
        </button>
      </form>
    </div>
  )
}
