// encode：把文本转化为token

type NewToken = Map<string, number>

// 1. 遍历整个文本，统计出现的所有成对文本
// Q：为啥是以两个两个连起来这样找，而不是三个三个？
// A：因为后面会不断重复【换词】这个过程，两个两个合并是最小的单位，反正都要重复了，后面合并多了两个两个合并和四个四个合并没区别
function getPair(ids: number[]) {
    const pairs = new Map() as NewToken
    for (let i = 0; i < ids.length - 1; i++) {
        const key = `${ids[i]},${ids[i + 1]}`
        pairs.set(key, (pairs.get(key) ?? 0) + 1)
    }
    return pairs
}

// 找到频率最高的pair
function findBestPair(pairs: NewToken): string | null {
    let maxCount = 0
    let bestPair = null
    for (const [pair, count] of pairs) {
        if (count > maxCount) {
            maxCount = count
            bestPair = pair
        }
    }
    return bestPair
}

// const pair = getPair(ids)
// console.log(pair)
// console.log(sortPair(pair))




// 2. 遍历整个文本，把所有找到的【匹配的成对词】换成【目标新词】
function replace(ids: number[], toBeReplacedPair: string | null, targetId: number): number[] {
    let i = 0
    const copyedIds = []
    while (i < ids.length) {
        const id = ids[i]
        if (id === undefined) throw new Error('报错')
        if (i === ids.length - 1) {
            copyedIds.push(id)
            break
        }
        const key = `${id},${ids[i + 1]}`
        if (key === toBeReplacedPair) {
            copyedIds.push(targetId)
            i += 2
        } else {
            copyedIds.push(id)
            i++
        }
    }
    return copyedIds
}




// 循环多次，固定轮次内循环执行【全局找pair->全局替换pair】
function bef(ids: number[]) {
    const turn = 20
    const startIndex = 256
    let i = 0
    const vocab = new Map() as Map<number, string>

    while (i <= turn) {
        const pairs = getPair(ids)
        const key = findBestPair(pairs)
        if (!key) break
        vocab.set(startIndex + i, key)
        ids = replace(ids, key, startIndex + i)
        i++
    }
    return { vocab, ids }
}


function startToEncode(rawText: string) {
    // 首先转成utf8的编码格式
    // const buf = Buffer.from(rawText, "utf8");

    const encoder = new TextEncoder();
    const ids = [...encoder.encode(rawText)];

    // 执行bite encoding fair
    return bef(ids)
}


const rawText = `Taylor Alison Swift (born December 13, 1989) is an American singer-songwriter and video director. An influential figure in popular culture, she is known for her autobiographical songwriting and artistic reinventions. She is the highest-grossing live music artist, the wealthiest female musician, and one of the best-selling music artists of all time.Swift signed with Big Machine Records in 2005 and debuted as a country singer with the albums Taylor Swift (2006) and Fearless (2008). The singles "Teardrops on My Guitar", "Love Story", and "You Belong with Me" found crossover success on country and pop radio formats. Her songs began incorporating stronger rock elements with Speak Now (2010) and electronic styles with Red (2012). She subsequently recalibrated her artistic identity from country to pop with the synth-pop album 1989 (2014), while ensuing media scrutiny inspired the trap-imbued Reputation (2017). Through the 2010s, Swift accumulated the US Billboard Hot 100 number-one singles "We Are Never Ever Getting Back Together", "Shake It Off", "Blank Space", "Bad Blood", and "Look What You Made Me Do".Shifting to Republic Records in 2018, Swift released the eclectic pop album Lover (2019) and re-recorded four of her first six albums due to a dispute with Big Machine. She explored indie folk on the 2020 albums Folklore and Evermore, followed by mellower pop subgenres on Midnights (2022) and The Tortured Poets Department (2024), as well as soft rock on The Life of a Showgirl (2025). The singles "Cardigan", "Willow", "All Too Well (Taylor's Version)", "Anti-Hero", "Cruel Summer", "Is It Over Now?", "Fortnight", "The Fate of Ophelia", "Opalite", "I Knew It, I Knew You", and "Patient Zero" topped the Hot 100. Her Eras Tour (2023–2024) and its associated film, Taylor Swift: The Eras Tour (2023), are the highest-grossing concert tour and concert film of all time.Swift is the only artist to have been named the IFPI Global Recording Artist of the Year six times. A record eight of her albums have each sold over a million copies first-week in the US. Publications such as Rolling Stone and Billboard have ranked Swift among the greatest artists of all time. She is the first individual from the arts to be named Time Person of the Year (2023) and the youngest female inductee of the Songwriters Hall of Fame (2026). Her accolades include 14 Grammy Awards—including a record four Album of the Year wins—and a Primetime Emmy Award. Swift is the most-awarded artist of the American Music Awards, the Billboard Music Awards, and the MTV Video Music Awards. A subject of extensive media coverage, she has a global fanbase known as Swifties.`

const { vocab, ids } = startToEncode(rawText)
console.log(vocab, ids)



// decode：把token转化为文本
// vocab是有顺序的

// 遍历turn即20次，倒着遍历
// 遍历第一次全局token，如果是0-255，不管，如果是276，转化成原本的(a,b)token，里面可能包含256
// 继续遍历275的
// 直到256，然后把整个文本用decode utf8的方式转成字符串


function replaceId(ids: number[], targetId: number) {
    const copyedIds = []
    for (const id of ids) {
        if (id === targetId) {
            const toReplaceToken = vocab.get(targetId)
            if (toReplaceToken) {
                copyedIds.push(...(toReplaceToken.split(',').map(i => parseInt(i, 10))))
                continue
            }
        }
        copyedIds.push(id)
    }
    return copyedIds
}



function inverseBef(ids: number[]) {
    const startIndex = 256
    const vocabSize = startIndex + vocab.size
    let i = vocabSize

    while (i >= startIndex) {
        ids = replaceId(ids, i)
        i--
    }
    return ids
}




function startToDecode(ids: number[]) {
    const reverseIds = inverseBef(ids)
    const decoder = new TextDecoder();
    const str = decoder.decode(Buffer.from(reverseIds));
    return str
}


console.log(startToDecode(ids))
console.log(startToDecode(ids) === rawText)


