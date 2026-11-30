/**
 * Make changes to the raw fullscript, before the conversion.
 * @param {string} text complete script text
 * @param helpers `replaceOnce(text, search, replacement)`: same as
 * `text.replace`, but throws when the searched text is missing
 * @returns {string|null} the changed script, or null if no change was made
 */
export function fullscript_fixes(text, { replaceOnce }) {
    text = text.replaceAll(/ò(?=[a-fA-F\d]{6})/g, '#')
    // missing playstop in s404
    text = replaceOnce(text, '` Ha HAHAHA HAHAHAHAHAHA\\', '$&\nplaystop\n')
    // fix missing '`' line 23231
    return replaceOnce(text, '\n  A quanto pare è stato', '\n` A quanto pare è stato')
}

/**
 * Make changes on blocks (of both games) that are easier to do here than
 * on the raw text. The changes are performed after all automatic fixes.
 * Commands can be inserted as text, they will be converted to tokens afterwards.
 * @type {Record<string, (block: Block)=>void>}
 */
export const block_fixes = {
    //scene: (block)=> { /* block changes */ }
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
    //s180: [[32, 57]], // already cut in the translation
    //s182: [[4, 24]], // already cut in the translation
    s193: [[60, 188]],
    s289: [[53, 55]],
    s293: [[21, 23]], // same lines as s289
    s294: [[12, 22]],
    s302: [[116, 124]],
    s374: [[63, 156], [168, 210]],
    s402: [[16, 25],  [346, 383]],
    s404: [[6, 15]],
    s409: [[118, 246]],
    s425: [[36, 176]],
    s504: [[18, 179]],
    s505: [[18, 179]]
}