import startToEncode, { encodeWithVocab } from './encoder.js'
import startToDecode from './decoder.js'
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const rawText = `泰勒·斯威夫特（Taylor Swift），1989年12月13日出生于美国宾夕法尼亚州，美国女歌手、词曲作者、音乐制作人、演员 [153]。演艺经历：2006年，发行首张同名专辑《Taylor Swift》正式出道 [1] [136]。2010至2012年，推出《Speak Now》《Red》两张融合多种风格的创作专辑 [138] [233]。2014年，转型流行乐发行《1989》 [4]。2017年，《reputation》发行，成为首位拥有四张首周百万销量专辑的歌手 [6] [145]。2019年，发行《Lover》，同年启动前六张专辑重录计划 [137] [140]。2020年，推出《folklore》《evermore》，前者三夺格莱美年度专辑奖 [141]。2023年，"Eras"世界巡回演唱会刷新全球票房纪录 [413]。2026年，入选创作者名人堂 [461]。早年经历：童年在宾夕法尼亚州圣诞树农场度过，自幼接触音乐，12岁学吉他开始歌曲创作；14岁迁居纳什维尔逐梦，签约大机器唱片出道，后转签环球音乐获作品自主控制权 [136] [139]。获奖记录：截至2026年8月，音乐类累计获14座格莱美奖，含4座年度专辑奖，为该奖项史上获奖最多女歌手 [148]；获40座全美音乐奖、49座公告牌音乐奖，均为史上获奖最多艺人 [149] [412]。11月16日，《The Fate Of Ophelia》提名第69届格莱美最佳年度制作，《The Life Of A Showgirl》提名第69届格莱美最佳年度专辑，《I Knew It, I Knew You》提名第69届格莱美最佳年度歌曲、最佳影视歌曲，Taylor Swift, Sabrina Carpenter凭借《The Life Of A Showgirl》提名第69届格莱美最佳流行二人组/组合 [497]。11月，入选"2026亚太最具影响力青年女性TOP100"榜单 [498]。人物影响：2026年9月10日，美国加利福尼亚大学里弗赛德分校宣布，将四种新发现的昆虫物种以泰勒·斯威夫特（Taylor Swift）的名字命名，归入一个名为Swiftiephylus的新属 [495]。`

// 序列化是 JSON.stringify([...vocab.entries()])
// 反序列化是 new Map(JSON.parse(json))

// __dirname在ts里面没有，只能这样模拟：
// import.meta.url是 file:///C:/... 这种带协议头、用正斜杠的 URL 字符串，把他通过fileURLToPath转化成path的形式
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const vocabJson = fs.readFileSync(path.join(__dirname, '../../data/vocab.json'))
const vocab = new Map(JSON.parse(vocabJson)) as Map<number, string>

const ids = encodeWithVocab(rawText, vocab)

const back = startToDecode(ids, vocab)
console.log(back === rawText)




