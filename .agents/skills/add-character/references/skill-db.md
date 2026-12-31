```typescript
"12304XXX": {
  "id": 12304XXX,
  "name": "skill.12304XXX.name",
  "description": "skill.12304XXX.description",
  "detailDescription": "skill.12304XXX.detailDescription",
  "ExSkillList": [],
  "cardID": 10600XXX,
  "leaderCardConditionDesc": "skill.12304XXX.leaderCardConditionDesc", // リーダーカード条件付きスキルのみ
  "desParamList": [],
  "skillParamList": [...]
}
```

### 説明文と条件文の登録先

キャラクター詳細画面の説明欄は `processSkillDescription(skill, skill.description, t)` を使うため、表示対象は `skill.{skillId}.description` である。依頼で指定された説明全文（台詞・各効果・改行を含む）をこのキーに入れ、要約・省略したり、残りを `detailDescription` に分割したりしない。`detailDescription` はこの画面の説明欄には渡されないため、登録後は画面で全文が見えることを確認する。

リーダースキル条件は `leaderCardConditionDesc` に分け、翻訳キーも `skill.{skillId}.leaderCardConditionDesc` とする。通常の `description` に条件文を重ねて書かない。汎用キー `skill.leaderCardConditionDesc` はキャラクター固有の条件文に使用しない。
