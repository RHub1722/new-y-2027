# Справочник промптов Veo / Gemini для клипов тренажёра (`clip-01` … `clip-22`)

Каждый клип — **10 секунд**, статичная камера `16:9`, один танцор, один реквизит. Промпты на английском вставляются в Gemini (Veo) как есть.

## Правила безопасной геометрии (нельзя менять в промптах)

| Параметр | Значение |
|---|---|
| Вынос зонта и кисточек от лица, шеи и парика | `15–20 см` (в промпте: at least 20 cm) |
| Рабочий угол купола | `45°` вперёд-вверх |
| Зазор подола от пола | `2–3 см` |
| Складывание замка `T5` | `4–8 счетов`, двумя руками, без спешки |
| Реквизит | ровно один — тканевый зонт с кисточками (`绸布伞`) |

## Зафиксированный образ (общий префикс всех промптов)

Чисто белое многослойное ханьфу с очень широкими развевающимися белыми внешними рукавами, подол в 2–3 см над тёмным полом сцены, длинные прямые чёрные волосы до пояса с белой налобной лентой, бело-голубой тканевый зонт с висячими шёлковыми кисточками, статичный общий план `16:9` во весь рост со штатива.

## Как получить клипы и подключить их к тренажёру

1. Откройте Gemini (Veo), вставьте промпт нужного клипа ниже и сгенерируйте видео на 10 секунд, `16:9`.
2. Скачайте результат из Gemini и переименуйте в `clip-01.mp4` … `clip-22.mp4` (номер = номер клипа).
3. **Вариант А (репозиторий):** положите файлы в `site/clips/` — GitHub Pages подхватит их по относительным путям `./clips/clip-XX.mp4`.
4. **Вариант Б (локально на устройстве):** в тренажёре откройте менеджер медиа и привяжите файлы с планшета/телефона — они сохранятся в IndexedDB и переживут перезагрузку страницы.
5. Пока клип не загружен, тренажёр показывает карточку-подсказку с маршрутом, приёмами и кнопкой копирования промпта.

## Каталог из 22 клипов (все сгенерированы в Gemini)

| Клип | Файл | Связка / дрилл | Приёмы | Статус |
|---|---|---|---|---|
| Clip 1 | `clip-01.mp4` | База куплета и поворот (связка 2.1) | T1, T2, T7 | Сгенерирован |
| Clip 2 | `clip-02.mp4` | Щит купола, взгляд и крыло (связка 1.1) | T4, T2, T3 | Сгенерирован |
| Clip 3 | `clip-03.mp4` | Складывание зонта и диагональ (связка 3.1) | T5, T1, T6 | Сгенерирован |
| Clip 4 | `clip-04.mp4` | Взрыв раскрытия T7 и финальный щит (связки 4.1A / 4.2) | T7, T2, T4 | Сгенерирован |
| Clip 5 | `clip-05.mp4` | Выход: протокол А, UL -> C | T1, T4 | Сгенерирован |
| Clip 6 | `clip-06.mp4` | Бесконтактный ореол T3 к UR (связка 2.2) | T3, T1, T2 | Сгенерирован |
| Clip 7 | `clip-07.mp4` | Силуэт-крылья спиной (связка 1.2) | T1, T2 | Сгенерирован |
| Clip 8 | `clip-08.mp4` | Диагональ и перехват, альтернативный ракурс (связка 2.1) | T1, T2 | Сгенерирован |
| Clip 9 | `clip-09.mp4` | Облачные рукава и сжатие пружины (связка 3.2) | T6, T1 | Сгенерирован |
| Clip 10 | `clip-10.mp4` | Высокий припев: двойной поворот и стоп-кадр (связка 4.1B) | T1, T3, T7 | Сгенерирован |
| Clip 11 | `clip-11.mp4` | Флейта: финальная вуаль купола и поклон (связка 4.2) | T1, T2, T4 | Сгенерирован |
| Clip 12 | `clip-12.mp4` | Технический дрилл: стоп и рукава (T1 + T6) | T1, T6 | Сгенерирован |
| Clip 13 | `clip-13.mp4` | Протокол Б: выход из ЗТМ и профильная дуга (00:00–00:11) | T4, T2, T3 | Сгенерирован |
| Clip 14 | `clip-14.mp4` | Куплет: симметричная «лунная рамка» и шаг-вуаль (00:30–00:40) | T3, T1, T4 | Сгенерирован |
| Clip 15 | `clip-15.mp4` | Стоп-кадр припева → жест у сердца на флейте (01:45–02:02) | T7, T2, T4 | Сгенерирован |
| Clip 16 | `clip-16.mp4` | Предприпев: диагональный выход UR → DR с закрытым зонтом (01:01–01:10) | T1, T6 | Сгенерирован |
| Clip 17 | `clip-17.mp4` | Высокий припев 戏腔: внутренние полудуги C → DR → C → DL → C (01:30–01:45) | T1, T2, T3, T7 | Сгенерирован |
| Clip 18 | `clip-18.mp4` | Финал вступления на UL: сбор рукава и вдох перед вокалом (00:21–00:27) | T2, T1 | Сгенерирован |
| Clip 19 | `clip-19.mp4` | Финал куплета на UR: замедление купола перед замком T5 (00:48–00:55) | T2, T5 | Сгенерирован |
| Clip 20 | `clip-20.mp4` | Предприпев на DR: низкая диагональ зонта и высокая дуга рукава (01:10–01:16) | T6 | Сгенерирован |
| Clip 21 | `clip-21.mp4` | Протокол А (финал): открытие взгляда, поклон 15° и уход (02:02–02:05+) | T4, T1, T2 | Сгенерирован |
| Clip 22 | `clip-22.mp4` | Протокол Б (финал): жест у сердца, вуаль купола и уход в ЗТМ (01:57–02:05) | T2, T4 | Сгенерирован |

### Clip 1 — `clip-01` — База куплета и поворот (связка 2.1)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he glides in short sliding steps along a gentle arc toward center, spinning the open umbrella slowly between his fingertips, then makes a controlled half turn on the balls of both feet while the tassels fan out in a soft ring and the wide sleeves follow in the air.
```

### Clip 2 — `clip-02` — Щит купола, взгляд и крыло (связка 1.1)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing at center, the open umbrella first tilts forward like a shield covering the lower half of his face, then lifts slowly back to the 45-degree angle revealing a calm direct gaze; the free left sleeve sweeps out to the side like a wing.
```

### Clip 3 — `clip-03` — Складывание зонта и диагональ (связка 3.1)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: with both hands in front of his chest he calmly closes the umbrella over a slow count of eight, tassels falling neatly, then holds the closed umbrella on an elegant diagonal pointing up and to the side while sliding forward; the free wide sleeve draws a slow cloud-hands circle.
```

### Clip 4 — `clip-04` — Взрыв раскрытия T7 и финальный щит (связки 4.1A / 4.2)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: the closed umbrella is held low in front; on the beat he opens the canopy to the 45-degree forward-upward position during a sharp axial turn, tassels and hem flying outward, then freezes in a hero pose for two counts; the free sleeve snaps into a straight line at shoulder height.
```

### Clip 5 — `clip-05` — Выход: протокол А, UL -> C

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he walks in calm sliding steps from the far left of the frame to center holding the open umbrella tilted forward like a shield, pauses, then raises the canopy to 45 degrees and begins a slow tassel spin.
```

### Clip 6 — `clip-06` — Бесконтактный ореол T3 к UR (связка 2.2)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: the open spinning umbrella traces a smooth halo arc in front of and above his forehead, never closer than 20 cm to his hair, while he slides diagonally toward the right of the frame; the left sleeve stretches in a long opposite diagonal.
```

### Clip 7 — `clip-07` — Силуэт-крылья спиной (связка 1.2)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he turns half away from the camera into a back-view silhouette, both arms spread wide so the large white sleeves fill with air like wings, the open umbrella held out to the right side; he then rotates 180 degrees with slow sliding steps while looking over his shoulder.
```

### Clip 8 — `clip-08` — Диагональ и перехват, альтернативный ракурс (связка 2.1)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: alternate take of the verse movement: a diagonal slide from left to right with the open umbrella rotating steadily at 45 degrees, a smooth hand change of the handle in front of the chest, and the wide sleeves trailing behind the motion.
```

### Clip 9 — `clip-09` — Облачные рукава и сжатие пружины (связка 3.2)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: the closed umbrella is held low on the right diagonal while both wide white sleeves draw a large figure-eight of cloud hands; at the end he gathers the torso into a left half-profile, palms ready on the handle, chin lifted, coiled like a spring.
```

### Clip 10 — `clip-10` — Высокий припев: двойной поворот и стоп-кадр (связка 4.1B)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: with the open umbrella at 45 degrees he performs two controlled axial turns with short sliding steps, the halo arc of tassels rising above his head at a safe distance, and ends in a sudden freeze with the free sleeve pulled taut in a horizontal line.
```

### Clip 11 — `clip-11` — Флейта: финальная вуаль купола и поклон (связка 4.2)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: slow decelerating turn with the open umbrella still spinning softly, a sculptural pause at center, then the canopy lowers slowly forward and down to veil his face at a safe distance while the free hand arcs across his chest; he holds perfectly still, then bows lightly.
```

### Clip 12 — `clip-12` — Технический дрилл: стоп и рукава (T1 + T6)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: technical drill: three short sliding steps forward with the open umbrella steady at 45 degrees, a hard stop for two counts so the hem and tassels settle, then both wide sleeves draw slow cloud-hands circles, repeating once.
```

### Clip 13 — `clip-13` — Протокол Б: выход из ЗТМ и профильная дуга (00:00–00:11)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting fading up gently from dim stage twilight, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he begins motionless at center stage veiled behind the tilted umbrella canopy, softly sets the hanging tassels spinning with his fingers, then turns 45 degrees into right profile lifting the spinning umbrella in a graceful forward-upward arc while his left wide white sleeve flows forward like water.
```

### Clip 14 — `clip-14` — Куплет: симметричная «лунная рамка» и шаг-вуаль (00:30–00:40)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing at center stage, he traces a smooth contactless halo arc above his forehead with the spinning open umbrella while his left wide white sleeve sweeps underneath in a symmetrical moon-frame arc around his silhouette, then glides one short step right and tilts the canopy rim 20 cm before his lower face.
```

### Clip 15 — `clip-15` — Стоп-кадр припева → жест у сердца на флейте (01:45–02:02)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting with a subtle lavender-blue rim glow, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: starting from a crisp upright hero freeze at center stage with the open umbrella at 45 degrees in his right hand and left wide white sleeve stretched horizontally at shoulder height, he softens into a calm breath, draws his left hand in a slow lyrical arc across his chest over his heart while the silk tassels spin gently, and holds a serene direct gaze forward.
```

### Clip 16 — `clip-16` — Предприпев: диагональный выход UR → DR с закрытым зонтом (01:01–01:10)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a closed pale-blue and white fabric Chinese umbrella with hanging silk tassels held cleanly on a 45-degree upward-right diagonal at least 20 cm away from his face and hair. No fan, no sword, no chair, no other props, no other people. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: holding the closed tasseled umbrella as a crisp diagonal line in his right hand, he glides three calm sliding steps diagonally forward from back-right toward front-right while his left wide white sleeve paints two sweeping cloud-hand arcs across the air.
```

### Clip 17 — `clip-17` — Высокий припев 戏腔: внутренние полудуги C → DR → C → DL → C (01:30–01:45)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: from center stage he glides two short sliding steps diagonally forward-right spinning the 45-degree umbrella in a controlled half-turn, glides smoothly back across center toward front-left tracing a high contactless halo arc above his head, and settles back at center in a poised hero stance.
```

### Clip 18 — `clip-18` — Финал вступления на UL: сбор рукава и вдох перед вокалом (00:21–00:27)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: from the back-left stage zone he gently turns his torso toward center stage, lowering the spinning open umbrella slightly toward chest-waist height on a 45-degree right diagonal while his left hand gathers the wide white sleeve softly at his solar plexus, taking a calm breath and gazing forward before the first vocal line.
```

### Clip 19 — `clip-19` — Финал куплета на UR: замедление купола перед замком T5 (00:48–00:55)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing in the back-right stage zone in a 30-degree half-profile to the audience, he gradually slows the rotation of the open tasseled umbrella until the silk tassels settle softly, brings the handle 20 cm in front of his chest, and raises his left hand gracefully toward the runner in calm preparation to furl the canopy.
```

### Clip 20 — `clip-20` — Предприпев на DR: низкая диагональ зонта и высокая дуга рукава (01:10–01:16)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a closed pale-blue and white fabric Chinese umbrella with hanging silk tassels held cleanly at least 20 cm away from his hem, shoulder, face and hair. No fan, no sword, no chair, no other props, no other people. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: poised near front-right stage in a gentle half-turn, he lowers the closed tasseled umbrella in his right hand into a clean forward-downward diagonal line while his left arm sweeps its wide white silk sleeve in a large slow lyrical arc high above his left shoulder, his chest and gaze following the rising sleeve.
```

### Clip 21 — `clip-21` — Протокол А (финал): открытие взгляда, поклон 15° и уход (02:02–02:05+)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: holding motionless at center stage behind the softly spinning umbrella canopy for two serene beats, he lowers and shifts the open umbrella slightly to his right at 45 degrees to reveal a composed gaze, performs a dignified 15-degree torso bow toward the audience, and glides calmly toward the right stage exit.
```

### Clip 22 — `clip-22` — Протокол Б (финал): жест у сердца, вуаль купола и уход в ЗТМ (01:57–02:05)

```text
Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting gradually dimming to deep stage twilight at the very end, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing at center stage, his left hand completes a gentle arc across his chest as he slowly lowers the softly spinning open umbrella forward-downward to 20 cm before his face, concealing his silhouette in complete stillness as the stage light softly fades.
```
