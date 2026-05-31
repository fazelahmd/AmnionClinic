'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { TRANSLATIONS } from '@/lib/translations'

type Language = 'id' | 'en'

interface LanguageContextValue {
  language: Language
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)
const ORIGINAL_TEXT = new WeakMap<Text, string>()
const ORIGINAL_ATTRS = new WeakMap<Element, Map<string, string>>()
const ATTRS = ['placeholder', 'aria-label', 'title'] as const
const SKIP_SELECTOR = 'script, style, textarea, pre, code, noscript, [data-no-translate]'

function translateValue(value: string, language: Language) {
  const leading = value.match(/^\s*/)?.[0] ?? ''
  const trailing = value.match(/\s*$/)?.[0] ?? ''
  const core = value.trim().replace(/\s+/g, ' ')

  if (!core) return value
  if (language === 'id') return value

  const translated = TRANSLATIONS[core]
  return translated ? `${leading}${translated}${trailing}` : value
}

function shouldSkipNode(node: Node) {
  const parent = node.parentElement
  return !parent || Boolean(parent.closest(SKIP_SELECTOR))
}

function setOriginalAttr(element: Element, attr: string, value: string) {
  const current = ORIGINAL_ATTRS.get(element) ?? new Map<string, string>()
  if (!current.has(attr)) current.set(attr, value)
  ORIGINAL_ATTRS.set(element, current)
}

function applyLanguage(language: Language) {
  if (typeof document === 'undefined' || !document.body) return

  document.documentElement.lang = language === 'en' ? 'en' : 'id'
  document.documentElement.dataset.lang = language

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (shouldSkipNode(node)) return NodeFilter.FILTER_REJECT
      return node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    },
  })

  let node = walker.nextNode() as Text | null
  while (node) {
    if (!ORIGINAL_TEXT.has(node)) ORIGINAL_TEXT.set(node, node.nodeValue ?? '')
    const original = ORIGINAL_TEXT.get(node) ?? ''
    const next = language === 'id' ? original : translateValue(original, language)
    if (node.nodeValue !== next) node.nodeValue = next
    node = walker.nextNode() as Text | null
  }

  document.querySelectorAll<HTMLElement>('*').forEach((element) => {
    if (element.closest(SKIP_SELECTOR)) return

    ATTRS.forEach((attr) => {
      const current = element.getAttribute(attr)
      if (!current) return

      setOriginalAttr(element, attr, current)
      const original = ORIGINAL_ATTRS.get(element)?.get(attr) ?? current
      const next = language === 'id' ? original : translateValue(original, language)
      if (current !== next) element.setAttribute(attr, next)
    })
  })
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('id')

  useEffect(() => {
    const saved = window.localStorage.getItem('amnion-language')
    if (saved === 'en' || saved === 'id') setLanguageState(saved)
  }, [])

  useEffect(() => {
    window.localStorage.setItem('amnion-language', language)
    applyLanguage(language)

    let raf = 0
    const observer = new MutationObserver(() => {
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(() => applyLanguage(language))
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    return () => {
      window.cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [language])

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => (current === 'id' ? 'en' : 'id'))
  }, [])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
    }),
    [language, setLanguage, toggleLanguage],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider')
  return value
}
