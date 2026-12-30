// encode：把文本转化为token

// ================训练-基础版本================

type NewToken = Map<string, number>

const startIndex = 256

// 1. 遍历整个文本，统计出现的所有成对文本
// Q：为啥是以两个两个连起来这样找，而不是三个三个？
// A：因为后面会不断重复【换词】这个过程，两个两个合并是最小的单位，反正都要重复了，后面合并多了两个两个合并和四个四个合并没区别
function getPair(ids: number[]): NewToken | null {
    if (ids.length === 1) return null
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




// byte pair encoding
// 循环多次，固定轮次内循环执行【全局找pair->全局替换pair】
function bpe(ids: number[], turn: number) {
    let i = 0
    const vocab = new Map() as Map<number, string>

    while (i < turn) {
        const pairs = getPair(ids)
        if (!pairs) break
        const pair = findBestPair(pairs)
        if (!pair) break
        vocab.set(startIndex + i, pair)
        ids = replace(ids, pair, startIndex + i)
        i++
    }
    return { vocab, ids }
}


function startToEncode(rawText: string, turn: number) {
    if (!rawText) throw new Error('空文本')
    // 首先转成utf8的编码格式
    // const buf = Buffer.from(rawText, "utf8");

    const encoder = new TextEncoder();
    const ids = [...encoder.encode(rawText)];

    // 执行bite encoding fair
    return bpe(ids, turn)
}



// ================训练-进阶1版本================
// 先用正则（英文里面的's、空格+词、）把各个部分的词分割出来，得到一个chunkList，
// 分别对每个chunk执行【固定轮次的找pair+换词】的过程，
// 最后把所有mergedChunk进行concat起来




// ================推理================

function transferWhenInference(ids: number[], vocab: Map<number, string>) {
    // 这里依赖vocab是有序的，按照从小到大的顺序
    for (const [id, pair] of vocab) {
        ids = replace(ids, pair, id)
    }
    return ids
}

function encodeWithVocab(rawText: string, vocab: Map<number, string>) {
    if (!rawText) throw new Error('空文本')

    const encoder = new TextEncoder();
    const ids = [...encoder.encode(rawText)];
    return transferWhenInference(ids, vocab)
}



export default startToEncode
export {
    encodeWithVocab
}


