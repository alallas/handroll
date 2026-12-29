// encode：把文本转化为token
const rawText = `Taylor Alison Swift (born December 13, 1989) is an American singer-songwriter and video director. An influential figure in popular culture, she is known for her autobiographical songwriting and artistic reinventions. She is the highest-grossing live music artist, the wealthiest female musician, and one of the best-selling music artists of all time.Swift signed with Big Machine Records in 2005 and debuted as a country singer with the albums Taylor Swift (2006) and Fearless (2008). The singles "Teardrops on My Guitar", "Love Story", and "You Belong with Me" found crossover success on country and pop radio formats. Her songs began incorporating stronger rock elements with Speak Now (2010) and electronic styles with Red (2012). She subsequently recalibrated her artistic identity from country to pop with the synth-pop album 1989 (2014), while ensuing media scrutiny inspired the trap-imbued Reputation (2017). Through the 2010s, Swift accumulated the US Billboard Hot 100 number-one singles "We Are Never Ever Getting Back Together", "Shake It Off", "Blank Space", "Bad Blood", and "Look What You Made Me Do".Shifting to Republic Records in 2018, Swift released the eclectic pop album Lover (2019) and re-recorded four of her first six albums due to a dispute with Big Machine. She explored indie folk on the 2020 albums Folklore and Evermore, followed by mellower pop subgenres on Midnights (2022) and The Tortured Poets Department (2024), as well as soft rock on The Life of a Showgirl (2025). The singles "Cardigan", "Willow", "All Too Well (Taylor's Version)", "Anti-Hero", "Cruel Summer", "Is It Over Now?", "Fortnight", "The Fate of Ophelia", "Opalite", "I Knew It, I Knew You", and "Patient Zero" topped the Hot 100. Her Eras Tour (2023–2024) and its associated film, Taylor Swift: The Eras Tour (2023), are the highest-grossing concert tour and concert film of all time.Swift is the only artist to have been named the IFPI Global Recording Artist of the Year six times. A record eight of her albums have each sold over a million copies first-week in the US. Publications such as Rolling Stone and Billboard have ranked Swift among the greatest artists of all time. She is the first individual from the arts to be named Time Person of the Year (2023) and the youngest female inductee of the Songwriters Hall of Fame (2026). Her accolades include 14 Grammy Awards—including a record four Album of the Year wins—and a Primetime Emmy Award. Swift is the most-awarded artist of the American Music Awards, the Billboard Music Awards, and the MTV Video Music Awards. A subject of extensive media coverage, she has a global fanbase known as Swifties.`

// 首先转成utf8的编码格式
// const buf = Buffer.from(rawText, "utf8");

const encoder = new TextEncoder();
const ids = encoder.encode(rawText);
console.log(ids)



// 遍历整个文本，统计出现的所有成对文本
// Q：为啥是以两个两个连起来这样找，而不是三个三个？
// A：因为后面会不断重复【换词】这个过程，两个两个合并是最小的单位，反正都要重复了，后面合并多了两个两个合并和四个四个合并没区别
function getPair(ids: Uint8Array<ArrayBuffer>): Record<string, number> {
    const pairs = {} as Record<string, number>
    for (let i = 0; i < ids.length - 1; i++) {
        const key = `${ids[i]},${ids[i + 1]}`
        pairs[key] = (pairs[key] ?? 0) + 1
    }
    return pairs
}

function findBestPair(pairs: Record<string, number>): string {
    let maxCount = 0
    let bestPair = null
    for (const [pair, count] of Object.entries(pairs)) {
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




// 遍历整个文本，把所有找到的【匹配的成对词】换成【目标新词】
function replace(ids: Uint8Array<ArrayBuffer>, toBeReplacedPair: string, targetId: number): number[] {
    let i = 0
    const copyedIds = []
    while (i < ids.length - 1) {
        const key = `${ids[i]},${ids[i + 1]}`
        if (key === toBeReplacedPair) {
            copyedIds.push(targetId)
            i += 2
        } else {
            copyedIds.push(ids[i])
            i++
        }
    }
    return copyedIds
}



// 初始词表


// 循环多次，多次执行替换新词的操作

function bef(ids: Uint8Array<ArrayBuffer>) {
    const turn = 20
    const startIndex = 256
    let i = 0
    const vocab = {}

    while (i <= turn) {
        const pairs = getPair(ids)
        const key = findBestPair(pairs)
        vocab[key] = startIndex + i
        ids = replace(ids, key, startIndex + i)
        i++
    }
    return { vocab, ids }
}


console.log(bef(ids))



// decode：把token转化为文本




