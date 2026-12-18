import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { cards } from "@/lib/cardDb"
import { characters } from "@/lib/charDb"
import { charSkillMap } from "@/lib/charSkillMap"
import { skills } from "@/lib/skillDb"
import { breakthroughs } from "@/lib/breakDb"
import { homeSkills } from "@/lib/homeSkillDb"
import { images } from "@/lib/imgDb"

const primarySkillIds = [12305263, 12305282, 12305284]
const relatedSkillIds = [12305278, 12305279, 12305280, 12305281]
const cardIds = [10600641, 10600645, 10600646, 10600647, 10600648, 10600649]
const talentIds = [12824056, 12824057, 12824058, 12824059, 12824060]
const breakthroughIds = [12101566, 12101567, 12101568, 12101569, 12101570, 12101571]
const homeSkillIds = [83900329, 83900330, 83900331]

describe("Character 10001593 (Mabel)", () => {
  it("registers the character and primary skill mapping", () => {
    expect(characters["10001593"]).toMatchObject({
      id: 10001593,
      quality: "FiveStar",
      line: 2,
      identity: "char.10001593.identity",
      ability: "char.10001593.ability",
      skillList: [
        { num: 2, skillId: 12305263 },
        { num: 1, skillId: 12305282 },
        { num: 1, skillId: 12305284 },
      ],
    })
    expect(charSkillMap["10001593"].skills).toEqual(primarySkillIds)
    expect(charSkillMap["10001593"].relatedSkills).toEqual(relatedSkillIds)
  })

  it("registers shared-code skill and card IDs", () => {
    for (const skillId of [...primarySkillIds, ...relatedSkillIds]) {
      expect(skills[skillId.toString()]).toBeDefined()
    }
    for (const cardId of cardIds) {
      expect(cards[cardId.toString()]).toBeDefined()
    }
  })

  it("preserves the Mabel priority option order", () => {
    const card = cards["10600648"]

    expect(card.ExCondList).toEqual([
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
    expect(card.ExActList).toEqual([])
  })

  it("registers resonance, awakening, and home-skill lists", () => {
    const character = characters["10001593"]

    expect(character.talentList?.map(({ talentId }) => talentId)).toEqual(talentIds)
    expect(character.breakthroughList?.map(({ breakthroughId }) => breakthroughId)).toEqual(
      breakthroughIds,
    )
    expect(character.homeSkillList?.map(({ id }) => id)).toEqual(homeSkillIds)
    expect(breakthroughs[breakthroughIds[0].toString()].attributeList).toEqual([])
    expect(breakthroughs["12101569"].attributeList).toEqual([
      { attributeType: "Atk", numType: "Number", num_SN: 150000000 },
      { attributeType: "Def", numType: "Number", num_SN: 150000000 },
      { attributeType: "Hp", numType: "Percent", num_SN: 150000 },
    ])
    expect(homeSkills["83900329"]).toMatchObject({ param: 0.1, homeSkillType: "AddSpecQty" })
    expect(homeSkills["83900330"]).toMatchObject({ param: 5, homeSkillType: "RiseSpaceLimited" })
    expect(homeSkills["83900331"]).toMatchObject({ param: 0.15, homeSkillType: "AddSpecQty" })
  })

  it("registers Mabel images", () => {
    expect(images["char_10001593"]).toBeTruthy()
    for (const skillId of [...primarySkillIds, ...relatedSkillIds]) {
      expect(images[`skill_${skillId}`]).toBeTruthy()
    }
    for (const talentId of talentIds) {
      expect(images[`talent_${talentId}`]).toBeTruthy()
    }
    for (const breakthroughId of breakthroughIds.slice(1)) {
      expect(images[`break_${breakthroughId}`]).toBeTruthy()
    }
  })

  it.each(["jp", "en", "ko", "cn", "tw"])("has Mabel data in %s", (locale) => {
    const messages = JSON.parse(
      readFileSync(join(process.cwd(), "messages", `${locale}.json`), "utf8"),
    ) as {
      char: Record<string, { name: string; identity: string; ability: string }>
    }

    expect(messages.char["10001593"]).toMatchObject({
      name: expect.any(String),
      identity: expect.any(String),
      ability: expect.any(String),
    })
  })
})
