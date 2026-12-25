import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { cards } from "@/lib/cardDb"
import { characters } from "@/lib/charDb"
import { charSkillMap } from "@/lib/charSkillMap"
import { skills } from "@/lib/skillDb"
import { breakthroughs } from "@/lib/breakDb"
import { talents } from "@/lib/talentDb"
import { homeSkills } from "@/lib/homeSkillDb"
import { images } from "@/lib/imgDb"

const primarySkillIds = [12301825, 12305349, 12305352]
const relatedSkillIds = [12305347, 12305348, 12305350, 12305351]
const cardIds = [10600658, 10600659, 10600660, 10600661, 10600662, 10600663, 10600664]
const talentIds = [12824061, 12824062, 12824063, 12824064, 12824065]
const breakthroughIds = [12101572, 12101573, 12101574, 12101575, 12101576, 12101577]
const homeSkillIds = [83900332, 83900333, 83900334]

describe("Character 10001610 (Grimm)", () => {
  it("registers the character and primary skill mapping", () => {
    expect(characters["10001610"]).toMatchObject({
      id: 10001610,
      quality: "FiveStar",
      line: 1,
      identity: "char.10001610.identity",
      ability: "char.10001610.ability",
      skillList: [
        { num: 3, skillId: 12301825 },
        { num: 1, skillId: 12305349 },
        { num: 1, skillId: 12305352 },
      ],
    })
    expect(charSkillMap["10001610"].skills).toEqual(primarySkillIds)
    expect(charSkillMap["10001610"].relatedSkills).toEqual(relatedSkillIds)
  })

  it("distinguishes weapon change from the Fury derived card", () => {
    expect(skills["12305348"].cardID).toBe(10600664)
    expect(cards["10600662"].cardType).toBe("Normal")
    expect(cards["10600663"].cardType).toBe("Derive")
    expect(cards["10600664"].cardType).toBe("Derive")
    expect(charSkillMap["10001610"].derivedCards).toEqual([
      { cardId: 10600663, skillId: 12305347 },
      { cardId: 10600664, skillId: 12305348 },
    ])
  })

  it("registers shared-code skill and card IDs", () => {
    for (const skillId of [...primarySkillIds, ...relatedSkillIds]) {
      expect(skills[skillId.toString()]).toBeDefined()
    }
    expect(skills["12301825"]).toMatchObject({
      name: "skill.12301825.name",
      cardID: 10600662,
    })
    expect(skills["12305347"]).toMatchObject({ cardID: 10600663 })
    expect(skills["12305348"]).toMatchObject({ cardID: 10600664 })
    expect(skills["12305349"]).toMatchObject({ cardID: 10600659 })
    expect(skills["12305350"]).toMatchObject({ cardID: 10600660 })
    expect(skills["12305351"]).toMatchObject({ cardID: 10600661 })
    for (const cardId of cardIds) {
      expect(cards[cardId.toString()]).toBeDefined()
    }
  })

  it("registers the correct Grimm card properties", () => {
    expect(cards["10600659"]).toMatchObject({ color: "Purple", cost_SN: 0, cardType: "Normal" })
    expect(cards["10600660"]).toMatchObject({ color: "Purple", cost_SN: 30000, cardType: "UseOnce" })
    expect(cards["10600661"]).toMatchObject({ color: "Purple", cost_SN: 30000, cardType: "UseOnce" })
    expect(cards["10600662"]).toMatchObject({ color: "Red", cost_SN: 20000, cardType: "Normal" })
    expect(cards["10600663"]).toMatchObject({ color: "Red", cost_SN: 20000, cardType: "Derive" })
    expect(cards["10600664"]).toMatchObject({ color: "Blue", cost_SN: 0, cardType: "Derive" })
  })

  it("preserves the weapon-change priority option order", () => {
    const weaponCard = cards["10600659"]

    expect(weaponCard.ExCondList).toEqual([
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
    expect(weaponCard.ExActList).toEqual([])
  })

  it("registers resonance, awakening, and home-skill lists", () => {
    const character = characters["10001610"]

    expect(character.talentList?.map(({ talentId }) => talentId)).toEqual(talentIds)
    expect(character.breakthroughList?.map(({ breakthroughId }) => breakthroughId)).toEqual(
      breakthroughIds,
    )
    expect(character.homeSkillList?.map(({ id }) => id)).toEqual(homeSkillIds)
    expect(breakthroughs[breakthroughIds[0].toString()].attributeList).toEqual([])
    expect(talentIds.every((talentId) => talents[talentId.toString()])).toBe(true)
  })

  it("registers Grimm images", () => {
    expect(images["char_10001610"]).toBeTruthy()
    for (const skillId of [...primarySkillIds, ...relatedSkillIds]) {
      expect(images[`skill_${skillId}`]).toBeTruthy()
    }
    expect(images["skill_12301825"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_736B696C6C312E706E67.png",
    )
    expect(images["skill_12305347"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_6861736569315F312E706E67.png",
    )
    expect(images["skill_12305348"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_6861736569315F322E706E67.png",
    )
    expect(images["skill_12305349"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_736B696C6C322E706E67.png",
    )
    expect(images["skill_12305350"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_6861736569325F312E706E67.png",
    )
    expect(images["skill_12305351"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_6861736569325F325F302E706E67.png",
    )
    for (const talentId of talentIds) {
      expect(images[`talent_${talentId}`]).toBeTruthy()
    }
    for (const breakthroughId of breakthroughIds.slice(1)) {
      expect(images[`break_${breakthroughId}`]).toBeTruthy()
    }
  })

  it.each(["jp", "en", "ko", "cn", "tw"])("has Grimm data in %s", (locale) => {
    const messages = JSON.parse(
      readFileSync(join(process.cwd(), "messages", `${locale}.json`), "utf8"),
    ) as {
      char: Record<string, { name: string; identity: string; ability: string }>
    }

    expect(messages.char["10001610"]).toMatchObject({
      name: expect.any(String),
      identity: expect.any(String),
      ability: expect.any(String),
    })
  })

  it("registers home skills", () => {
    expect(homeSkills["83900332"]).toMatchObject({ param: 0.03, homeSkillType: "AddSpecQty" })
    expect(homeSkills["83900333"]).toMatchObject({ param: 20, homeSkillType: "RiseSpaceLimited" })
    expect(homeSkills["83900334"]).toMatchObject({ param: 0.05, homeSkillType: "AddSpecQty" })
  })
})
