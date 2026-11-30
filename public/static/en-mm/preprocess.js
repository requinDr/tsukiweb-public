/**
 * Make changes to the raw fullscript, before the conversion.
 * @param {string} text complete script text
 * @param helpers `replaceOnce(text, search, replacement)`: same as
 * `text.replace`, but throws when the searched text is missing
 * @returns {string|null} the changed script, or null if no change was made
 */
export function fullscript_fixes(text, helpers) {
    return null
}

/**
 * Make changes on blocks (of both games) that are easier to do here than
 * on the raw text. The changes are performed after all automatic fixes.
 * Commands can be inserted as text, they will be converted to tokens afterwards.
 * @type {Record<string, (block: Block)=>void>}
 */
export const block_fixes = {
    "s409": (block)=> {
        // peals shouldn't be used here
        block.replaceText(
            "Her perfect breasts shake and sweat peals down her body",
            "Her small breasts shake, sending sweat flying"
        )
    },
    "s318": (block)=> {
        // galley is used for boat, plane... here probably used to not repeat kitchen
        block.replaceText(
            "They probably had a much bigger galley when there were many people living in the mansion, but with just Akiha, Hisui, Kohaku-san and I, they had this smaller kitchen prepared.",
            "They probably had a much bigger kitchen when there were many people living in the mansion, but with just Akiha, Hisui, Kohaku-san and I, they had this smaller one prepared."
        )
    },
    "s319": (block)=> {
        // galley is used for boat, plane... here probably used to not repeat kitchen
        block.replaceText(
            "They probably had a much bigger galley when there were many people living in the mansion, but with just Akiha, Hisui, Kohaku-san and I, they had this smaller kitchen prepared.",
            "They probably had a much bigger kitchen when there were many people living in the mansion, but with just Akiha, Hisui, Kohaku-san and I, they had this smaller one prepared."
        )
    }
}

/**
 * List the start and end pages at which eroskips must be placed in each scenes.
 * `eroskip {end-start}` is inserted right after the {start}th page break.
 * If the end page is omitted (only allowed for the last entry of the scene),
 * the end will be placed after the last page at the end of the scene.
 * @type {Record<string,
 *  [number] | [number, number] | [...[number, number][], [number]|[number, number]]>
 * }
 */
export const eroskip_pages = {
    s118: [11], // from page 11 to the end
    s119: [22],
    s120: [36],
    s121: [[18, 64]], // from page 18 to page 64,
    s122: [36],
    s180: [[32, 57]],
    s182: [[4, 24]],
    s193: [[60, 190]],
    s289: [[53, 55]],
    s293: [[21, 23]], // same lines as s289
    s294: [[12, 45]],
    s302: [[116, 124]],
    s374: [[63, 157], [169, 211]],
    s402: [[16, 25],  [346, 386]],
    s404: [[6, 36]],
    s409: [[118, 244]],
    s425: [[36, 175]],
    s504: [[18, 180]],
    s505: [[18, 180]]
}