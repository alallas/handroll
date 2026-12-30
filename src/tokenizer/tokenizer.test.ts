import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import startToEncode, { encodeWithVocab } from './encoder.js'
import startToDecode from './decoder.js'

// 核心性质：对任意文本和任意 vocab，decode(encode(x)) 必须恒等于 x。
// 所有 round-trip 测试都是在守卫这一条不变量。

function utf8Length(text: string): number {
    return new TextEncoder().encode(text).length
}

// 训练 + 解码的完整往返
function trainRoundTrip(text: string): { vocab: Map<number, string>, ok: boolean } {
    const { vocab, ids } = startToEncode(text)
    return { vocab, ok: startToDecode(ids, vocab) === text }
}

// 用已有 vocab 推理 + 解码的往返
function inferenceRoundTrip(text: string, vocab: Map<number, string>): boolean {
    const ids = encodeWithVocab(text, vocab)
    return startToDecode(ids, vocab) === text
}

describe('边界：训练+解码 round-trip', () => {
    test('单字符', () => {
        assert.equal(trainRoundTrip('a').ok, true)
    })

    test('两个相同字符', () => {
        assert.equal(trainRoundTrip('aa').ok, true)
    })

    test('两个不同字符', () => {
        assert.equal(trainRoundTrip('ab').ok, true)
    })

    test('空字符串 —— 当前设计是抛异常', () => {
        // 设计决策被钉死成文档：如果将来改成返回空数组，这个测试会提醒你更新设计
        assert.throws(() => startToEncode(''), /空文本/)
    })

    test('换行、制表符、回车', () => {
        assert.equal(trainRoundTrip('line1\nline2\tend\r\n').ok, true)
    })

    test('空字节等控制字符', () => {
        assert.equal(trainRoundTrip('\u0000\u0001abc').ok, true)
    })

    test('全部可打印 ASCII', () => {
        let text = ''
        for (let i = 32; i < 127; i++) text += String.fromCharCode(i)
        assert.equal(trainRoundTrip(text).ok, true)
    })

    test('中文（多字节 UTF-8）', () => {
        assert.equal(trainRoundTrip('你好，世界。泰勒·斯威夫特').ok, true)
    })

    test('emoji（4 字节 UTF-8）', () => {
        assert.equal(trainRoundTrip('😀🎉👍').ok, true)
    })

    test('ASCII + 中文 + emoji 混合', () => {
        assert.equal(trainRoundTrip('Hello 你好 😀 Swift 1989!').ok, true)
    })

    test('高重复文本：压缩确实发生', () => {
        const text = 'ab'.repeat(100) // 200 字节
        const { vocab, ok } = (() => {
            const { vocab, ids } = startToEncode(text)
            return { vocab, ok: startToDecode(ids, vocab) === text }
        })()
        assert.equal(ok, true)
        const ids = encodeWithVocab(text, vocab)
        assert.ok(ids.length < utf8Length(text), `期望压缩: ${ids.length} >= ${utf8Length(text)}`)
    })
})

describe('边界：训练行为本身', () => {
    test('单字符文本训练后 vocab 为空，但不崩', () => {
        const { vocab } = startToEncode('x')
        assert.equal(vocab.size, 0)
    })

    test('训练产出的新 id 都在 256~276 范围内', () => {
        const text = 'the quick brown fox jumps over the lazy dog. '.repeat(10)
        const { vocab } = startToEncode(text)
        for (const id of vocab.keys()) {
            assert.ok(id >= 256 && id <= 276, `id 越界: ${id}`)
        }
    })
})

describe('边界：推理（encodeWithVocab）', () => {
    // 用一段英文训练，模拟"跨次运行加载 vocab"的场景
    const trainText = 'Taylor Swift is a singer-songwriter. She writes songs and sings songs. '
    const { vocab } = startToEncode(trainText.repeat(5))

    test('vocab 确实学到了东西', () => {
        assert.ok(vocab.size > 0)
    })

    test('训练语料本身：推理结果和训练结果一致', () => {
        const viaTrain = startToEncode(trainText)
        const viaInference = encodeWithVocab(trainText, vocab)
        assert.deepEqual(viaInference, viaTrain.ids)
    })

    test('新英文文本（含 vocab 没见过的组合）', () => {
        assert.equal(inferenceRoundTrip('hello world, this is brand new text!', vocab), true)
    })

    test('中文文本 —— 训练语料里一个中文字节都没有', () => {
        assert.equal(inferenceRoundTrip('完全没见过中文的训练集', vocab), true)
    })

    test('emoji', () => {
        assert.equal(inferenceRoundTrip('🔥🔥🔥', vocab), true)
    })

    test('空 vocab：等价于纯字节透传', () => {
        const empty = new Map<number, string>()
        const text = 'whatever 123 你好'
        const ids = encodeWithVocab(text, empty)
        assert.deepEqual(ids, [...new TextEncoder().encode(text)])
        assert.equal(startToDecode(ids, empty), text)
    })

    test('空字符串 —— 当前设计是抛异常', () => {
        assert.throws(() => encodeWithVocab('', vocab), /空文本/)
    })
})

describe('边界：序列化', () => {
    test('vocab 过 JSON 往返后 key 仍是 number', () => {
        const { vocab, ids } = startToEncode('mergemerge merge merge merge')
        const restored = new Map<number, string>(JSON.parse(JSON.stringify([...vocab.entries()])))

        // 如果 key 被悄悄转成字符串（Object.fromEntries 的坑），get(256) 会返回 undefined
        assert.equal(typeof [...restored.keys()][0], 'number')
        assert.equal(startToDecode(ids, restored), 'mergemerge merge merge merge')
    })
})
