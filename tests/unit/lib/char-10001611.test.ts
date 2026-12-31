import { readFileSync } from "node:fs"
import { join } from "node:path"

import { createElement, Fragment } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createTranslator } from "next-intl"
import { describe, expect, it } from "vitest"

import { cards } from "@/lib/cardDb"
import { characters } from "@/lib/charDb"
import { charSkillMap } from "@/lib/charSkillMap"
import { skills } from "@/lib/skillDb"
import { breakthroughs } from "@/lib/breakDb"
import { talents } from "@/lib/talentDb"
import { homeSkills } from "@/lib/homeSkillDb"
import { images } from "@/lib/imgDb"
import jpMessages from "@/messages/jp.json"

const primarySkillIds = [12305364, 12305365, 12305366]
const cardIds = [10600667, 10600666, 10600665]
const talentIds = [12824066, 12824067, 12824068, 12824069, 12824070]
const breakthroughIds = [12101578, 12101579, 12101580, 12101581, 12101582, 12101583]
const homeSkillIds = [83900335, 83900336, 83900337]

describe("Character 10001611 (Mary Ann)", () => {
  it("registers the character and primary skill mapping", () => {
    expect(characters["10001611"]).toMatchObject({
      id: 10001611,
      quality: "FiveStar",
      line: 1,
      identity: "char.10001611.identity",
      ability: "char.10001611.ability",
      skillList: [
        { num: 4, skillId: 12305364 },
        { num: 1, skillId: 12305365 },
        { num: 1, skillId: 12305366 },
      ],
    })
    expect(charSkillMap["10001611"].skills).toEqual(primarySkillIds)
    expect(charSkillMap["10001611"].relatedSkills).toEqual([])
  })

  it("registers the shared-code skill and card IDs", () => {
    for (const skillId of primarySkillIds) {
      expect(skills[skillId.toString()]).toBeDefined()
    }
    expect(skills["12305366"].leaderCardConditionDesc).toBe(
      "skill.12305366.leaderCardConditionDesc",
    )
    for (const cardId of cardIds) {
      expect(cards[cardId.toString()]).toBeDefined()
    }
  })

  it("registers the correct Mary Ann card properties", () => {
    expect(cards["10600667"]).toMatchObject({
      color: "Green",
      cost_SN: 10000,
      cardType: "Normal",
    })
    expect(cards["10600666"]).toMatchObject({
      color: "Yellow",
      cost_SN: 30000,
      cardType: "Normal",
    })
    expect(cards["10600665"]).toMatchObject({
      color: "Purple",
      cost_SN: 50000,
      cardType: "Normal",
    })
  })

  it("registers the Cherished Misfortune hand-count priority option", () => {
    const card = cards["10600666"]

    expect(card.ExCondList).toEqual([])
    expect(card.ExActList).toEqual([
      {
        condId: 96200031,
        des: 80608005,
        interValNum: 12,
        isNumCond: true,
        minNum: 0,
        numDuration: 1,
        typeEnum: "number",
      },
    ])
  })

  it("registers resonance, awakening, and home-skill lists", () => {
    const character = characters["10001611"]

    expect(character.talentList?.map(({ talentId }) => talentId)).toEqual(talentIds)
    expect(character.breakthroughList?.map(({ breakthroughId }) => breakthroughId)).toEqual(
      breakthroughIds,
    )
    expect(character.homeSkillList?.map(({ id }) => id)).toEqual(homeSkillIds)
    expect(breakthroughs[breakthroughIds[0].toString()].attributeList).toEqual([])
    expect(breakthroughs[breakthroughIds[3].toString()].attributeList).toEqual([
      { attributeType: "Atk", numType: "Number", num_SN: 150000000 },
      { attributeType: "Def", numType: "Number", num_SN: 150000000 },
      { attributeType: "Hp", numType: "Percent", num_SN: 150000 },
    ])
    expect(talentIds.every((talentId) => talents[talentId.toString()])).toBe(true)
  })

  it("registers Mary Ann images", () => {
    expect(images["char_10001611"]).toBe(
      "https://resonance.wikiru.jp/attach2/E383A1E382A2E383AAE382A3E383BBE382A2E383B3_E383A1E382A2E383AAE382A3E383BBE382A2E383B35F48616C662E706E67.png",
    )
    expect(images["skill_12305364"]).toBe(
      "https://resonance.wikiru.jp/attach2/E383A1E382A2E383AAE382A3E383BBE382A2E383B3_736B696C6C312E706E67.png",
    )
    expect(images["skill_12305365"]).toBe(
      "https://resonance.wikiru.jp/attach2/E383A1E382A2E383AAE382A3E383BBE382A2E383B3_736B696C6C322E706E67.png",
    )
    expect(images["skill_12305366"]).toBe(
      "https://resonance.wikiru.jp/attach2/E383A1E382A2E383AAE382A3E383BBE382A2E383B3_736B696C6C332E706E67.png",
    )
    for (const talentId of talentIds) {
      expect(images[`talent_${talentId}`]).toBeTruthy()
    }
    expect(images[`break_${breakthroughIds[2]}`]).toBe(
      "https://resonance.wikiru.jp/attach2/E383A1E382A2E383AAE382A3E383BBE382A2E383B3_6177616B656E696E67325F312E706E67.png",
    )
    expect(images[`break_${breakthroughIds[4]}`]).toBe(
      "https://resonance.wikiru.jp/attach2/E383A1E382A2E383AAE382A3E383BBE382A2E383B3_6177616B656E696E67345F312E706E67.png",
    )
  })

  it.each(["jp", "en", "ko", "cn", "tw"])("has Mary Ann data in %s", (locale) => {
    const messages = JSON.parse(
      readFileSync(join(process.cwd(), "messages", `${locale}.json`), "utf8"),
    ) as {
      char: Record<string, { name: string; identity: string; ability: string }>
    }

    expect(messages.char["10001611"]).toMatchObject({
      name: expect.any(String),
      identity: expect.any(String),
      ability: expect.any(String),
    })
  })

  it("registers Mary Ann home skills", () => {
    expect(homeSkills["83900335"]).toMatchObject({ param: 0.03, homeSkillType: "AddSpecQty" })
    expect(homeSkills["83900336"]).toMatchObject({ param: 20, homeSkillType: "RiseSpaceLimited" })
    expect(homeSkills["83900337"]).toMatchObject({ param: 0.05, homeSkillType: "AddSpecQty" })
  })

  it("renders the full Punch the Belly description with line breaks", () => {
    const t = createTranslator({ locale: "jp", messages: jpMessages })
    const description = t.rich("skill.12305364.description", { br: () => createElement("br") })

    expect(renderToStaticMarkup(createElement(Fragment, null, description))).toBe(
      "「うぐっ……！ひどいよぉ！ボクはお手伝いしてるだけなのにっ！」<br/>メアリィ・アンの腹を思いっきり殴り、HPの15～25%に相当するダメージを与える<br/>手札1枚につき、味方全体のHPを10%回復する<br/>このカードが捨てられた場合、発動したと判定される",
    )
  })

  it("matches the full Issue 159 Japanese skill text", () => {
    const messages = JSON.parse(
      readFileSync(join(process.cwd(), "messages", "jp.json"), "utf8"),
    ) as {
      skill: Record<string, { description: string; detailDescription: string; leaderCardConditionDesc?: string }>
      talent: Record<string, { desc: string }>
      break: Record<string, { desc: string }>
      home_skill: Record<string, { desc: string }>
    }

    expect(messages.skill["12305364"]).toMatchObject({
      description:
        "「うぐっ……！ひどいよぉ！ボクはお手伝いしてるだけなのにっ！」<br></br>メアリィ・アンの腹を思いっきり殴り、HPの15～25%に相当するダメージを与える<br></br>手札1枚につき、味方全体のHPを10%回復する<br></br>このカードが捨てられた場合、発動したと判定される",
      detailDescription:
        "メアリィ・アンの腹を思いっきり殴り、HPの15～25%に相当するダメージを与える。手札1枚につき、味方全体のHPを10%回復する。このカードが捨てられた場合、発動したと判定される",
    })
    expect(messages.skill["12305365"]).toMatchObject({
      description:
        "カードを2枚ドローし、敵1体をマークする。ドローしたカードのコストの合計値と同じ回数のダメージを対象に与え、同数の【書き換え】を付与する",
      detailDescription:
        "【書き換え】1スタックにつき、対象の防御力-1%。最大20スタックまで",
    })
    expect(messages.skill["12305366"]).toMatchObject({
      description:
        "箱庭【ロストエンパイア】を展開する。持続時間：10秒",
      detailDescription:
        "箱庭【ロストエンパイア】を展開する。持続時間：10秒。持続期間中、味方全体が与える虚光/暗黒ダメージ+50%。2秒ごとに敵全体に1回ダメージを与えて【割き裂け】を発動させる",
    })
    expect(messages.talent["12824066"].desc).toBe(
      "【手札廃棄】指示を使うと、自身のHPを50%回復する。自身が瀕死状態になると、自身のHPを100%回復し、味方全体のHPを10%回復する。5回まで",
    )
    expect(messages.talent["12824067"].desc).toBe(
      "自身のHPが5%減少するたびに、【ソウルの矢】を1発放ち、HPが最も高い敵に1回虚光ダメージを与える",
    )
    expect(messages.talent["12824068"].desc).toBe("HP+35%")
    expect(messages.talent["12824069"].desc).toBe(
      "デッキが1巡するたびに、【とっておきの不幸】をデッキの一番上に置く。敵のウェーブが切り替わるたび、またはデッキが1巡するたびに、【手札廃棄】指示が即座に発動可能になる",
    )
    expect(messages.talent["12824070"].desc).toBe(
      "自身は10%の確率で攻撃を【回避】する。【回避】成功時、【ソウルの矢】を1発放ち、同時に味方全体のHPを10%回復する",
    )
    expect(messages.break["12101579"].desc).toBe(
      "【腹を殴る】を発動すると、味方全体の攻撃力+5%。最大60%まで",
    )
    expect(messages.break["12101580"].desc).toBe(
      "自身の【回避】率+20%。【回避】成功時/【リーダースキル】発動時、【書き換え】のスタック数が最も多い敵に追加で1回暗黒ダメージを与える。対象の【書き換え】のスタック数が多いほど、ダメージが高くなる",
    )
    expect(messages.break["12101581"].desc).toBe("攻撃力+150。防御力+150。HP+15%")
    expect(messages.break["12101582"].desc).toBe(
      "【腹を殴る】を発動すると、カードを1枚ドローする。自身のスキルが1回命中するたびに、20%の確率で【弾け裂け】を発動させ、コスト+1Pt（【ソウルの矢】や覚醒2【リィフの指輪】なども含む）",
    )
    expect(messages.break["12101583"].desc).toBe(
      "【ロストエンパイア】の持続時間中、【書き換え】1スタックにつき、対象が受けるダメージ+5%。同時に自身はすべての状態異常を無効化し、敵全体は新たなバフを獲得できなくなる",
    )
    expect(messages.home_skill["83900335"].desc).toBe("客運収益+3.0%")
    expect(messages.home_skill["83900336"].desc).toBe("矯正センターの追加生産率+2.0%")
    expect(messages.home_skill["83900337"].desc).toBe("客運収益+5.0%")
  })
})
