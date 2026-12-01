import defaultStrings from "../assets/lang/default.json"
import { settings } from "../engine/settings"
import { createContext, createElement, type PropsWithChildren, useContext, useSyncExternalStore } from "react"
import { type LangDesc, type LanguagesType, type TextImage, type TranslationId, pickDefaultTranslation } from "@tsukiweb/common/translation/lang"
import { JSONObject, PartialRecord } from "@tsukiweb/common/types"
import { APP_VERSION, SCENE_ATTRS } from "app/utils/constants";
import { LabelName, RouteDayName, RouteName } from "app/utils/types";
import { ASSETS_PATH } from "@tsukiweb/common/constants";
import type { TranslationStrings } from "@tsukiweb/common/translation/langStore"
import { observe, unobserve } from "@tsukiweb/common/utils/Observer"
import { ValueStorage } from "@tsukiweb/common/utils/storage"
import { deepAssign, fetchJson, insertDirectory } from "@tsukiweb/common/utils/utils"
import { LanguageCycleResolver } from "./quickLanguage"

//________________________________private types_________________________________
//------------------------------------------------------------------------------

type StringsTypeBase = {
  images: {
    "words": Record<string, string>
    "dir": Record<string, string>
  }
  choices: PartialRecord<LabelName, string[]>
  scenario: {
    days: string[]
    routes: Record<RouteName, Record<RouteDayName, string>>
    scenes: typeof SCENE_ATTRS['scene-names']
  }
  credits: (TextImage & {delay?: number})[]
}
type StringsType = StringsTypeBase & Omit<typeof defaultStrings, keyof StringsTypeBase>

//##############################################################################
//#                                   PUBLIC                                   #
//##############################################################################

export type TrackSourceId = keyof typeof defaultStrings.audio['tracks']

type LoadedStrings = TranslationStrings<StringsType>
const languagesStorage = new ValueStorage<LanguagesType>("th_languages", false, JSON.stringify, JSON.parse)
const stringsStorage = new ValueStorage<LoadedStrings>("th_strings", true, JSON.stringify, JSON.parse)
export const languages: LanguagesType = languagesStorage.get() ?? {}
export const strings = {...deepAssign({}, defaultStrings), id: ""} as unknown as LoadedStrings
const cachedStrings = stringsStorage.get()
if (cachedStrings)
  deepAssign(strings, {...cachedStrings, id: ""})

const optionalPaths = new Set(["images.words", "images.dir", "audio"])
const state: {version: number | null} = {version: null}
const StringsContext = createContext<number | null | undefined>(undefined)
let revision = 0
let configuredLoad: AbortController | undefined

function hasRequiredStrings(source: JSONObject, reference: JSONObject, parent = ""): boolean {
  return Object.entries(reference).every(([key, value]) => {
    const path = parent ? `${parent}.${key}` : key
    if (optionalPaths.has(path)) return true
    if (!Object.hasOwn(source, key)) return false
    if (value === null || typeof value !== "object" || Array.isArray(value)) return true
    const child = source[key]
    return child !== null && typeof child === "object" && !Array.isArray(child)
      && hasRequiredStrings(child, value, path)
  })
}

// A quick switch must validate the target scene before publishing these strings.
export async function prepareLanguage(id: TranslationId, signal: AbortSignal): Promise<LoadedStrings> {
  let merged: JSONObject = {}
  let lastUpdate: LoadedStrings["lastUpdate"]
  const visited = new Set<TranslationId>()
  for (let current: TranslationId | undefined = id; current && Object.hasOwn(languages, current) && !visited.has(current);) {
    const desc: LangDesc = languages[current]
    const base = desc.dir.startsWith("./") ? ASSETS_PATH + desc.dir.slice(2) : desc.dir
    const [lang, game] = await Promise.all(["lang", "game"].map(async file =>
      insertDirectory(await fetchJson(`${base}/${file}.json?v=${APP_VERSION}-${desc["last-update"]}`, {signal}), desc.dir)
    ))
    merged = deepAssign(deepAssign(lang, game), merged)
    if (!lastUpdate || desc["last-update"] > lastUpdate)
      lastUpdate = desc["last-update"]
    if (hasRequiredStrings(merged, defaultStrings))
      break
    visited.add(current)
    current = desc.fallback
  }
  return {...deepAssign(deepAssign({}, defaultStrings), merged), id, lastUpdate} as unknown as LoadedStrings
}

function subscribeStrings(listener: VoidFunction) {
  observe(state, "version", listener)
  return () => unobserve(state, "version", listener)
}

export function StringsProvider({children}: PropsWithChildren) {
  const version = useSyncExternalStore(subscribeStrings, () => state.version)
  return createElement(StringsContext.Provider, {value: version}, children)
}

export function useStrings() {
  if (useContext(StringsContext) === undefined)
    throw Error("useStrings must be used within StringsProvider")
  return strings
}

export function getLocale() {
  return languages[strings.id || settings.language]?.locale ?? "en-US"
}

export function isLanguageLoaded() {
  return state.version !== null
}

export function waitLanguageLoad(): Promise<void> {
  if (isLanguageLoaded()) return Promise.resolve()
  return new Promise(resolve => observe(state, "version", () => resolve(), {
    once: true,
    filter: version => version !== null,
  }))
}

settings.setSupportedLanguagesProvider(() => languages)

const languageCycleResolver = new LanguageCycleResolver()

observe(settings, "languageCycle", (cycle) => {
  if (cycle === undefined)
    languageCycleResolver.resetDefaultAnchor()
})

export function resolveActiveLanguageCycle(): TranslationId[] {
  const loadedId = strings.id || settings.language
  return languageCycleResolver.resolve(
    settings.languageCycle,
    languages,
    loadedId,
    navigator.languages,
  )
}

export function resetLanguageCycleDefault() {
  languageCycleResolver.resetDefaultAnchor()
  settings.languageCycle = undefined
}

export function commitPreparedLanguage(loaded: LoadedStrings) {
  stringsStorage.set(loaded)
  deepAssign(strings, loaded, {clean: true})
  settings.language = loaded.id
  state.version = ++revision
}

async function selectConfiguredLanguage(requested: TranslationId) {
  const id = Object.hasOwn(languages, requested) ? requested : pickDefaultTranslation(languages, [...navigator.languages, "en"])
  configuredLoad?.abort()
  configuredLoad = undefined
  if (!id || id === strings.id) {
    if (id) settings.language = id
    if (!isLanguageLoaded()) state.version = ++revision
    return
  }
  languageCycleResolver.resetDefaultAnchor()
  const load = new AbortController()
  configuredLoad = load
  state.version = null
  try {
    const loaded = await prepareLanguage(id, load.signal)
    if (configuredLoad === load && settings.language === requested)
      commitPreparedLanguage(loaded)
  } catch (error) {
    if (configuredLoad !== load || settings.language !== requested)
      return
    console.error(`unable to load translation "${id}"`, error)
    if (strings.id) settings.language = strings.id
  } finally {
    if (configuredLoad === load) {
      configuredLoad = undefined
      if (!isLanguageLoaded()) state.version = ++revision
    }
  }
}

async function initLanguages() {
  try {
    const fetched = await fetchJson(`${ASSETS_PATH}languages.json?v=${APP_VERSION}`, {cache: "no-cache"}) as LanguagesType
    for (const id of Object.keys(languages)) delete languages[id]
    Object.assign(languages, fetched)
    languagesStorage.set(languages)
  } catch (error) {
    console.error("unable to fetch the list of translations", error)
  }
  observe(settings, "language", requested => { void selectConfiguredLanguage(requested) })
  await selectConfiguredLanguage(settings.language)
}

void initLanguages()
window.strings = strings
