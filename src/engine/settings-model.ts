import { JSONObject, PartialJSON } from "@tsukiweb/common/types"
import { Settings as SettingsBase } from "@tsukiweb/common/utils/settings"
import type { LanguagesType, TranslationId } from "@tsukiweb/common/translation/lang"
import type { TrackSourceId } from "translation/lang"
import { cleanLanguageCycle } from "translation/quickLanguage"

export const restoreSymbol = Symbol("restore")

export class Settings extends SettingsBase {

  language: string = "default"
  languageCycle: TranslationId[] | undefined = undefined

  trackSource: TrackSourceId = 'tsukibako'
  titleMusic: string = '"*8"'

  eventImages: Array<string> = new Array()

  #initializing = false
  #restoredLanguageCycle: TranslationId[] | undefined = undefined
  #getSupportedLanguages?: () => LanguagesType | undefined

  protected override init() {
    // Keep `languageCycle` undefined while SettingsBase.init() registers observers so
    // it registers a property observer (`observe`) rather than an array proxy (`observeChildren`),
    // avoiding DataCloneError in jsonDiff and allowing full array reassignment to persist.
    this.#initializing = true
    try {
      super.init()
    } finally {
      this.#initializing = false
      if (this.#restoredLanguageCycle !== undefined) {
        this.languageCycle = this.#restoredLanguageCycle
        this.#restoredLanguageCycle = undefined
      }
    }
  }

  setSupportedLanguagesProvider(provider: () => LanguagesType | undefined) {
    this.#getSupportedLanguages = provider
  }

  override getDiff() {
    const diff = super.getDiff()
    diff.language = this.language // force language to be stored
    if (this.languageCycle === undefined) {
      delete diff.languageCycle
    } else {
      diff.languageCycle = cleanLanguageCycle(
        this.languageCycle,
        this.#getSupportedLanguages?.(),
      ) ?? []
    }
    return diff
  }

  /**
   * Allow {@link importGameData} to use the `restore` method
   */
  [restoreSymbol](obj: JSONObject) {
    this.restore(obj)
  }

  protected override restore(diff: JSONObject | PartialJSON): void {
    const cleanDiff: PartialJSON = { ...diff }

    // change replaced scenes in completed scenes list
    const completedScenes = ((cleanDiff as Partial<Settings>).completedScenes ?? [])
    const redirectedScenes = {
      's23' : null , 's24' : null  , 's47' : 's46' ,
      's58' : 's57', 's59' : 's57' , 's60' : 's62' ,
      's61' : 's63', 's203': 's48' , 's342': 's341',
      's503': 's52', 's538': 's537', 's542': 's539',
    }
    for (const [label, replace] of Object.entries(redirectedScenes)) {
      const i = completedScenes.indexOf(label)
      if (i >= 0) {
        completedScenes.splice(i, 1)
        if (replace)
          completedScenes.push(replace)
      }
    }

    // update merged images in eventImages (2026-02-26)
    const mergedImages: Record<string, string> = {
      "event/cel_e06a": "event/cel_e06",
      "event/cel_e06b": "event/cel_e06",
      "event/koha_h06a": "event/koha_h06",
      "event/koha_h06b": "event/koha_h06",
    }
    const eventImages = (cleanDiff as Partial<Settings>).eventImages
    if (eventImages) {
      for (let i = 0; i < eventImages.length; i++) {
        if (mergedImages[eventImages[i]]) {
          eventImages[i] = mergedImages[eventImages[i]]
        }
      }
      // remove duplicates that may have been created by the merge
      (cleanDiff as Partial<Settings>).eventImages = [...new Set(eventImages)]
    }

    if ('blurThumbnails' in cleanDiff) {
      this.eroBlur = !!cleanDiff.blurThumbnails
    }
    if ('warnHScenes' in cleanDiff) {
      this.eroSkip = cleanDiff.warnHScenes ? 'ask' : 'no';
    }

    const hasLanguageCycle = Object.hasOwn(cleanDiff, 'languageCycle')
    const restoredLanguageCycle = hasLanguageCycle
      ? cleanLanguageCycle(cleanDiff.languageCycle, this.#getSupportedLanguages?.())
      : undefined
    delete cleanDiff.languageCycle

    super.restore(cleanDiff)

    if (this.#initializing) {
      this.#restoredLanguageCycle = restoredLanguageCycle
    } else {
      this.languageCycle = restoredLanguageCycle
    }
  }

  constructor(storageName = "settings", saveOnBlur = false, saveDelay = 0) {
    super(storageName, saveOnBlur, saveDelay)
    if (this.constructor == Settings)
      this.init()
  }
}
