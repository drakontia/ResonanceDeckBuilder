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

const primarySkillIds = [12305347, 12305348, 12305352]
const relatedSkillIds = [12305349, 12305350, 12305351]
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
        { num: 3, skillId: 12305347 },
        { num: 1, skillId: 12305348 },
        { num: 1, skillId: 12305352 },
      ],
    })
    expect(charSkillMap["10001610"].skills).toEqual(primarySkillIds)
    expect(charSkillMap["10001610"].relatedSkills).toEqual(relatedSkillIds)
  })

  it("distinguishes weapon change from the Fury derived card", () => {
    expect(skills["12305348"].cardID).toBe(10600662)
    expect(cards["10600662"].cardType).toBe("Normal")
    expect(cards["10600664"].cardType).toBe("Derive")
    expect(charSkillMap["10001610"].derivedCards).toEqual([
      { cardId: 10600664, skillId: 12305348 },
    ])
  })

  it("registers shared-code skill and card IDs", () => {
    for (const skillId of [...primarySkillIds, ...relatedSkillIds]) {
      expect(skills[skillId.toString()]).toBeDefined()
    }
    for (const cardId of cardIds) {
      expect(cards[cardId.toString()]).toBeDefined()
    }
  })

  it("preserves the weapon-change priority option order", () => {
    const weaponCard = cards["10600662"]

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
    expect(images["skill_12305351"]).toBe(
      "https://resonance.wikiru.jp/attach2/E382B0E383AAE383A0_6861736539325F312E706E67.png",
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
