'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { searchTeams } from '@/lib/football-api'
import type { Team } from '@/types/football'

interface TeamSearchProps {
  label: string
  selected: Team | null
  onSelect: (team: Team) => void
  accent: 'teamA' | 'teamB'
}

const ACCENT_BORDER: Record<TeamSearchProps['accent'], string> = {
  teamA: 'focus:border-teamA',
  teamB: 'focus:border-teamB',
}

/** Input de búsqueda de equipos con debounce de 400ms contra el proxy interno. */
export default function TeamSearch({ label, selected, onSelect, accent }: TeamSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Team[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query.trim()) {
      setResults([])
      return
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true)
      try {
        const teams = await searchTeams(query)
        setResults(teams)
        setIsOpen(true)
      } catch {
        setResults([])
      } finally {
        setIsSearching(false)
      }
    }, 400)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  function handleSelect(team: Team) {
    onSelect(team)
    setQuery('')
    setResults([])
    setIsOpen(false)
  }

  return (
    <div className="relative w-full">
      <label className="mb-1 block text-sm font-medium text-slate-300">{label}</label>

      {selected ? (
        <div className="flex items-center gap-3 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2">
          <Image src={selected.logo} alt={selected.name} width={28} height={28} unoptimized />
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-100">{selected.name}</span>
            <span className="text-xs text-slate-400">{selected.country}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="ml-auto text-xs text-slate-400 underline hover:text-slate-200"
          >
            Cambiar
          </button>
        </div>
      ) : null}

      {!selected || isOpen ? (
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Buscar equipo por nombre..."
          className={`w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none ${ACCENT_BORDER[accent]}`}
        />
      ) : null}

      {isSearching ? (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-400">
          Buscando...
        </div>
      ) : null}

      {isOpen && results.length > 0 ? (
        <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-slate-600 bg-slate-800 shadow-lg">
          {results.map((team) => (
            <li key={team.id}>
              <button
                type="button"
                onClick={() => handleSelect(team)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-slate-100 hover:bg-slate-700"
              >
                <Image src={team.logo} alt={team.name} width={24} height={24} unoptimized />
                <span className="font-medium">{team.name}</span>
                <span className="ml-auto text-xs text-slate-400">{team.country}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
