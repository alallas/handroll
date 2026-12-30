
// decode：把token转化为文本
// vocab是有顺序的

// 遍历turn即20次，倒着遍历
// 遍历第一次全局token，如果是0-255，不管，如果是276，转化成原本的(a,b)token，里面可能包含256
// 继续遍历275的
// 直到256，然后把整个文本用decode utf8的方式转成字符串

type Vocab = Map<number, string>

function replaceId(vocab: Vocab, ids: number[], targetId: number) {
    const copyedIds = []
    for (const id of ids) {
        if (id === targetId) {
            const toReplaceToken = vocab.get(targetId)
            if (toReplaceToken) {
                copyedIds.push(...(toReplaceToken.split(',').map((i:string) => parseInt(i, 10))))
                continue
            }
        }
        copyedIds.push(id)
    }
    return copyedIds
}



function inverseBpe(ids: number[], vocab: Vocab) {
    const startIndex = 256
    const vocabSize = startIndex + vocab.size
    let i = vocabSize

    while (i >= startIndex) {
        ids = replaceId(vocab, ids, i)
        i--
    }
    return ids
}




function startToDecode(ids: number[], vocab: Vocab) {
    const reverseIds = inverseBpe(ids, vocab)
    const decoder = new TextDecoder();
    const str = decoder.decode(Buffer.from(reverseIds));
    return str
}

export default startToDecode


