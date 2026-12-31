```typescript
// キャラクター名
"10600XXX": {
  "id": 10600XXX,
  "idCN": "00共鳴/05出撃/キャラ名・A",
  "name": "card.10600XXX.name",
  "color": "Red",                         // "Red" / "Blue" / "Green" / "Yellow" / "Purple"
  "cost_SN": 30000,                       // カードコスト（実値 × 1,000,000）
  "cardType": "Normal",
  "ExCondList": [],
  "ExActList": [],
  "tagList": []
}
```

### 優先度オプション

カード設定画面の優先度選択肢は、固定の「直接出す」「このカードは使用禁止」に続いて `ExCondList`、`ExActList` の順に表示される。それぞれ配列内の順番もそのまま表示順になる。登録後は対象カードの設定画面を開き、選択肢の内容と順番をデータ仕様と照合する。

Issue #159 の確認例では、「★とっておきの不幸」に必要な追加条件は「手札数≤」で、選択可能な数値は0～11。数値条件は `ExCondList` に登録し、`isNumCond: true`, `minNum: 0`, `interValNum: 12`, `numDuration: 1`, `typeEnum: "number"` を確認する（最大値は `minNum + (interValNum - 1) * numDuration`）。`des` に対応する `text_{des}` 翻訳キーが「手札数≤」を表示すること、および0と11の両端を選べることも画面で検証する。対象カードに指定のない追加オプションを作らない。
