import { describe, expect, it } from "vitest"

import { equipments } from "@/lib/equipDb"
import { images } from "@/lib/imgDb"
import { skills } from "@/lib/skillDb"
import cn from "@/messages/cn.json"
import en from "@/messages/en.json"
import jp from "@/messages/jp.json"
import ko from "@/messages/ko.json"
import tw from "@/messages/tw.json"

const pendants = [
  {
    equipmentId: "11800321",
    skillId: "12305285",
    name: {
      jp: "ウサギの懐中時計",
      en: "Rabbit's Pocket Watch",
      ko: "토끼의 회중시계",
      cn: "兔子的怀表",
      tw: "兔子的懷錶",
    },
  },
  {
    equipmentId: "11800322",
    skillId: "12305286",
    name: {
      jp: "夜空の神秘",
      en: "Mystery of the Night Sky",
      ko: "밤하늘의 신비",
      cn: "夜空的神秘",
      tw: "夜空的神秘",
    },
  },
] as const

describe("Issue #150 equipment data", () => {
  it("2つのペンダントをUR装身具として登録する", () => {
    expect(equipments["11800321"]).toMatchObject({
      id: 11800321,
      name: "equip.11800321.name",
      des: "equip.11800321.des",
      equipTagId: 12600162,
      quality: "Orange",
      skillList: [{ skillId: 12305285 }],
      Getway: [
        {
          DisplayName: "equip.11800321.getway.0.displayName",
          FromLevel: -1,
          UIName: "",
          Way3: "",
          funcId: 4294967295,
        },
      ],
    })

    expect(equipments["11800322"]).toMatchObject({
      id: 11800322,
      name: "equip.11800322.name",
      des: "equip.11800322.des",
      equipTagId: 12600162,
      quality: "Orange",
      skillList: [{ skillId: 12305286 }],
      Getway: [
        {
          DisplayName: "equip.11800322.getway.0.displayName",
          FromLevel: -1,
          UIName: "",
          Way3: "",
          funcId: 4294967295,
        },
      ],
    })
  })

  it("直接表示できる画像と装備効果スキルを登録する", () => {
    expect(images["equip_11800321"]).toBe(
      "https://resonance.wikiru.jp/attach2/696D67_E382A6E382B5E382AEE381AEE68790E4B8ADE69982E8A8885F742E706E67.png"
    )
    expect(images["equip_11800322"]).toBe(
      "https://resonance.wikiru.jp/attach2/696D67_E5A49CE7A9BAE381AEE7A59EE7A7985F742E706E67.png"
    )

    expect(skills["12305285"]).toMatchObject({
      id: 12305285,
      name: "skill.12305285.name",
      mod: "被动技能",
      description: "skill.12305285.description",
      cardID: null,
    })
    expect(skills["12305286"]).toMatchObject({
      id: 12305286,
      name: "skill.12305286.name",
      mod: "被动技能",
      description: "skill.12305286.description",
      cardID: null,
    })
  })

  it("5言語のペンダント名と入手方法を登録する", () => {
    const locales = [
      [jp, pendants[0].name.jp, pendants[1].name.jp, "コラボ限定イベント「ウィンタータワー」-アイテム交換所"],
      [en, pendants[0].name.en, pendants[1].name.en, "Collaboration limited-time event \"Winter Tower\" - Item Exchange Shop"],
      [ko, pendants[0].name.ko, pendants[1].name.ko, "콜라보 한정 이벤트 「윈터 타워」-아이템 교환소"],
      [cn, pendants[0].name.cn, pendants[1].name.cn, "联动限定活动「冬季高塔」-道具交换所"],
      [tw, pendants[0].name.tw, pendants[1].name.tw, "聯動限定活動「冬季高塔」-道具交換所"],
    ] as const

    for (const [messages, rabbitName, mysteryName, getway] of locales) {
      expect(messages.equip["11800321"]).toMatchObject({
        name: rabbitName,
        getway: { "0": { displayName: getway } },
      })
      expect(messages.equip["11800322"]).toMatchObject({
        name: mysteryName,
        getway: { "0": { displayName: getway } },
      })
    }
  })

  it("5言語の説明文と装備効果スキルを登録する", () => {
    const locales = [
      [
        jp,
        "謎めいた白兎が持つ懐中時計。チク、タク、チク、タク……前に約束した時刻へと針が戻っていく……<br></br>【ユニーク装備】",
        "夜空に織り込まれた無限の神秘。……これが何なのか、あなたなら分かるでしょう？<br></br>【ユニーク装備】",
        "敵のウェーブごとに、リーダースキルのクールタイムが50秒短縮される",
        "バトル開始時に発動し、受けるHP回復効果+30%、コストの自然回復速度+30%。暗黒属性カード使用時、50%の確率で追加発動。デッキ1巡につき1回",
      ],
      [
        en,
        "A mysterious pocket watch carried by a white rabbit. Tick, tock, tick, tock... The hands turn back toward the hour promised before.<br></br>[Unique equipment]",
        "Infinite mysteries woven into the night sky. ... Wouldn't you know what this is?<br></br>[Unique equipment]",
        "At the start of each enemy wave, reduces the Leader Skill cooldown by 50 seconds.",
        "At battle start, increases healing received by 30% and natural Cost recovery speed by 30%. Using a Dark card has a 50% chance to trigger it once more, once per deck cycle.",
      ],
      [
        ko,
        "의문의 흰 토끼가 가진 회중시계. 똑딱, 똑딱, 똑딱... 약속했던 시간으로 시침이 다시 돌아간다......<br></br>【유니크 장비】",
        "밤하늘에 엮인 무한한 신비. ……이게 무엇인지 당신이라면 알겠지요?<br></br>【유니크 장비】",
        "적 웨이브가 시작될 때마다 리더 스킬의 재사용 대기시간을 50초 단축합니다.",
        "전투 시작 시 자신이 받는 HP 회복 효과가 30%, 코스트 자연 회복 속도가 30% 증가합니다. 암흑 속성 카드를 사용하면 50% 확률로 한 번 더 발동하며 덱 순환당 1회까지 발동합니다.",
      ],
      [
        cn,
        "神秘白兔所持的怀表。滴答，滴答，滴答，滴答……指针正回到之前约定的时刻……<br></br>【唯一装备】",
        "交织于夜空中的无限神秘。……这究竟是什么，你应该知道吧？<br></br>【唯一装备】",
        "敌方每有一波进场，领袖技能冷却时间缩短50秒。",
        "战斗开始时触发，自身受到的HP恢复效果提升30%，费用自然恢复速度提升30%。使用自身晦暗属性卡牌时有50%概率额外发动一次，每轮牌库限1次。",
      ],
      [
        tw,
        "神秘白兔所持的懷錶。滴答，滴答，滴答，滴答……指針正回到之前約定的時刻……<br></br>【唯一裝備】",
        "交織於夜空中的無限神秘。……這究竟是什麼，你應該知道吧？<br></br>【唯一裝備】",
        "敵方每有一波進場，領袖技能冷卻時間縮短50秒。",
        "戰鬥開始時觸發，自身受到的HP恢復效果提升30%，費用自然恢復速度提升30%。使用自身暗黑屬性卡牌時有50%機率額外發動一次，每輪牌庫限1次。",
      ],
    ] as const

    for (const [messages, rabbitDes, mysteryDes, rabbitEffect, mysteryEffect] of locales) {
      expect(messages.equip["11800321"].des).toBe(rabbitDes)
      expect(messages.equip["11800322"].des).toBe(mysteryDes)
      expect(messages.skill["12305285"].description).toBe(rabbitEffect)
      expect(messages.skill["12305286"].description).toBe(mysteryEffect)
    }
  })
})
