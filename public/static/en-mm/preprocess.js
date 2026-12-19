/**
 * Make changes to the raw fullscript, before the conversion.
 * @param {string} text complete script text
 * @param helpers `replaceOnce(text, search, replacement)`: same as
 * `text.replace`, but throws when the searched text is missing
 * @returns {string|null} the changed script, or null if no change was made
 */
export function fullscript_fixes(text, { replaceOnce }) {
    text = text.replaceAll('|', '…')
    text = replaceOnce(text, "\n\t`2. Trust Arcueid.`, *f272", "\n;\t`2. Trust Arcueid.`, *f272")
    text = replaceOnce(text, "cut through through me", "cut through me")
    text = replaceOnce(text, "Far Side of the Moon route.@", "Far Side of the Moon routes.@")
    text = replaceOnce(text, '"Tohno Family" route,', '"Tohno Family" routes,')
    return replaceOnce(text, "to choose that route, so", "to choose this path, so")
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
    },
    "s41": (block)=> {
        block.replaceText("who cannot not detach", "who cannot detach")
    },
    "s57": (block)=> {
        block.replaceText("those folding knifes", "those folding knives")
    },
    "s81": (block)=> {
        block.replaceText("wouldn't be adverse to", "wouldn't be averse to")
    },
    "s87": (block)=> {
        block.replaceText("wouldn't be adverse to", "wouldn't be averse to")
    },
    "s93": (block)=> {
        block.replaceText("You've gotta to be kidding", "You've gotta be kidding")
        block.replaceText("the man finally seem to notice", "the man finally seems to notice")
    },
    "s96": (block)=> {
        block.replaceText("have no choice but go all", "have no choice but to go all")
    },
    "s107a": (block)=> {
        block.replaceText("If knew it was like this", "If I knew it was like this")
    },
    "s119": (block)=> {
        block.replaceText("if this a dream", "if this is a dream")
    },
    "s120": (block)=> {
        block.replaceText("as hard I can", "as hard as I can")
    },
    "s122": (block)=> {
        block.replaceText("as hard I can", "as hard as I can")
    },
    "s142": (block)=> {
        block.replaceText("They are a on a different", "They are on a different")
        block.replaceText("nor do I intend do", "nor do I intend to")
    },
    "s187": (block)=> {
        block.replaceText("anywhere on it's body", "anywhere on its body")
        block.replaceText("What's more, it's movements", "What's more, its movements")
    },
    "s189": (block)=> {
        block.replaceText("asking about about Arcueid", "asking about Arcueid")
    },
    "s206": (block)=> {
        block.replaceText("those folding knifes", "those folding knives")
    },
    "s227": (block)=> {
        block.replaceText("takes out an boxed lunch", "takes out a boxed lunch")
    },
    "s283": (block)=> {
        block.replaceText("one that I choose beforehand", "one that I chose beforehand")
    },
    "s294": (block)=> {
        block.replaceText("That's no hiding the way", "There's no hiding the way")
    },
    "s310": (block)=> {
        block.replaceText("I saw a illusion", "I saw an illusion")
    },
    "s361": (block)=> {
        block.replaceText("prettier then usual", "prettier than usual")
    },
    "s402": (block)=> {
        block.replaceText("slightly less then usual", "slightly less than usual")
        block.replaceText("brings it to it's head", "brings it to its head")
    },
    "s422": (block)=> {
        block.replaceText("As I child, a small child", "As a child, a small child")
        block.replaceText("figured out a excuse", "figured out an excuse")
    },
    "s425": (block)=> {
        block.replaceText("so I if I wore", "so if I wore")
    },
    "s501": (block)=> {
        block.replaceText("Yeah, it really not a big deal", "Yeah, it's really not a big deal")
    },
    "eclipse": (block)=> {
        block.replaceText("could have lead a normal life", "could have led a normal life")
    },
    "pd_alliance": (block)=> {
        block.replaceText("It's is the end of the year", "It's the end of the year")
        block.replaceText("looks suprised", "looks surprised")
        block.replaceText("he's a a bit shorter", "he's a bit shorter")
    },
    "pd_experiment": (block)=> {
        block.replaceText("Akiha severly scolded", "Akiha severely scolded")
        block.replaceText("acting strangly", "acting strangely")
    },
    "pd_geccha": (block)=> {
        block.replaceText("can go just go outside", "can just go outside")
    },
    "pd_geccha2": (block)=> {
        block.replaceText("during everydays scene", "during everyday scenes")
        block.replaceText("a nuclear missle", "a nuclear missile")
    },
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
    s121: [[18, 63]], // from page 18 to page 63,
    s122: [36],
    s180: [[31, 56]],
    s182: [[4, 24]],
    s193: [[60, 187]],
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