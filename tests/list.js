// テストの一覧（ダッシュボードの「今日のテスト」と 04 TESTS パネルが読みます）
//
// 新しいテストを足すときは、テストのファイルをこの tests フォルダに入れて、
// 下の一覧のいちばん上に1行（{ ... },）を足すだけです。
//
//   date    : テストの日（この日になると「今日のテスト」ボタンで開きます）
//   subject : 科目
//   title   : テストの名前
//   note    : ひとこと（なくてもよい）
//   problem : 問題のファイル名
//   answer  : 解説のファイル名（問題と同じファイルに入っているときは書かない）

window.TAKA_TESTS = [
  { date: "2026-12-09", subject: "構造（総合）", title: "本試験レベル 正誤テスト（20問）", note: "荷重・構造計算・木造・鉄骨・RC・基礎から20問。画面で解いて答え合わせ・解説・印刷ができます", problem: "2026-12-09_kozo_honshiken_seigo.html" },
  { date: "2026-12-04", subject: "構造（RC）", title: "鉄筋コンクリート 正誤テスト", note: "画面で解いて答え合わせ・解説・印刷ができます", problem: "2026-12-04_kozo_rc_seigo.html" },
  { date: "2026-12-04", subject: "見本", title: "テストのひな形（見本）", note: "印刷と「戻る」の試し用。今後のテストはこの形で作ります", problem: "2026-12-04_hinagata.html" },
  { date: "2026-11-30", subject: "構造（力学）", title: "斜材ドリル", note: "力学対策テスト第2回 問1 の復習", problem: "2026-11-30_rikigaku_shazai_mondai.pdf", answer: "2026-11-30_rikigaku_shazai_kaisetsu.pdf" },
  { date: "2026-11-30", subject: "構造（力学）", title: "軸力と曲げドリル", note: "力学対策テスト第2回 問3 の復習", problem: "2026-11-30_rikigaku_jikuryoku_mage.pdf" },
  { date: "2026-11-30", subject: "構造（力学）", title: "伸びとひずみドリル", note: "力学対策テスト第2回 問5 の復習", problem: "2026-11-30_rikigaku_nobi_hizumi.pdf" },
  { date: "2026-11-27", subject: "構造（力学）", title: "誤答類題ドリル 第1回", note: "力学テスト9・10、力学対策テスト第1回の誤答の型", problem: "2026-11-27_rikigaku_goto_ruidai_01.pdf" },
];
