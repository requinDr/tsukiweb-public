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
    s121: [[17, 63]], // from page 17 to page 63,
    s122: [36],
    s180: [[32, 57]],
    s182: [[4, 24]],
    s193: [[60, 190]],
    s289: [[54, 57]],
    s293: [[21, 24]], // same lines as s289
    s294: [[12, 45]],
    s302: [[117, 125]],
    s374: [[63, 157], [169, 210]],
    s402: [[16, 25],  [345, 385]],
    s404: [[6, 36]],
    s409: [[118, 247]],
    s425: [[36, 175]],
    s504: [[18, 180]],
    s505: [[18, 180]]
}