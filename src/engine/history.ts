
import { Choice } from "../app/utils/types"
import { APP_VERSION, HISTORY_MAX_PAGES } from "../app/utils/constants"
import { SaveState } from "./savestates"
import { isScene } from "./utils"
import { ScriptPlayer } from "engine/ScriptPlayer"
import { settings } from "./settings"
import { jsonDiff } from "@tsukiweb/common/utils/utils"
import { HistoryBase } from "@tsukiweb/common/script/history"

//##############################################################################
//#region                             TYPES
//##############################################################################

export type PageType = 'text'|'choice'|'skip'|'phase'|''
type PageContext = ReturnType<ScriptPlayer['pageContext']>
type PageContent<T extends PageType = PageType> = { type: T } & (
  T extends 'text' | 'skip' | 'phase' ? { } :
  T extends 'choice' ? {choices: Choice[], selected: number} :
  never
)
export type PageEntry<T extends PageType = PageType> =
  PageContext & PageContent<T>

export type SceneEntry = NonNullable<ReturnType<ScriptPlayer['blockContext']>>

//#endregion ###################################################################
//#region                          CONSTRUCTOR
//##############################################################################

type Params = {
  limit?: number
  storageId?: string
  restore?: boolean
}

// Older saves have neither a language nor a script revision. Match the first
// click on the saved page in either Chinese edition, even after a language
// switch. Adjacent pages can begin with the same name or just a line tag.
const oldChineseS429: Record<number, RegExp> = {
  51: /^「…+真奇怪/, 52: /^「(不管|无论|無論)秋/, 53: /^「…+真是的/,
  54: /^「(那就|不[过過])/, 55: /^不知何/, 56: /^「\[line=9\]」/,
  58: /^「志[贵貴]少[爷爺]，/, 59: /^「\[line=3\]志[贵貴]/, 60: /^「\[line=6\]！」/,
  61: /^「啊\[line=4\]/, 62: /^「可[恶惡]/, 63: /^「…+知道了/,
  64: /^\[line=3\]客[厅廳]/, 65: /^「[哟喲]。/, 66: /^「哦(～|\[line=2\])/,
  67: /^「秋[叶葉]小姐/, 68: /^「([对對]了|那[么麼])/, 69: /^「\[line=14\]」/,
  70: /^\[line=3\]可[恶惡]/, 71: /^「\[line=3\]哎呀/, 72: /^「那[么麼]，?翡翠/,
  73: /^「我出[门門]/, 74: /^「…+那[家傢]伙/, 75: /^…+那(件事|次事件)/,
  76: /^秋[叶葉][从從]/, 77: /^那[东東]西/, 78: /^\[line=3\](至[于於]|另一方面)/,
  79: /^…+(不[过過]|即便)/, 80: /^[顺順][带帶]一提/, 81: /^「…+唉」/,
  82: /^「志[贵貴]少[爷爺]」/, 83: /^「志[贵貴]少[爷爺]，/, 84: /^「抱歉/,
  85: /^\[line=7\]列[车車]/, 86: /^(也[许許]|大概)/, 87: /^「\[line=8\]」/,
  88: /^「\[line=6\][该該]/, 89: /^「\[line=10\]」/, 90: /^(朦[胧朧]|泛白)/,
  91: /^一整?片花田/, 92: /^\[line=6\][欢歡]迎/
}

function alignS429(entry: PageEntry) {
  const {label, page, type, text, s429Pages} = entry
  if (label !== 's429' || page < 51 || page > 93 || s429Pages === 93)
    return
  // TextLayer prefixes each fragment with the active color. A normal route
  // through s416 keeps the white reset tag, even at the start of later scenes.
  // Only the old Chinese layout has the phase at 57 and the ending at 93.
  const legacy = page === 93 || (page === 57 && type === 'phase') ||
    (type === 'text' && oldChineseS429[page]?.test(
      text.trimStart().replace(/^\[color=#[\da-f]{6}\]\s*/i, '')))
  if (s429Pages === 94 || (s429Pages == null && legacy)) {
    entry.page--
    entry.s429Pages = 93
  }
}

export class History extends HistoryBase<ScriptPlayer, PageType,
  ReturnType<typeof ScriptPlayer.defaultPageContext>,
  ReturnType<typeof ScriptPlayer.defaultBlockContext>, PageContent> {

  constructor({limit = settings.historyLength,
              storageId = "history", restore = false}: Params = {}) {
    super({ limit, storageId, restore,
      defaultPage: ScriptPlayer.defaultPageContext(),
      defaultBlock: ScriptPlayer.defaultBlockContext()
    })
  }

//#endregion ###################################################################
//#region                            METHODS
//##############################################################################

  protected isScene = isScene

//________________________________page creation_________________________________
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  onChoicePrompt(choices: Choice[]) {
    this.setPage({ type: 'choice', choices, selected: -1 })
  }

  onChoiceSelected(selection: number) {
    const lastPage = this.lastPage
    if (lastPage.type != "choice") {
      throw Error("current page is not of type 'choice'")
    }
    (lastPage as PageEntry<'choice'>).selected = selection
    super.onChoice(selection)
  }

  onPhase() {
    this.setPage({type: 'phase'})
  }

  override onPageStart(context: PageContext): void {
    const {label} = context
    if (isScene(label) || (label.startsWith('skip') && context.page == 0))
      super.onPageStart(context)
  }

//_________________________________save & load__________________________________
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  /**
   * Creates a savestates that contains the scenes history and their flags,
   * and the context of the page at the specified index in the pages history.
   * @param index - index of the page to export, last page by default
   * @returns the created savestate.
   */
  createSaveState(index: number = this.pagesLength,
      pagesMaxLength = Math.max(settings.savedHistoryLength, 1)) {
    const includeGraphics = (index == this.pagesLength)
    if (includeGraphics)
      index--
    const result = super.export(index, pagesMaxLength)
    const graphics = includeGraphics && this.script ?
        jsonDiff({graphics: this.script.graphics}, result.pages.at(-1)!)
        : { }
    return {
      ...result,
      ...graphics,
      date: Date.now(),
      version: APP_VERSION
    } as SaveState
  }

  loadSaveState = super.import
  getPageContext(pageIndex = -1) {
    // Work on decoded history, including rollback entries and session restore.
    // The wait-only page (index 50) never created a text history entry.
    for (const entry of this.pages.all())
      alignS429(entry)
    return super.getMergedContext(pageIndex)
  }
  onPageLoad = super.rollbackToPage
  onSceneLoad = super.rollbackToScene
}

//#endregion ###################################################################
//#region                          GLOBAL VARS
//##############################################################################

export const history = new History({
  limit: HISTORY_MAX_PAGES,
  storageId:'history',
  restore: true
})
window.h = history