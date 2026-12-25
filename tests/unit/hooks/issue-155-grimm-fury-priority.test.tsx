/** @vitest-environment jsdom */
import { act, renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useDeckBuilder } from "@/hooks/deck-builder"
import type { Database } from "@/types"

const t = Object.assign(
  (key: string) => key,
  { rich: (key: string) => key },
)

vi.mock("next-intl", () => ({
  useTranslations: () => t,
}))

vi.mock("@/hooks/deck-builder/use-battle", () => ({
  useBattle: () => ({
    battleSettings: {
      isLeaderCardOn: true,
      isSpCardOn: true,
      keepCardNum: 0,
      discardType: 0,
      otherCard: 0,
    },
    updateBattleSettings: vi.fn(),
  }),
}))

vi.mock("@/hooks/deck-builder/use-awakening", () => ({
  useAwakening: () => ({
    awakening: {},
    setAwakening: vi.fn(),
    setCharacterAwakening: vi.fn(),
    removeCharacterAwakening: vi.fn(),
    clearAllAwakening: vi.fn(),
  }),
}))

vi.mock("@/hooks/deck-builder/use-presets", () => ({
  usePresets: () => ({
    exportPreset: vi.fn(),
    exportPresetToString: vi.fn(),
    importPreset: vi.fn(),
    decodePresetString: vi.fn(),
    createShareableUrl: vi.fn(),
    createRootShareableUrl: vi.fn(),
    createPresetObject: vi.fn(),
  }),
}))

const mockData: Database = {
  characters: {
    "10001610": {
      id: 10001610,
      name: "char.10001610.name",
      quality: "FiveStar",
      tk_SN: 0,
      skillList: [{ num: 1, skillId: 12305348 }],
    },
  },
  cards: {
    "10600662": { id: 10600662, name: "card.10600662.name", cardType: "Normal", ExCondList: [], ExActList: [] },
    "10600664": { id: 10600664, name: "card.10600664.name", cardType: "Derive", ExCondList: [], ExActList: [] },
  },
  skills: {
    "12305348": {
      id: 12305348,
      name: "skill.12305348.name",
      mod: "",
      description: "",
      detailDescription: "",
      ExSkillList: [],
      cardID: 10600662,
    },
  },
  breakthroughs: {},
  talents: {},
  images: {},
  charSkillMap: {
    "10001610": {
      skills: [12305348],
      relatedSkills: [],
      notFromCharacters: [],
      derivedCards: [{ cardId: 10600664, skillId: 12305348 }],
    },
  },
  itemSkillMap: {},
}

describe("Issue #155: Grimm Fury priority preservation", () => {
  it("keeps weapon change and Fury as distinct cards with their priority settings", async () => {
    const { result } = renderHook(() => useDeckBuilder(mockData))

    const preset = {
      roleList: [10001610, -1, -1, -1, -1],
      header: 10001610,
      cardList: [
        { id: 10600662, ownerId: 10001610, skillId: 12305348, skillIndex: 2, useType: 1, useParam: 4, targetType: 0, equipIdList: [] },
        { id: 10600664, ownerId: 10001610, skillId: 12305348, useType: 1, useParam: 7, targetType: 0, equipIdList: [] },
      ],
      isLeaderCardOn: true,
      isSpCardOn: true,
      keepCardNum: 0,
      discardType: 0,
      otherCard: 0,
    }

    act(() => {
      expect(result.current.importPresetObject(preset as never).success).toBe(true)
    })

    await waitFor(() => {
      expect(result.current.selectedCards.length).toBeGreaterThan(0)
    })

    expect(result.current.selectedCards
      .filter((card) => card.id === "10600662" || card.id === "10600664")
      .map((card) => ({ id: card.id, useParam: card.useParam })))
      .toEqual([
        { id: "10600662", useParam: 4 },
        { id: "10600664", useParam: 7 },
      ])
  })
})
