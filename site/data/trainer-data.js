export const TRAINER_DATA = {
  "cut": {
    "start_sec": 0,
    "end_sec": 125,
    "duration_sec": 125,
    "audio_file": "./clips/zen-tan-cut-125s.mp3",
    "youtube_id": "KK8NeU12YLk"
  },
  "stage_points": {
    "C": {
      "x": 0.5,
      "y": 0.5,
      "label": "C — центр"
    },
    "UL": {
      "x": 0.12,
      "y": 0.15,
      "label": "UL — дальний левый"
    },
    "UR": {
      "x": 0.88,
      "y": 0.15,
      "label": "UR — дальний правый"
    },
    "DL": {
      "x": 0.12,
      "y": 0.85,
      "label": "DL — авансцена левый"
    },
    "DR": {
      "x": 0.88,
      "y": 0.85,
      "label": "DR — авансцена правый"
    }
  },
  "techniques": [
    {
      "id": "T1",
      "title": "Скользящий шаг (зазор подола 2–3 см)",
      "summary": "Короткие текучие шаги 35–45 см; подол скользит в 2–3 см от пола."
    },
    {
      "id": "T2",
      "title": "Вращение купола пальцами под 45°",
      "summary": "Стержень катится между пальцами; купол под 45° вперёд-вверх, кисточки в 15–20 см от лица."
    },
    {
      "id": "T3",
      "title": "Бесконтактная корона / ореол",
      "summary": "Дуга купола перед лбом и выше головы на выносе 15–20 см от парика."
    },
    {
      "id": "T4",
      "title": "Щит купола — открытие взгляда",
      "summary": "Купол наклоняется на уровень глаз (15–20 см), затем поднимается на 45°."
    },
    {
      "id": "T5",
      "title": "Складывание замка двумя руками (4–8 счетов)",
      "summary": "Спокойное закрытие зонта двумя руками, без спешки, окно 4–8 счетов."
    },
    {
      "id": "T6",
      "title": "Диагональ закрытым зонтом + облачные рукава",
      "summary": "Закрытый зонт по диагонали 45° на 15–20 см от лица; свободный рукав рисует 云手."
    },
    {
      "id": "T7",
      "title": "Раскрытие купола на осевом повороте",
      "summary": "Раскрытие точно в долю одновременно с поворотом 180°/360° и стоп-кадр на 2 счета."
    }
  ],
  "clips": [
    {
      "id": "clip-01",
      "file": "./clips/clip-01.mp4",
      "title": "База куплета и поворот (связка 2.1)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T2",
        "T7"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he glides in short sliding steps along a gentle arc toward center, spinning the open umbrella slowly between his fingertips, then makes a controlled half turn on the balls of both feet while the tassels fan out in a soft ring and the wide sleeves follow in the air."
    },
    {
      "id": "clip-02",
      "file": "./clips/clip-02.mp4",
      "title": "Щит купола, взгляд и крыло (связка 1.1)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T4",
        "T2",
        "T3"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing at center, the open umbrella first tilts forward like a shield covering the lower half of his face, then lifts slowly back to the 45-degree angle revealing a calm direct gaze; the free left sleeve sweeps out to the side like a wing."
    },
    {
      "id": "clip-03",
      "file": "./clips/clip-03.mp4",
      "title": "Складывание зонта и диагональ (связка 3.1)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T5",
        "T1",
        "T6"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: with both hands in front of his chest he calmly closes the umbrella over a slow count of eight, tassels falling neatly, then holds the closed umbrella on an elegant diagonal pointing up and to the side while sliding forward; the free wide sleeve draws a slow cloud-hands circle."
    },
    {
      "id": "clip-04",
      "file": "./clips/clip-04.mp4",
      "title": "Взрыв раскрытия T7 и финальный щит (связки 4.1A / 4.2)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T7",
        "T2",
        "T4"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: the closed umbrella is held low in front; on the beat he opens the canopy to the 45-degree forward-upward position during a sharp axial turn, tassels and hem flying outward, then freezes in a hero pose for two counts; the free sleeve snaps into a straight line at shoulder height."
    },
    {
      "id": "clip-05",
      "file": "./clips/clip-05.mp4",
      "title": "Выход: протокол А, UL -> C",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T4"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he walks in calm sliding steps from the far left of the frame to center holding the open umbrella tilted forward like a shield, pauses, then raises the canopy to 45 degrees and begins a slow tassel spin."
    },
    {
      "id": "clip-06",
      "file": "./clips/clip-06.mp4",
      "title": "Бесконтактный ореол T3 к UR (связка 2.2)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T3",
        "T1",
        "T2"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: the open spinning umbrella traces a smooth halo arc in front of and above his forehead, never closer than 20 cm to his hair, while he slides diagonally toward the right of the frame; the left sleeve stretches in a long opposite diagonal."
    },
    {
      "id": "clip-07",
      "file": "./clips/clip-07.mp4",
      "title": "Силуэт-крылья спиной (связка 1.2)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T2"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he turns half away from the camera into a back-view silhouette, both arms spread wide so the large white sleeves fill with air like wings, the open umbrella held out to the right side; he then rotates 180 degrees with slow sliding steps while looking over his shoulder."
    },
    {
      "id": "clip-08",
      "file": "./clips/clip-08.mp4",
      "title": "Диагональ и перехват, альтернативный ракурс (связка 2.1)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T2"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: alternate take of the verse movement: a diagonal slide from left to right with the open umbrella rotating steadily at 45 degrees, a smooth hand change of the handle in front of the chest, and the wide sleeves trailing behind the motion."
    },
    {
      "id": "clip-09",
      "file": "./clips/clip-09.mp4",
      "title": "Облачные рукава и сжатие пружины (связка 3.2)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T6",
        "T1"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: the closed umbrella is held low on the right diagonal while both wide white sleeves draw a large figure-eight of cloud hands; at the end he gathers the torso into a left half-profile, palms ready on the handle, chin lifted, coiled like a spring."
    },
    {
      "id": "clip-10",
      "file": "./clips/clip-10.mp4",
      "title": "Высокий припев: двойной поворот и стоп-кадр (связка 4.1B)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T3",
        "T7"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: with the open umbrella at 45 degrees he performs two controlled axial turns with short sliding steps, the halo arc of tassels rising above his head at a safe distance, and ends in a sudden freeze with the free sleeve pulled taut in a horizontal line."
    },
    {
      "id": "clip-11",
      "file": "./clips/clip-11.mp4",
      "title": "Флейта: финальная вуаль купола и поклон (связка 4.2)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T2",
        "T4"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: slow decelerating turn with the open umbrella still spinning softly, a sculptural pause at center, then the canopy lowers slowly forward and down to veil his face at a safe distance while the free hand arcs across his chest; he holds perfectly still, then bows lightly."
    },
    {
      "id": "clip-12",
      "file": "./clips/clip-12.mp4",
      "title": "Технический дрилл: стоп и рукава (T1 + T6)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T6"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: technical drill: three short sliding steps forward with the open umbrella steady at 45 degrees, a hard stop for two counts so the hem and tassels settle, then both wide sleeves draw slow cloud-hands circles, repeating once."
    },
    {
      "id": "clip-13",
      "file": "./clips/clip-13.mp4",
      "title": "Протокол Б: выход из ЗТМ и профильная дуга (00:00–00:11)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T4",
        "T2",
        "T3"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting fading up gently from dim stage twilight, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: he begins motionless at center stage veiled behind the tilted umbrella canopy, softly sets the hanging tassels spinning with his fingers, then turns 45 degrees into right profile lifting the spinning umbrella in a graceful forward-upward arc while his left wide white sleeve flows forward like water."
    },
    {
      "id": "clip-14",
      "file": "./clips/clip-14.mp4",
      "title": "Куплет: симметричная «лунная рамка» и шаг-вуаль (00:30–00:40)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T3",
        "T1",
        "T4"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing at center stage, he traces a smooth contactless halo arc above his forehead with the spinning open umbrella while his left wide white sleeve sweeps underneath in a symmetrical moon-frame arc around his silhouette, then glides one short step right and tilts the canopy rim 20 cm before his lower face."
    },
    {
      "id": "clip-15",
      "file": "./clips/clip-15.mp4",
      "title": "Стоп-кадр припева → жест у сердца на флейте (01:45–02:02)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T7",
        "T2",
        "T4"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting with a subtle lavender-blue rim glow, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: starting from a crisp upright hero freeze at center stage with the open umbrella at 45 degrees in his right hand and left wide white sleeve stretched horizontally at shoulder height, he softens into a calm breath, draws his left hand in a slow lyrical arc across his chest over his heart while the silk tassels spin gently, and holds a serene direct gaze forward."
    },
    {
      "id": "clip-16",
      "file": "./clips/clip-16.mp4",
      "title": "Предприпев: диагональный выход UR → DR с закрытым зонтом (01:01–01:10)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T6"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a closed pale-blue and white fabric Chinese umbrella with hanging silk tassels held cleanly on a 45-degree upward-right diagonal at least 20 cm away from his face and hair. No fan, no sword, no chair, no other props, no other people. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: holding the closed tasseled umbrella as a crisp diagonal line in his right hand, he glides three calm sliding steps diagonally forward from back-right toward front-right while his left wide white sleeve paints two sweeping cloud-hand arcs across the air."
    },
    {
      "id": "clip-17",
      "file": "./clips/clip-17.mp4",
      "title": "Высокий припев 戏腔: внутренние полудуги C → DR → C → DL → C (01:30–01:45)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T1",
        "T2",
        "T3",
        "T7"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: from center stage he glides two short sliding steps diagonally forward-right spinning the 45-degree umbrella in a controlled half-turn, glides smoothly back across center toward front-left tracing a high contactless halo arc above his head, and settles back at center in a poised hero stance."
    },
    {
      "id": "clip-18",
      "file": "./clips/clip-18.mp4",
      "title": "Финал вступления на UL: сбор рукава и вдох перед вокалом (00:21–00:27)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T2",
        "T1"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: from the back-left stage zone he gently turns his torso toward center stage, lowering the spinning open umbrella slightly toward chest-waist height on a 45-degree right diagonal while his left hand gathers the wide white sleeve softly at his solar plexus, taking a calm breath and gazing forward before the first vocal line."
    },
    {
      "id": "clip-19",
      "file": "./clips/clip-19.mp4",
      "title": "Финал куплета на UR: замедление купола перед замком T5 (00:48–00:55)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T2",
        "T5"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing in the back-right stage zone in a 30-degree half-profile to the audience, he gradually slows the rotation of the open tasseled umbrella until the silk tassels settle softly, brings the handle 20 cm in front of his chest, and raises his left hand gracefully toward the runner in calm preparation to furl the canopy."
    },
    {
      "id": "clip-20",
      "file": "./clips/clip-20.mp4",
      "title": "Предприпев на DR: низкая диагональ зонта и высокая дуга рукава (01:10–01:16)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T6"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a closed pale-blue and white fabric Chinese umbrella with hanging silk tassels held cleanly at least 20 cm away from his hem, shoulder, face and hair. No fan, no sword, no chair, no other props, no other people. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: poised near front-right stage in a gentle half-turn, he lowers the closed tasseled umbrella in his right hand into a clean forward-downward diagonal line while his left arm sweeps its wide white silk sleeve in a large slow lyrical arc high above his left shoulder, his chest and gaze following the rising sleeve."
    },
    {
      "id": "clip-21",
      "file": "./clips/clip-21.mp4",
      "title": "Протокол А (финал): открытие взгляда, поклон 15° и уход (02:02–02:05+)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T4",
        "T1",
        "T2"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: holding motionless at center stage behind the softly spinning umbrella canopy for two serene beats, he lowers and shifts the open umbrella slightly to his right at 45 degrees to reveal a composed gaze, performs a dignified 15-degree torso bow toward the audience, and glides calmly toward the right stage exit."
    },
    {
      "id": "clip-22",
      "file": "./clips/clip-22.mp4",
      "title": "Протокол Б (финал): жест у сердца, вуаль купола и уход в ЗТМ (01:57–02:05)",
      "status": "Сгенерирован",
      "duration_sec": 10,
      "techniques": [
        "T2",
        "T4"
      ],
      "veo_prompt": "Static locked-off 16:9 tripod shot, full-body wide framing, no camera movement, no zoom, no cuts. A solo male dancer in a pure white multi-layered Chinese hanfu with very wide flowing white outer sleeves, the hem floating 2-3 cm above a dark stage floor, long straight waist-length black hair worn loose with a white forehead ribbon. He holds exactly ONE prop: a pale-blue and white fabric Chinese umbrella with hanging silk tassels along the canopy edge. No fan, no sword, no chair, no other props, no other people. The umbrella and tassels always stay at least 20 cm away from his face, neck and hair, and the open canopy is tilted at a 45-degree angle forward and upward. Soft cool stage lighting gradually dimming to deep stage twilight at the very end, dark clean background, smooth slow elegant motion, 10 seconds, no text, no subtitles. Action: standing at center stage, his left hand completes a gentle arc across his chest as he slowly lowers the softly spinning open umbrella forward-downward to 20 cm before his face, concealing his silhouette in complete stillness as the stage light softly fades."
    }
  ],
  "segments": [
    {
      "id": "1.1",
      "picture_id": 1,
      "title": "Щит купола → взгляд → крыло",
      "start_sec": 0,
      "end_sec": 15,
      "primary_clip_id": "clip-02",
      "alt_clip_ids": [
        "clip-05",
        "clip-13"
      ],
      "from_point": "C",
      "to_point": "C",
      "techniques": [
        "T4",
        "T2",
        "T3"
      ],
      "umbrella_cue": "Купол открыт под 45° вперёд-вверх, наклон к лицу на 15–20 см, затем подъём и профильная дуга.",
      "sleeve_body_cue": "Левый рукав отведён вниз для баланса; в конце грудь раскрыта, взгляд поверх зала.",
      "counts_label": "00:00–00:15 · 3 восьмёрки",
      "subloops": []
    },
    {
      "id": "1.2",
      "picture_id": 1,
      "title": "Силуэт «крылья» спиной",
      "start_sec": 15,
      "end_sec": 27,
      "primary_clip_id": "clip-07",
      "alt_clip_ids": [
        "clip-18"
      ],
      "from_point": "C",
      "to_point": "UL",
      "techniques": [
        "T1",
        "T2"
      ],
      "umbrella_cue": "Открытый зонт отведён вправо на 15–20 см от плеч и парика, мягкое вращение.",
      "sleeve_body_cue": "Оба рукава широко в линию «крылья», взгляд через левое плечо; к концу разворот к C.",
      "counts_label": "00:15–00:27 · 12 сек",
      "subloops": []
    },
    {
      "id": "2.1",
      "picture_id": 2,
      "title": "База куплета и поворот",
      "start_sec": 27,
      "end_sec": 40,
      "primary_clip_id": "clip-01",
      "alt_clip_ids": [
        "clip-08",
        "clip-14"
      ],
      "from_point": "UL",
      "to_point": "C",
      "techniques": [
        "T1",
        "T2",
        "T7"
      ],
      "umbrella_cue": "Вращение купола под 45°, затем бесконтактная дуга перед собой на 15–20 см.",
      "sleeve_body_cue": "Скользящий шаг (подол 2–3 см), левый рукав по диагонали, полуулыбка.",
      "counts_label": "00:27–00:40 · 13 сек",
      "subloops": []
    },
    {
      "id": "2.2",
      "picture_id": 2,
      "title": "Ореол T3 к UR",
      "start_sec": 40,
      "end_sec": 55,
      "primary_clip_id": "clip-06",
      "alt_clip_ids": [
        "clip-19"
      ],
      "from_point": "C",
      "to_point": "UR",
      "techniques": [
        "T3",
        "T1",
        "T2"
      ],
      "umbrella_cue": "Широкий вынос вращающегося купола вправо-вперёд, замедление и вывод рукояти к груди для T5.",
      "sleeve_body_cue": "Левая рука тянется в противоположную диагональ; в конце полупрофиль 30° к залу.",
      "counts_label": "00:40–00:55 · 15 сек",
      "subloops": []
    },
    {
      "id": "3.1",
      "picture_id": 3,
      "title": "Складывание T5 → диагональ",
      "start_sec": 55,
      "end_sec": 70,
      "primary_clip_id": "clip-03",
      "alt_clip_ids": [
        "clip-16"
      ],
      "from_point": "UR",
      "to_point": "DR",
      "techniques": [
        "T5",
        "T1",
        "T6"
      ],
      "umbrella_cue": "Закрытие зонта двумя руками за 4–8 счетов (15–20 см от корпуса), затем диагональ закрытым зонтом.",
      "sleeve_body_cue": "Плечи опущены, взгляд в зал, не на замок; левый рукав начинает облачные руки.",
      "counts_label": "00:55–01:10 · T5 окно 4–8 счетов",
      "subloops": []
    },
    {
      "id": "3.2",
      "picture_id": 3,
      "title": "Облачные рукава и сжатие пружины",
      "start_sec": 70,
      "end_sec": 83,
      "primary_clip_id": "clip-09",
      "alt_clip_ids": [
        "clip-20"
      ],
      "from_point": "DR",
      "to_point": "C",
      "techniques": [
        "T6",
        "T1"
      ],
      "umbrella_cue": "Закрытый зонт в низкой правой диагонали с контролем замка (15–20 см от подола и плеча).",
      "sleeve_body_cue": "Оба рукава рисуют восьмёрку; в конце полупрофиль и два счёта готовности к взрыву.",
      "counts_label": "01:10–01:23 · 13 сек",
      "subloops": []
    },
    {
      "id": "4.1",
      "picture_id": 4,
      "title": "Взрыв припева 戏腔 и вращения",
      "start_sec": 83,
      "end_sec": 105,
      "primary_clip_id": "clip-04",
      "alt_clip_ids": [
        "clip-10",
        "clip-17"
      ],
      "from_point": "C",
      "to_point": "C",
      "techniques": [
        "T7",
        "T1",
        "T3",
        "T2"
      ],
      "umbrella_cue": "Раскрытие T7 на осевом повороте под 45°, затем вращения и ореол на 15–20 см от парика.",
      "sleeve_body_cue": "Левый рукав резко в диагональ; в конце стоп-кадр, рукав в горизонтальной линии.",
      "counts_label": "01:23–01:45 · 22 сек · подциклы 4.1A / 4.1B",
      "subloops": [
        {
          "id": "4.1A",
          "title": "Взрыв T7",
          "start_sec": 83,
          "end_sec": 94,
          "clip_id": "clip-04"
        },
        {
          "id": "4.1B",
          "title": "Вращения припева и стоп-кадр",
          "start_sec": 94,
          "end_sec": 105,
          "clip_id": "clip-10"
        }
      ]
    },
    {
      "id": "4.2",
      "picture_id": 4,
      "title": "Флейта, финальный щит и поклон",
      "start_sec": 105,
      "end_sec": 125,
      "primary_clip_id": "clip-11",
      "alt_clip_ids": [
        "clip-04",
        "clip-15",
        "clip-21",
        "clip-22"
      ],
      "from_point": "C",
      "to_point": "C",
      "techniques": [
        "T1",
        "T2",
        "T4"
      ],
      "umbrella_cue": "Замедляющийся оборот, затем купол опускается вперёд-вниз на 15–20 см от лица; fade-out 02:02–02:05.",
      "sleeve_body_cue": "Свободная рука дугой к сердцу, затем неподвижно; финальный взгляд в зал и лёгкий поклон.",
      "counts_label": "01:45–02:05 · 20 сек",
      "subloops": []
    }
  ],
  "consolidation_blocks": [
    {
      "id": "pic-1",
      "title": "Картина 1",
      "start_sec": 0,
      "end_sec": 27,
      "segment_ids": [
        "1.1",
        "1.2"
      ]
    },
    {
      "id": "pic-2",
      "title": "Картина 2",
      "start_sec": 27,
      "end_sec": 55,
      "segment_ids": [
        "2.1",
        "2.2"
      ]
    },
    {
      "id": "pic-3",
      "title": "Картина 3",
      "start_sec": 55,
      "end_sec": 83,
      "segment_ids": [
        "3.1",
        "3.2"
      ]
    },
    {
      "id": "pic-4",
      "title": "Картина 4",
      "start_sec": 83,
      "end_sec": 125,
      "segment_ids": [
        "4.1",
        "4.2"
      ]
    },
    {
      "id": "half-1",
      "title": "Половина 1: К1+К2",
      "start_sec": 0,
      "end_sec": 55,
      "segment_ids": [
        "1.1",
        "1.2",
        "2.1",
        "2.2"
      ]
    },
    {
      "id": "half-2",
      "title": "Половина 2: К3+К4",
      "start_sec": 55,
      "end_sec": 125,
      "segment_ids": [
        "3.1",
        "3.2",
        "4.1",
        "4.2"
      ]
    }
  ]
};
