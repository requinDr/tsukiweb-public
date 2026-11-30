function inc_hisui_skip323(text) {
    let i = text.indexOf("\n*skip323")
    if (i < 0)
        throw Error(`Cannot find marker "*skip323"`)
    let j = text.indexOf('\ngoto', i)+1
    if (text.substring(i, j).includes('%hisui_regard'))
        return text
    return text.substring(0, j) + 'inc %hisui_regard\n' + text.substring(j)
}

/**
 * Make changes to the raw script of Tsukihime, before the conversion.
 * @param {string} text complete script text
 * @returns {string|null} the changed script, or null if no change was made
 */
function th_raw_fixes(text) {
    // translation replaced "goto *endofplay" in *skip510 with osiete f516
    let i = text.indexOf('\n*skip510')
    if (i < 0)
        throw Error(`Cannot find marker "*skip510"`)
    i = text.indexOf('\n', i+1)+1
    const j = text.indexOf('\n*', i)
    text = text.substring(0, i) + 'goto *endofplay' + text.substring(j)
    // forgot "inc %regard_his" in skip323
    text = inc_hisui_skip323(text)
    return text
}

/**
 * Make changes on blocks (both for Tsukihime and Plus-Disc) that are easier to
 * do here than on the raw text. The chages are performed after
 * all automatic fixes. Commands can be inserted as text, they will be
 * converted to tokens afterwards.
 * @type {Record<string, (tokens: Block)=>void>}
 */
const block_fixes = {
    //scene: (tokens)=> { //token changes.}
}

/**
 * List the start and end pages at which eroskips must be placed in each scenes.
 * `eroskip {end-start}` is inserted right after the {start}th page break.
 * If the end page is ommited (only allowed for the last entry of the scene),
 * the end will be placed after the last page at the end of the scene.
 * @type {Record<string,
 *  [number] | [number, number] | [...[number, number][], [number]|[number, number]]>
 * }
 */
const eroskip_pages = {
    s118: [11], // from page 11 to the end
    s119: [22],
    s120: [37],
    s121: [[18, 63]], // from page 18 to page 63,
    s122: [37],
    s180: [[31, 56]],
    s182: [[4, 24]],
    s193: [[60, 187]],
    s289: [[53, 55]],
    s293: [[21, 23]], // same lines as s289
    s294: [[12, 45]],
    s302: [[117, 125]],
    s374: [[64, 159], [171, 213]],
    s402: [[16, 25],  [346, 386]],
    s404: [[6, 36]],
    s409: [[118, 244]],
    s425: [[36, 175]],
    s504: [[18, 180]],
    s505: [[18, 180]]
}

export {
    th_raw_fixes,
    block_fixes,
    eroskip_pages,
}