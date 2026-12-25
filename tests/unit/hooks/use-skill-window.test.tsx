/** @vitest-environment jsdom */
import { act, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { DragEndEvent } from "@dnd-kit/core"

import { useSkillWindow } from "../../../hooks/deck-builder/useSkillWindow"

vi.mock("@/lib/tagDb", () => ({
  tagDb: {
    "1": { tagName: "tag.one", detail: "detail.one" },
    "2": { tagName: "tag.two", detail: "detail.two" },
  },
}))

vi.mock("@/lib/tagColorMapping", () => ({
  tagColorMapping: {
    "#FF0000": [1],
    "#00FF00": [2],
  },
}))

describe("useSkillWindow", () => {
  it("splits normal/derived cards and computes status effects", () => {
    const onUpdateCardSettings = vi.fn()

    const { result } = renderHook(() =>
      useSkillWindow({
        selectedCards: [
          { id: "1", useType: 1, useParam: -1, skillId: 10 },
          { id: "2", useType: 1, useParam: -1, skillId: 99 },
        ],
        availableCards: [
          {
            card: { id: 1, tagList: [{ tagId: 1 }] },
            extraInfo: { name: "A", desc: "", cost: 0, amount: 1 },
          },
          {
            card: { id: 2, tagList: [{ tagId: 2 }] },
            extraInfo: { name: "B", desc: "", cost: 0, amount: 1 },
          },
        ],
        onUpdateCardSettings,
        data: { charSkillMap: { "1": { skills: [10] } } },
      }),
    )

    expect(result.current.normalCards).toHaveLength(1)
    expect(result.current.derivedCards).toHaveLength(1)
    expect(result.current.statusEffects).toHaveLength(2)

    const sources = result.current.statusEffects.map((effect) => effect.source)
    expect(sources.sort()).toEqual(["derived", "normal"].sort())
  })

  it("treats cards listed as derived as derived even when their skill is a character skill", () => {
    const { result } = renderHook(() =>
      useSkillWindow({
        selectedCards: [{ id: "2", useType: 1, useParam: -1, skillId: 10 }],
        availableCards: [
          {
            card: { id: 2 },
            extraInfo: { name: "Derived", desc: "", cost: 0, amount: 1 },
          },
        ],
        onUpdateCardSettings: vi.fn(),
        data: {
          charSkillMap: {
            "1": {
              skills: [10],
              derivedCards: [{ cardId: 2, skillId: 10 }],
            },
          },
        },
      }),
    )

    expect(result.current.normalCards).toEqual([])
    expect(result.current.derivedCards).toHaveLength(1)
  })

  it("handles drag start and end", () => {
    const onUpdateCardSettings = vi.fn()
    const container = document.createElement("div")

    const { result } = renderHook(() =>
      useSkillWindow({
        selectedCards: [
          { id: "a", useType: 1, useParam: -1 },
          { id: "b", useType: 1, useParam: -1 },
        ],
        availableCards: [
          { card: { id: "a" }, extraInfo: { name: "A", desc: "", cost: 0, amount: 1 } },
          { card: { id: "b" }, extraInfo: { name: "B", desc: "", cost: 0, amount: 1 } },
        ],
        onUpdateCardSettings,
        data: { charSkillMap: {} },
      }),
    )

    act(() => {
      result.current.skillContainerRef.current = container
      result.current.handleDragStart({ active: { id: "a" } })
    })

    expect(document.body.classList.contains("dragging")).toBe(true)
    expect(container.classList.contains("dragging-container")).toBe(true)

    let resultIndices: { oldIndex: number; newIndex: number } | undefined
    act(() => {
      resultIndices = result.current.handleDragEnd({
        active: { id: "a" },
        over: { id: "b" },
      } as DragEndEvent)
    })

    expect(resultIndices).toEqual({ oldIndex: 0, newIndex: 1 })
    expect(document.body.classList.contains("dragging")).toBe(false)
    expect(container.classList.contains("dragging-container")).toBe(false)
    expect(result.current.activeId).toBeNull()
  })

  it("detects legacy touch devices via msMaxTouchPoints", () => {
    const onUpdateCardSettings = vi.fn()
    const originalMaxTouchPoints = navigator.maxTouchPoints
    const originalMsMaxTouchPoints = (navigator as Navigator & { msMaxTouchPoints?: number }).msMaxTouchPoints

    Object.defineProperty(navigator, "maxTouchPoints", { configurable: true, value: 0 })
    Object.defineProperty(navigator, "msMaxTouchPoints", { configurable: true, value: 2 })

    const { result, unmount } = renderHook(() =>
      useSkillWindow({
        selectedCards: [],
        availableCards: [],
        onUpdateCardSettings,
        data: { charSkillMap: {} },
      }),
    )

    expect(result.current.isTouchDevice).toBe(true)

    unmount()
    Object.defineProperty(navigator, "maxTouchPoints", { configurable: true, value: originalMaxTouchPoints })
    if (originalMsMaxTouchPoints === undefined) {
      Reflect.deleteProperty(navigator, "msMaxTouchPoints")
    } else {
      Object.defineProperty(navigator, "msMaxTouchPoints", { configurable: true, value: originalMsMaxTouchPoints })
    }
  })

  it("updates editing state, forwards saved settings, and marks shared effects as both", () => {
    const onUpdateCardSettings = vi.fn()

    const { result } = renderHook(() =>
      useSkillWindow({
        selectedCards: [
          { id: "1", useType: 1, useParam: -1, skillId: 10 },
          { id: "2", useType: 1, useParam: -1, skillId: 99 },
        ],
        availableCards: [
          {
            card: { id: 1, tagList: [{ tagId: 1 }] },
            extraInfo: { name: "A", desc: "", cost: 0, amount: 1 },
          },
          {
            card: { id: 2, tagList: [{ tagId: 1 }] },
            extraInfo: { name: "B", desc: "", cost: 0, amount: 1 },
          },
        ],
        onUpdateCardSettings,
        data: { charSkillMap: { "1": { skills: [10] } } },
      }),
    )

    act(() => {
      result.current.handleEditCard("1")
      result.current.handleSaveCardSettings("1", 2, 3, { extra: 4 })
    })

    expect(result.current.editingCard).toBe("1")
    expect(result.current.statusEffects[0]?.source).toBe("both")
    expect(onUpdateCardSettings).toHaveBeenCalledWith("1", 2, 3, { extra: 4 })
  })

  it("data が null のとき派生カードと状態異常を空で返す", () => {
    const { result } = renderHook(() =>
      useSkillWindow({
        selectedCards: [{ id: "1", useType: 1, useParam: -1, skillId: 10 }],
        availableCards: [
          {
            card: { id: 1, tagList: [{ tagId: 1 }] },
            extraInfo: { name: "A", desc: "", cost: 0, amount: 1 },
          },
        ],
        onUpdateCardSettings: vi.fn(),
        data: null,
      }),
    )

    expect(result.current.normalCards).toEqual([])
    expect(result.current.derivedCards).toEqual([])
    expect(result.current.statusEffects).toEqual([])
  })

  it("close と無効な drag end を安全に処理する", () => {
    const { result } = renderHook(() =>
      useSkillWindow({
        selectedCards: [{ id: "a", useType: 1, useParam: -1 }],
        availableCards: [{ card: { id: "a" }, extraInfo: { name: "A", desc: "", cost: 0, amount: 1 } }],
        onUpdateCardSettings: vi.fn(),
        data: { charSkillMap: {} },
      }),
    )

    act(() => {
      result.current.handleEditCard("a")
      result.current.handleCloseModal()
    })

    expect(result.current.editingCard).toBeNull()

    let dragResult: ReturnType<typeof result.current.handleDragEnd>
    act(() => {
      dragResult = result.current.handleDragEnd({
        active: { id: "a" },
        over: { id: "a" },
      } as DragEndEvent)
    })

    expect(dragResult).toBeUndefined()
    expect(result.current.activeId).toBeNull()
  })
})
