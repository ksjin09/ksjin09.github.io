/* ─────────────────────────────────────────────────────────────
   홈페이지 내용 — 글은 이 파일만 고치면 된다.
   글은 모두 { ko: '한국어', en: 'English' } 짝으로 쓴다. (한 가지만 쓰면 두 언어에 같이 나옴)
   [글자](주소) 라고 쓰면 링크가 된다.

   작품 하나 = works 배열 속 { ... } 한 덩어리.
     id      영문 소문자. 주소 #뒤에 붙어 그 작품의 줄로 바로 간다
     year    연도 (예정이면 upcoming: true)
     title   제목,  alt  작은 글씨로 붙는 다른 이름
     for     편성 ('for ...' 한 줄)
     parts   dur: 길이(분:초), ch: 채널 수 → 그 작품 줄의 선 개수 (여덟까지)
             layout: '15.1' 처럼 쓰면 채널 수 뒤 괄호에 나온다
             설치처럼 길이가 없으면 { loop: true }
     images  images 폴더의 사진. 첫 장이 가장 크게, 글 앞에 나온다. 나머지는 글 뒤에
             under: true 면 링크 밑에 작게 (누르면 크게 열림). 언어마다 그림이 다르면 src: { ko: '...', en: '...' }
     quote   글 맨 위 큰 문장,  body  본문 문단들
     facts   초연·공연·함께한 사람 같은 짧은 정보. 여러 개면 ko: ['하나', '둘'] 처럼 쓰면 줄이 나뉜다
     links   [{ label: {ko, en}, url: 'https://...' }]  — 악보·전시 정보 같은 것. 전체 영상·음원은 걸지 않는다 (발췌만)
     excerpt 페이지 안에서 바로 보고 듣는 발췌. 파일은 media 폴더에. 영상과 소리를 둘 다 넣으려면 [ {...}, {...} ]
             영상 { video: 'media/파일.mp4', note: {ko, en} } → 제목 다음에서 소리 없이 반복, 버튼으로 소리
             음원 { audio: 'media/파일.m4a', note: {ko, en} } → 첫 사진 옆 버튼, 누르면 재생
     ground  그 작품 줄의 바탕색 (사진에서 뽑은 색을 밝게). 글자가 검정이라 밝은 색이어야 읽힌다
     live    사진 대신 이 브라우저에서 움직이는 그림: 'physarum' 점균 · 'trails' 빛의 궤적
   group: 'other' 이면 내 작품 줄들 뒤로 가고 '그 외 작업(외주)'라고 붙는다. 진짜 협업에는 쓰지 않는다.
   collab: true 이면 순서는 그대로 두고 연도 옆에 '협업'이라고만 붙는다. (지금은 LUMA만)
   ───────────────────────────────────────────────────────────── */

window.SITE = {
  name: { ko: '김수진', en: 'Sujin Kim' },
  role: { ko: '전자음악 작곡가 · 사운드 아티스트', en: 'Electronic music composer · sound artist' },

  /* 첫 화면 */
  quote: { ko: '비인간과 인간의 청각적 연결고리', en: 'An auditory link between the nonhuman and the human' },
  /* 작품이 아닌 줄의 바탕색 (작품 · 워크숍은 각자 ground) */
  grounds: { top: '#c4d2de', about: '#b3cb8b', cv: '#d0d6da', contact: '#e6cb55' },

  bio: {
    ko: [
      '김수진은 서울을 기반으로 활동하는 사운드 아티스트이자 전자음악 작곡가로, 동시대 사회적 이슈를 소리로 번역하며 음악적 형식의 경계를 실험하고 현재를 다각도로 조망하는 작업을 한다. 컴퓨터를 활용한 라이브 프로세싱으로 수집한 데이터를 청각화해 음악적 요소로 전환하는 것을 주요 방법론으로 삼고 있으며, 최근에는 각종 센서와 보드를 활용한 피지컬 컴퓨팅으로 자체 악기를 개발해 테크놀로지·음악·인류를 둘러싼 세계의 관계를 탐구하고 있다.',
      '미생물, DNA 시그널, 알고리즘 등 비인간 존재를 단순한 데이터 소스가 아닌 음악의 공동 작곡자로 상정하며, 그들의 생태와 커뮤니케이션 방식을 청각화하는 작업을 지속하고 있다. 시각예술가 박소라와 [어스토피아(Earth-topia)](https://earthtopia.xyz/)라는 이름으로 활동 중이며, 전자음악 단체 RE#SISTER Korea의 멤버이기도 하다.',
      '한국외국어대학교에서 영미문학을 전공한 뒤, 한국예술종합학교 음악원 전문사 과정에서 컴퓨터음악 작곡을 공부했다.',
    ],
    en: [
      'Sujin Kim is a Seoul-based sound artist and electronic music composer who translates contemporary social issues into sound, testing the boundaries of musical form to look at the present from many angles. Her main method is live computer processing: collected data is sonified and turned into musical material. More recently she builds her own instruments through physical computing with sensors and boards, exploring the relationships between technology, music and the human world.',
      'She treats non-human entities (microorganisms, DNA signals, algorithms) not as data sources but as co-composers, and sonifies their ecologies and ways of communicating. She works with visual artist Sora Park as [Earth-topia](https://earthtopia.xyz/) and is a member of the electronic music collective RE#SISTER Korea.',
      'She studied English literature at Hankuk University of Foreign Studies, then computer music composition in the master’s program of the School of Music at the Korea National University of Arts.',
    ],
  },
  tools: {
    ko: 'Max/MSP · SuperCollider · C++ · 피지컬 컴퓨팅 · 필드 레코딩',
    en: 'Max/MSP · SuperCollider · C++ · physical computing · field recording',
  },

  /* ── 작품 ─────────────────────────────────────────────────── */
  works: [
    {
      id: 'pseudo-action-2',
      live: 'physarum',
      ground: '#e6cb55',
      upcoming: true,
      year: { ko: '2026~', en: '2026–' },
      title: { ko: '대필자 part2 (가제)', en: 'Pseudo-action part 2 (working title)' },
      for: 'for performer and physarum AI',
      parts: [{ dur: '10:00', ch: 16, layout: '15.1', approx: true }],
      // 자세한 글은 곡이 나온 뒤에
      body: {
        ko: ['Sonic Nomads에서의 공연을 발전시킨 작품으로, 16채널로 확장했다.'],
        en: ['Developed from the performance at Sonic Nomads and expanded to 16 channels.'],
      },
    },
    {
      id: 'pseudo-action',
      ground: '#a5cbb3',
      year: '2026',
      title: { ko: '대필자', en: 'Pseudo-action' },
      alt: { ko: 'Pseudo-action', en: '대필자' },
      for: 'for physarum algorithm and gamepad',
      parts: [{ dur: '30:00', ch: 2 }],
      images: [
        { src: 'images/pseudo-action-system.jpg', alt: { ko: '연주 중 점균 알고리즘 화면', en: 'The slime-mould algorithm on the performer’s screen' }, credit: { ko: 'System view: 연주 중 점균 알고리즘 화면', en: 'System view: the algorithm on the performer’s screen' } },
      ],
      // 원본 파일은 주최(Sonic Nomads)가 따로 주지 않아서 유튜브 플레이어로 530–562초만 튼다. still 은 틀기 전에 보이는 사진
      excerpt: { youtube: 'GhN3wvHiNbM', from: 530, to: 562, still: 'images/pseudo-action.jpg', alt: { ko: '게임패드와 노트북으로 연주하는 모습', en: 'Performing with a gamepad and laptop' }, note: { ko: '8:50–9:22 · 영상 Sonic Nomads', en: '8:50–9:22 · video by Sonic Nomads' } },
      quote: { ko: '작곡가는 먹이만 놓는다', en: 'The composer only places the food' },
      body: {
        ko: [
          '〈대필자 — Pseudo-action〉는 점균의 움직임을 본뜬 컴퓨터 알고리즘을 게임패드로 연주하는 라이브 일렉트로닉스 작품이다. 점균은 뇌가 없지만 먹이를 찾아 가장 효율적인 길을 만들고, 자신이 지나간 자리에 남긴 흔적을 기억처럼 사용해 같은 곳을 다시 헤매지 않는다. 환경이 바뀌면 몸의 형태를 바꾸어 살아남는다. 나는 이 모습에서 전자음악의 길에 들어서기까지 내가 걸어온 모습을 보았고, 그 닮음을 알고리즘을 통해 작곡 안으로 끌어들였다.',
          '연주자는 소리를 직접 고르지 않는다. 게임패드의 두 스틱으로 먹이가 놓일 위치만 정하면, 그 먹이를 향해 나아가는 수천 개체의 이동 경로가 소리가 어떻게 흘러갈지를 결정한다. 개체들이 모이고 흩어지는 정도는 음색과 소리의 공간 위치를 실시간으로 바꾸고, 연주자는 그 소리를 듣고 다시 먹이를 옮긴다. 발 페달은 알고리즘이 소리를 내는 문턱을 순간적으로 무너뜨려, 정돈된 흐름에 균열을 낸다.',
          '제목 ‘대필자’는 작곡가의 이름으로 발표되지만 곡의 세부를 실제로 써 내려가는 것은 점균 알고리즘이라는 뜻이다. 곡의 큰 틀과 조건은 작곡가가 만들고, 그 안의 구체적인 움직임은 알고리즘이 결정한다. 비인간 존재를 데이터의 출처가 아니라 함께 곡을 쓰는 공동 작곡가로 세우려는 질문에 대한 첫 번째 답이다.',
        ],
        en: [
          'Pseudo-action is a live electronics work in which I play, with a gamepad, a computer algorithm modelled on the movement of slime mould. Slime mould has no brain, yet it finds the most efficient routes to food and uses the trail it leaves as a kind of memory, so it does not wander the same place twice. When its environment changes, it reshapes its body to survive. In this I saw the path that led me to electronic music, and I brought that resemblance into composition through the algorithm.',
          'The performer does not choose sounds directly. With the gamepad’s two sticks I only decide where food is placed; the paths of thousands of agents moving toward it decide how the sound unfolds. How the agents gather and scatter changes timbre and spatial position in real time, and I listen and move the food again. A foot pedal momentarily collapses the thresholds at which the algorithm produces sound, cracking the orderly flow.',
          'The Korean title means ‘ghostwriter’: the piece is released under the composer’s name, but its details are written by the slime-mould algorithm. The composer sets the frame and the conditions; the algorithm decides the movements within them. It is my first answer to the question of how a non-human being can become not a data source but a co-composer.',
        ],
      },
      facts: [
        { k: { ko: '초연', en: 'Premiere' }, v: { ko: '2026.07.31, Cycle 30-004 / Sonic Nomads, 서울', en: '2026.07.31, Cycle 30-004 / Sonic Nomads, Seoul' } },
      ],
    },
    {
      id: 'the-ripple',
      ground: '#bcc1bb',
      year: '2024–2026',
      title: { ko: '파문', en: 'The Ripple' },
      alt: { ko: 'The Ripple', en: '파문' },
      for: 'for augmented snare drum and 2ch tape',
      parts: [{ dur: '7:46', ch: 2 }],
      images: [
        { src: 'images/ripple.jpg', alt: { ko: '제주, 나무 한 그루와 돌담', en: 'A tree and a stone wall, Jeju' } },
        { src: 'images/ripple-geophone.jpg', alt: { ko: '폭낭 뿌리에 지오폰을 꽂고 녹음하는 손', en: 'Recording a hackberry tree through a geophone set in its roots' } },
      ],
      excerpt: { audio: 'media/ripple.m4a', note: { ko: '2:15–3:19', en: '2:15–3:19' } },
      quote: { ko: '역사가 개인의 서사가 될 때', en: 'When history becomes a personal narrative' },
      body: {
        ko: [
          '역사는 기록으로 남지만, 그것이 한 개인의 몸을 통과할 때 비로소 서사가 된다. 이 작품은 직접 겪지 않은 세대가 제주 4·3이라는 역사적 비극과 마주하는 순간 — 그 충격과 슬픔, 무기력과 깨달음이 개인의 내면에 스며드는 과정을 전자음악의 언어로 탐구한다. 재현을 지양하는 대신, 사건이 ‘나’에게 남긴 흔적을 음색 그 자체로 옮긴다.',
          '소리는 4·3으로 파괴된 뒤 끝내 복구되지 않은 ‘잃어버린 마을’ 자리왓·웃동네와, 가장 큰 학살이 있었던 북촌리에서 채집했다. 집이 서 있던 자리에는 늙은 폭낭 한 그루만 남아 있다. 나무가 마을보다 오래 살아남은 것이다. 그 나무 안에 지오폰을 넣어 맨귀로는 닿지 않는 진동을 녹음하고, 그 소리로 RAVE 모델을 학습시켰다. 당시 존재하지 않던 기술로 듣는 일은, 목격하지 않은 역사를 지금의 도구로 듣는 하나의 방식이다. 여기에 제주의 현재 — 파도, 대나무를 스치는 바람, 섬휘파람새 — 가 겹친다.',
          '채집된 소리는 하나의 악기 안에 봉인된다. 해체되고 다시 조립된 스네어 드럼 — 센서와 스피커를 품고 제주의 돌과 조개, 나뭇가지로 연주되는 확장된 몸이다. 막은 두드려지는 대상이 아니라 공명하는 표면이 되고, 특정 지점을 누르면 그 물건을 주운 자리의 소리가 되돌아온다. 이는 비극을 재현하는 음악이 아니라, 비극이 도착한 이후의 시간 — 애도가 시작되는 자리에 관한 음악이다.',
        ],
        en: [
          'History is kept in records, but it becomes narrative only when it passes through one person’s body. This piece explores, in the language of electronic music, the moment when a generation that did not live through it meets the tragedy of Jeju 4·3: how shock and grief, helplessness and realisation seep into one’s inner life. Instead of re-enacting events, it carries the traces they left in me directly into timbre.',
          'The sounds come from Jariwat and Utdongne, ‘lost villages’ destroyed during 4·3 and never rebuilt, and from Bukchon-ri, site of the largest massacre. Where houses once stood, only an old hackberry tree (pongnang) remains; the tree outlived the village. I placed a geophone inside it to record vibrations the bare ear cannot reach, and trained a RAVE model on that sound. Listening through a technology that did not exist then is one way to hear, with today’s tools, a history I did not witness. Over this lies Jeju’s present: waves, wind through bamboo, the Japanese bush warbler.',
          'The sounds are sealed inside one instrument: a snare drum taken apart and rebuilt, an extended body holding sensors and speakers, played with stones, shells and branches from Jeju. The head becomes a surface that resonates rather than one that is struck; pressing certain points returns the sound of the place where each object was found. This is not music that re-enacts a tragedy, but music about the time after it arrives, where mourning begins.',
        ],
      },
      facts: [
        { k: { ko: '초연', en: 'Premiere' }, v: { ko: '2026.09.27, PAYSAGES | COMPOSÉS, 그르노블, 프랑스 — Mention spéciale', en: '2026.09.27, PAYSAGES | COMPOSÉS, Grenoble, France — Mention spéciale' } },
        { k: { ko: '공연', en: 'Performed' }, v: { ko: '2026.12.28–30, REF Resilience Festival, CLAB Studios, 포자, 이탈리아', en: '2026.12.28–30, REF Resilience Festival, CLAB Studios, Foggia, Italy' } },
      ],
    },
    {
      id: 'meta-microbiome-city',
      ground: '#dcaa8c',
      year: '2025',
      title: 'Meta Microbiome City',
      alt: { ko: '메타 마이크로바이옴 시티', en: '' },
      for: 'for 2 LUMAs, 2ch tape and live electronics',
      parts: [{ dur: '4:45', ch: 2 }],
      images: [
        { src: 'images/mmc.jpg', alt: { ko: '두 대의 LUMA를 연주하는 모습', en: 'Playing the two LUMAs' } },
        { src: { ko: 'images/mmc-score-ko.png', en: 'images/mmc-score-en.png' }, under: true, alt: { ko: '〈메타 마이크로바이옴 시티〉 그래픽 스코어. 가운데의 LUMA를 둘러싼 섬들이 길로 이어진 지도', en: 'Graphic score of Meta Microbiome City: a map of islands joined by a road around LUMA at the centre' } },
      ],
      excerpt: { video: 'media/meta-microbiome-city.mp4', note: { ko: '2025.09.25 금천예술공장 · 비주얼 박소라', en: '2025.09.25 Geumcheon Art Factory · visual: Sora Park' } },
      quote: { ko: 'LUMA in year 2300', en: 'LUMA in the year 2300' },
      body: {
        ko: [
          '곡 〈Meta Microbiome City〉는 2024년부터 박소라 작가와 협업한 인터랙티브 사운드 작업 ‘LUMA’를 위한 헌정곡으로 작곡되었다. 본 작품의 모태가 된 LUMA는 2300년 미래의 강원도 메타 마이크로바이옴 시티에서 진화한 가상의 종 ‘알지쿤’을 형상화한 작업이다. 음악적 핵심은 남조류의 일종인 아나베나(Anabaena)의 DNA 염기서열 데이터를 사운드 신호로 치환하는 소니피케이션 기법에 있다. 추출된 생물학적 데이터는 웨이브테이블 합성 방식의 소스로 변형되어 미생물 특유의 유기적인 질감을 가진 음색으로 발화한다.',
          '총 두 대의 LUMA가 동일한 네트워크 환경 내에서 습도와 이산화탄소 레벨 등의 실시간 환경 데이터를 공유하며 서로의 사운드에 유기적인 영향을 미치는 공명 구조를 곡의 전개에 반영하였다. 작품은 총 4막으로 구성된다. 1막 ‘LUMA의 탄생’을 시작으로 2막 ‘LUMA 사회의 형성’, 3막 ‘인간과의 조우’, 그리고 4막 ‘LUMA와 인간의 공생’으로 이어지며 종의 진화와 공존의 서사를 완성한다. 특히 금천예술공장의 의뢰로 제작된 만큼 금천 지역에서 직접 채집한 필드레코딩 소스를 결합하여, 미래적 사변과 현재의 물리적 장소성을 교차시킨다.',
        ],
        en: [
          'Meta Microbiome City was written as a tribute to LUMA, the interactive sound work I have been developing with artist Sora Park since 2024. LUMA embodies the Algaecoon, a fictional species that evolved in Meta Microbiome City, Gangwon-do, in the year 2300. Musically the piece is built on sonification: the DNA sequence of Anabaena, a cyanobacterium, is converted into sound signals. The data become wavetable sources, voiced as timbres with the organic texture of microbes.',
          'Two LUMAs share real-time environmental data such as humidity and CO₂ on one network and influence each other’s sound, and this resonant structure shapes how the piece unfolds. The work has four acts: I. The Birth of LUMA, II. The Forming of LUMA Society, III. Encounter with Humans, IV. Symbiosis of LUMA and Humans, completing a narrative of evolution and coexistence. Commissioned by Geumcheon Art Factory, it also weaves in field recordings made in Geumcheon, crossing future speculation with a present, physical place.',
        ],
      },
      facts: [
        { k: { ko: '공연', en: 'Performed' }, v: { ko: '2025.09.25, 《Crown Shyness》, 금천예술공장, 서울', en: '2025.09.25, Crown Shyness, Geumcheon Art Factory, Seoul' } },
        { k: { ko: '비주얼', en: 'Visual' }, v: { ko: '박소라', en: 'Sora Park' } },
        { k: { ko: '의뢰', en: 'Commission' }, v: { ko: '금천예술공장', en: 'Geumcheon Art Factory' } },
        { k: { ko: '악보', en: 'Score' }, v: { ko: '곡의 네 막을 도시의 지도로 엮은 그래픽 스코어. 왼쪽에서 오른쪽으로 읽지 않으며, 무엇을 먼저 연주할지는 연주자의 재량에 맡긴다.', en: 'A graphic score that weaves the four acts into a map of the city. It is not read from left to right; what to play first is left to the performer.' } },
      ],
      links: [
        { label: { ko: '악보 PDF (한글판)', en: 'Score PDF (Korean)' }, url: 'https://drive.google.com/file/d/1d8gTvJRL6LB7mfOTn1s-5HlgKsF_Tswg/view' },
        { label: { ko: '악보 PDF (영문판)', en: 'Score PDF (English)' }, url: 'https://drive.google.com/file/d/1ikSBd9umfOp9lph3fZKhzgMWgaTfjpYY/view' },
      ],
    },
    {
      id: 'luma',
      collab: true,
      ground: '#bdc67f',
      year: '2025',
      title: 'LUMA',
      alt: { ko: '알지쿤', en: 'the Algaecoon' },
      for: { ko: '인터랙티브 사운드 조각 — 어스토피아 (박소라와 함께)', en: 'interactive sound sculpture — Earth-topia, with Sora Park' },
      parts: [{ loop: true }],
      images: [
        { src: 'images/luma-ddp.jpg', alt: { ko: 'DDP 《Next Hi-Light》 전시 전경', en: 'Installation view, Next Hi-Light, DDP' } },
      ],
      excerpt: { video: 'media/luma.mp4', note: { ko: 'LUMA 연주 기록, 2024', en: 'Playing LUMA, 2024' } },
      body: {
        ko: [
          '〈LUMA in Meta Microbiome City〉는 2300년의 미래를 배경으로 인간, 자연, 그리고 기술이 조화를 이루는 새로운 생태계를 탐구하는 작업이다. 이 프로젝트의 중심에는 시아노박테리아에서 진화한 생명체 루마(LUMA)가 있으며, 환경 변화에 따라 소리를 변화시키며 인간과 교감하는 존재로 설정되었다.',
          '작품은 조도, 습도, CO2 센서를 활용하여 실시간으로 환경 데이터를 감지하고, 이를 기반으로 소리를 생성하는 인터랙티브 악기 시스템을 포함한다. 두 개의 악기가 서로 공명하도록 설계되었으며, SuperCollider와 Bela를 활용해 공진 기반 필터링과 신경망 기반 즉흥 연주를 실험한다. 또한 DNA 염기서열을 음악으로 변환하는 기법을 적용하여 자연의 구조를 사운드로 표현한다. 이를 통해 관객은 루마(LUMA)와 교감하며, 기후 위기 이후 펼쳐질 새로운 생태계를 상상하고, 인간과 자연의 공생에 대한 의미를 다시금 되새기게 된다.',
        ],
        en: [
          'LUMA in Meta Microbiome City is set in the year 2300 and explores a new ecosystem in which humans, nature and technology live in balance. At its centre is LUMA, a creature evolved from cyanobacteria, imagined as a being that changes its sound with its surroundings and communicates with people.',
          'The work includes an interactive instrument system that senses light, humidity and CO₂ in real time and generates sound from that data. Two instruments are designed to resonate with each other, experimenting with resonance-based filtering and neural-network improvisation in SuperCollider and on Bela. DNA sequences are also translated into music to express the structures of nature in sound. Through LUMA, visitors imagine the ecosystem that might unfold after the climate crisis and reconsider what coexistence between humans and nature could mean.',
        ],
      },
      facts: [
        { k: { ko: '전시', en: 'Shown' }, v: { ko: ['2024 《Vita Formatio》, Plask, 서울', '2025.06.12–14 Sónar+D, 바르셀로나', '2025.12–2026.03.01 《Next Hi-Light》, DDP 뮤지엄, 서울', '2026.04.24–25 City Sonic x Planned Accidents, 윈드밀, 서울'], en: ['2024 Vita Formatio, Plask, Seoul', '2025.06.12–14 Sónar+D, Barcelona', '2025.12–2026.03.01 Next Hi-Light, DDP Museum, Seoul', '2026.04.24–25 City Sonic x Planned Accidents, Windmill, Seoul'] } },
        { k: { ko: '역할', en: 'Role' }, v: { ko: '프로젝트 총괄 기획, 시스템 아키텍처 및 인터랙션 설계, 사운드 알고리즘 프로그래밍(Max/MSP, C++, SuperCollider), 임베디드 회로 설계(Bela), 사운드 디자인', en: 'concept and direction, system architecture and interaction design, sound algorithms (Max/MSP, C++, SuperCollider), embedded circuits (Bela), sound design' } },
      ],
      links: [{ label: { ko: '어스토피아', en: 'Earth-topia' }, url: 'https://earthtopia.xyz/' }],
    },
    {
      id: 'each-and-all',
      ground: '#dcc6a2',
      year: '2020 · 2024',
      title: 'Each and All',
      alt: 'Part 1–2',
      for: 'for soprano and 4ch live electronics · for 2ch tape',
      parts: [
        { dur: '10:48', ch: 4, label: 'Part 1' },
        { dur: '6:38', ch: 2, label: 'Part 2' },
      ],
      images: [
        { src: 'images/hero-each.jpg', alt: { ko: 'Part 1 악보', en: 'Score of Part 1' } },
      ],
      excerpt: [
        { video: 'media/each-and-all.mp4', note: { ko: '9:24–9:56 · Part 1, 소프라노 장은수', en: '9:24–9:56 · Part 1, soprano Eunsoo Jang' } },
        { audio: 'media/each-and-all-part2.m4a', note: { ko: 'Part 2 · 3:17–4:28', en: 'Part 2 · 3:17–4:28' } },
      ],
      quote: { ko: '자연이라는 집단', en: 'The collective called nature' },
      body: {
        ko: [
          '에머슨의 시를 바탕으로 개인과 집단의 관계를 다루는 곡으로, 2020년에 작곡·연주된 Part 1은 소프라노를 위한 라이브 일렉트로닉스 작품이며, Part 2는 Part 1에서 생성된 소프라노 목소리를 재료로 만든 테이프 작품이다.',
          '집단지성을 거부하고 개인을 추구하더라도 인간은 결국 자연이라는 더 큰 집단에 속한 개체라는 관점에서 출발한 작품이다. Part 1은 소수(prime number)를 개인, 소수의 곱을 집단으로 보고 숫자 알고리즘으로 멜로디와 리듬을 구성했다.',
          'Part 2는 그 연장선에서 판소리의 고수와 가창자의 역할 관계에서 영감을 받아 작곡에 적용한 작품이다.',
        ],
        en: [
          'Based on Emerson’s poem, this piece deals with the relationship between the individual and the collective. Part 1, composed and performed in 2020, is a live electronics work for soprano; Part 2 is a tape piece made from the soprano voice generated in Part 1.',
          'It starts from the view that even if one rejects collective intelligence and pursues the individual, a human being still belongs to a larger collective called nature. In Part 1, prime numbers stand for individuals and their products for collectives, and a numerical algorithm builds the melody and rhythm.',
          'Part 2 extends this, applying to the composition the relationship between the drummer (gosu) and the singer in pansori.',
        ],
      },
      facts: [
        { k: { ko: '소프라노', en: 'Soprano' }, v: { ko: '장은수 (Part 1)', en: 'Eunsoo Jang (Part 1)' } },
        { k: { ko: '공연', en: 'Performed' }, v: { ko: 'Part 1 — 2020, 한국예술종합학교 이강숙홀 · Part 2 — 2025.09.07, Festival Supersonique, 마르세유', en: 'Part 1 — 2020, Lee Kang Sook Hall, K-Arts · Part 2 — 2025.09.07, Festival Supersonique, Marseille' } },
      ],
    },
    {
      id: 're-construction',
      ground: '#c3b4da',
      year: '2022',
      title: { ko: 'Re-Construction Pt.2 for Impulse — 그림자 놀이', en: 'Re-Construction Pt.2 for Impulse — Shadow Play' },
      for: 'for 4 DIY light controllers, 4ch tape and live performance',
      parts: [{ dur: '10:00', ch: 4 }],
      images: [{ src: 'images/reconstruction.jpg', alt: { ko: '라이트 컨트롤러와 연주 화면', en: 'Light controllers and the performance screen' } }],
      excerpt: { video: 'media/re-construction.mp4', note: { ko: '7:34–8:07', en: '7:34–8:07' } },
      quote: 'Nature and Environment',
      body: {
        ko: [
          '〈Re-Construction Pt.2 for Impulse: 그림자 놀이〉는 연작 Re-Construction의 두 번째 작품으로, 버섯과 빛에 주목한다. (첫 번째 작품은 건설 현장을 다룬 오디오비주얼 작품이다.)',
          '버섯의 네트워크 구조는 인간 사회와 닮아 있으며, 각기 다른 형태는 개개인의 모습과 유사하다. 이에 착안해 버섯에 인간성을 대입한 음악을 만들고자 했다.',
          '버섯의 음성 주광성에서 영감을 받아 4개의 라이트 컨트롤러를 제작하고, DNA 구조를 소리 합성의 요소로 활용했다. 또한 조도 센서를 통해 그림자에 따라 소리와 3D 프린팅된 버섯 조명의 색과 밝기가 변화하도록 구성했다.',
        ],
        en: [
          'Re-Construction Pt.2 for Impulse: Shadow Play is the second piece in the Re-Construction series and turns to mushrooms and light. (The first is an audiovisual work about construction sites.)',
          'The network of mushrooms resembles human society, and their varied forms resemble individual people, so I set out to make music that projects humanity onto mushrooms.',
          'Inspired by the negative phototropism of mushrooms, I built four light controllers and used DNA structure as an element of sound synthesis. Light sensors make the sound, and the colour and brightness of 3D-printed mushroom lamps, change with the shadows cast on them.',
        ],
      },
      facts: [
        { k: { ko: '초연', en: 'Premiere' }, v: { ko: '2022.06, 한국예술종합학교 이강숙홀', en: '2022.06, Lee Kang Sook Hall, K-Arts' } },
        { k: { ko: '전시', en: 'Shown' }, v: { ko: '2022.09.30–10.03 《ZER01NE》, 서울 — Light-Based Instrument, Wow Collective 멤버로 참여', en: '2022.09.30–10.03 ZER01NE, Seoul — Light-Based Instrument, shown as a member of Wow Collective' } },
      ],
    },
    {
      id: 'the-debris',
      ground: '#a3bbdf',
      year: '2022',
      title: { ko: '잔해들', en: 'The Debris' },
      alt: { ko: 'The Debris', en: '잔해들' },
      for: 'for 2ch fixed audiovisual',
      parts: [{ dur: '3:02', ch: 2 }],
      excerpt: { video: 'media/the-debris.mp4', note: { ko: '0:30–1:03', en: '0:30–1:03' } },
      quote: { ko: '오래된 것들을 위한 장송곡', en: 'A funeral march for old things' },
      body: {
        ko: [
          '곡 〈잔해들〉은 서울 이문동에 거주하던 시기, 무수한 재건축 현장을 마주하며 느낀 감정을 담은 일종의 장송곡이다. 모든 사운드 소스는 재건축 공사 현장의 소음만으로 구성되어 있으며, 사라져가는 것들을 애도하는 마음으로 작곡한 오디오비주얼 작품이다.',
          '비주얼은 서울의 또 다른 노후 아파트를 촬영한 영상으로, 한국 특유의 건축·재건축 행태 속에서 언젠가는 철거될 수밖에 없는 미래를 암시한다. 작업 전체는 ‘소리로 재건축을 다시 짓는다’는 개념 아래 구성되었다.',
        ],
        en: [
          'The Debris is a kind of funeral march, holding what I felt while living in Imun-dong, Seoul, surrounded by one redevelopment site after another. Every sound comes from the noise of demolition and reconstruction; I made this audiovisual work to mourn what is disappearing.',
          'The images were filmed at another ageing apartment block in Seoul, hinting at a future in which it too will be torn down in Korea’s cycle of building and rebuilding. The whole work rests on the idea of rebuilding the redevelopment with sound.',
        ],
      },
      facts: [
        { k: { ko: '발표', en: 'Presented' }, v: { ko: '2022, 〈RE#SISTER X HAPPY ACCIDENTS: Textural Patterns〉, 로테르담', en: '2022, RE#SISTER X HAPPY ACCIDENTS: Textural Patterns, Rotterdam' } },
      ],
    },
    {
      id: 'mul',
      ground: '#e2aa9c',
      year: '2021–2022',
      title: { ko: '물 (物, 水)', en: 'Mul (物, 水)' },
      for: 'for percussion and 4ch live electronics',
      parts: [{ dur: '16:54', ch: 4 }],
      images: [
        { src: 'images/hero-mul.jpg', alt: { ko: '심벌 가장자리를 활로 켜는 손', en: 'A hand bowing the edge of a cymbal' } },
        { src: 'images/mul.jpg', alt: { ko: '타악 연주 장면', en: 'Percussion in performance' } },
      ],
      excerpt: { video: 'media/mul.mp4', note: { ko: '6:30–7:06', en: '6:30–7:06' } },
      quote: { ko: '물(物)에서 물(水)로', en: 'From matter (物) to water (水)' },
      body: {
        ko: [
          '물(水)은 고정된 형태가 없으며, 그것이 담고 있는 물질(物)에 따라 변한다. 작품은 이러한 물(水)과 또 다른 물(物) 사이의 유동적인 관계를 탐구하며, 물의 고요하면서도 심오한 본성을 표현하기 위해 금속 악기를 활로 연주하는 기법을 모티브로 사용하였다.',
          '작품은 또한 물이 아래로 흐르는 모습을 구조적인 즉흥 연주를 통해 반영하며, 물의 형태가 자연스럽게 변화하는 과정을 나타낸다.',
          '물이 다양한 물(物)과 만날 때, 그것은 변형되고 결국은 어떠한 물(物)에도 갇히지 않는 바다의 일부가 된다. 이러한 지점은 전자 음악과 퍼커션 연주의 만남으로 표현된다.',
        ],
        en: [
          'Water (水) has no fixed form; it changes with the matter (物) that holds it. The piece explores this fluid relationship between water and matter, taking as its motif the technique of bowing metal instruments to express the still yet profound nature of water.',
          'Through structured improvisation it also reflects water flowing downward, showing how its form changes naturally.',
          'When water meets different kinds of matter it is transformed, and in the end it becomes part of a sea that no vessel can hold. This is expressed through the meeting of electronic music and percussion.',
        ],
      },
      facts: [
        { k: { ko: '타악', en: 'Percussion' }, v: { ko: '민경빈', en: 'Kyung Bin Min' } },
        { k: { ko: '공연', en: 'Performed' }, v: { ko: '2021, 2022, 한국예술종합학교 이강숙홀', en: '2021 and 2022, Lee Kang Sook Hall, K-Arts' } },
      ],
    },
    {
      id: 'phos',
      excerpt: { video: 'media/phos.mp4', note: { ko: '2:24–2:56', en: '2:24–2:56' } },
      ground: '#f0e29a',
      year: '2020',
      title: { ko: '燐: Phos(빛) 그리고 phorus(운반자)', en: '燐: Phos (light) and phorus (bearer)' },
      for: 'for hands and 4ch interactive audiovisual live',
      parts: [{ ch: 4 }],
    },
    {
      id: 'freq-hierarchy',
      ground: '#c6c8ca',
      year: '2019–2022',
      title: 'freq.hierarchy(NONrandom, $1)',
      for: 'for 4ch tape',
      parts: [{ dur: '6:14', ch: 4 }],
      images: [{ src: 'images/freq.jpg', alt: { ko: '컨트롤러를 만지는 손과 노트북', en: 'Hands on a controller, with a laptop' } }],
      excerpt: { audio: 'media/freq-hierarchy.m4a', note: { ko: '5:06–6:10', en: '5:06–6:10' } },
      quote: 'I Have a Dream',
      body: {
        ko: [
          '곡 〈freq.hierarchy(NONrandom,$1)〉은 마틴 루터 킹의 유명한 연설인 “I have a dream”을 분석한 데이터를 바탕으로 작곡한 전자음악곡이다.',
          '해당 연설에서 가장 많이 나오는 단어들과 각각의 음절, 음소를 분리한 후 스펙트럼 분석을 통한 데이터들을 바탕으로 작곡한 곡으로, 인종적 차별 문제뿐만 아니라 동시대에 일어나고 있는 각종 차별 문제에 대해 음악적으로 이야기하고자 하는 정서적이고 사회적인 측면은 물론, 음악적 요소로서 인간의 음성에 집중하고자 하는 곡이다.',
        ],
        en: [
          'freq.hierarchy(NONrandom,$1) is an electronic piece composed from an analysis of Martin Luther King Jr.’s speech “I Have a Dream”.',
          'I isolated the most frequent words in the speech, separated their syllables and phonemes, and composed from the data gained through spectral analysis. Beyond the emotional and social aim of speaking musically about racial discrimination and the many forms of discrimination today, the piece focuses on the human voice as musical material.',
        ],
      },
      facts: [
        { k: { ko: '공연', en: 'Performed' }, v: { ko: '2019 한국예술종합학교 이강숙홀 · ATM 2019 · Seoul New Music Festival 2022 · 브레멘 국립음대 전자음악 콘서트 · Espacios Sonoros · 대구국제컴퓨터음악제', en: '2019 Lee Kang Sook Hall, K-Arts · ATM 2019 · Seoul New Music Festival 2022 · Hochschule für Künste Bremen · Espacios Sonoros · Daegu International Computer Music Festival' } },
      ],
    },
    {
      id: 'circular',
      ground: '#e6e7e8',
      year: '2019',
      title: 'Circular-point, line and plane',
      for: 'for 4ch tape and audiovisual live',
      parts: [{ dur: '11:21', ch: 4 }],
      images: [
        { src: 'images/circular.jpg', alt: { ko: '점으로 이루어진 구', en: 'A sphere made of points' } },
      ],
      excerpt: { video: 'media/circular.mp4', note: { ko: '3:28–4:00', en: '3:28–4:00' } },
      quote: { ko: '단순함의 미학', en: 'The aesthetics of simplicity' },
      body: {
        ko: [
          '음악이 곧 어떤 소리들을 어떻게 결합하는 것인지에 관한 것이라면 소리는 어떻게 만들어야 할까라는 아주 기본적인 질문에서 출발한 곡이다.',
          '소리의 가장 기본적인 파형인 사인파(sine wave)를 최대한 활용해 만든 곡으로, 초심으로 돌아가고자 하는 작곡가의 의도도 담겨 있다. 마찬가지로 그래픽적인 요소 또한 가장 기본 단위인 점, 선, 면(point, line, plane) 세 부분으로 나누었으며 색깔 또한 흑백으로만 구성하여, 단순하지만 기본적인 것이 어떻게 음악과 영상에 녹아 있는지 알 수 있도록 하였다.',
        ],
        en: [
          'This piece starts from a very basic question: if music is about which sounds are combined and how, how should a sound be made?',
          'It makes the fullest use of the sine wave, the most basic waveform, and carries my wish to return to first principles. Likewise, the graphics are divided into three parts, point, line and plane, the most basic visual units, and use only black and white, so that one can see how simple, fundamental elements live within both music and image.',
        ],
      },
      facts: [
        { k: { ko: '공연', en: 'Performed' }, v: { ko: '2019 한국예술종합학교 이강숙홀 초연 · 2020 NYCEMF, SICMF · 2021 ICMC, Festival Futura', en: '2019 premiere, Lee Kang Sook Hall, K-Arts · 2020 NYCEMF, SICMF · 2021 ICMC, Festival Futura' } },
      ],
    },

    /* ── 그 외 작업(외주) ── */
    {
      id: 'a-fist',
      ground: '#93a1d8',
      group: 'other',
      year: '2023',
      title: { ko: 'a fist is a fist is a fist — performance 1: 응결', en: 'a fist is a fist is a fist — performance 1: Condensation' },
      for: { ko: '작곡 · 사운드 · 음악감독 · 연주 — 루 킴 기획', en: 'composition, sound, music direction, performance — conceived by Ru Kim' },
      parts: [{ dur: '45:06' }],
      images: [
        { src: 'images/a-fist.jpg', alt: { ko: '빛줄기 아래 유리 바닥 위의 두 무용수', en: 'Two dancers on the glass floor under a beam of light' } },
        { src: 'images/a-fist-mail.jpg', alt: { ko: '사슬 천을 팔에 걸친 무용수', en: 'A dancer with chain-mail fabric draped over one arm' } },
        { src: 'images/a-fist-stand.jpg', alt: { ko: '물구나무 선 무용수 옆, 유리 바닥에 비친 흰 조형물', en: 'A dancer upside down, the white sculpture reflected in the glass floor' } },
        { src: 'images/a-fist-floor.jpg', alt: { ko: '유리 바닥 위에서 엉켜 움직이는 두 무용수', en: 'Two dancers entangled on the glass floor' }, credit: { ko: '영상 스틸: 루 킴', en: 'Video stills: Ru Kim' } },
      ],
      excerpt: { video: 'media/a-fist.mp4', note: { ko: '14:01–14:47 · 영상 루 킴', en: '14:01–14:47 · video by Ru Kim' } },
      body: {
        ko: ['루 킴(Ru Kim) 작가가 기획한 다원예술작품에 작곡과 사운드, 전체 음악감독 및 연주자로 참여했다. 무용과 음악, 전시가 합쳐진 퍼포먼스로 기획되었으며, 음악 또한 라이브로 연주되었다. 작곡 과정과 연주 당시 각기 다른 소리가 나는 세 개의 유리 그릇을 제작하고 물을 담아 센서와 DIY 말렛 등으로 실시간 연주했다.'],
        en: ['I took part in a multidisciplinary work conceived by artist Ru Kim as composer, sound designer, music director and performer. Planned as a performance combining dance, music and exhibition, the music was also played live. For the composition and the performance I made three glass bowls, each with a different sound, filled them with water, and played them in real time with sensors and DIY mallets.'],
      },
      facts: [
        { k: { ko: '공연', en: 'Performed' }, v: { ko: '2023.09.02–03, 보안여관, 서울', en: '2023.09.02–03, Artspace Boan, Seoul' } },
      ],
      links: [{ label: { ko: '자세히', en: 'More' }, url: 'https://ru-kim.com/Condensation-2023' }],
    },
    {
      id: 'tuning-the-ears',
      ground: '#a9c6c0',
      group: 'other',
      year: '2023',
      title: { ko: '귀맞춤 — 원우리 작품의 컨트롤러', en: 'Tuning the Ears — controllers for Wonwoori' },
      for: { ko: '피지컬 컴퓨팅 · 하드웨어 설계 · 코딩', en: 'physical computing, hardware design, coding' },
      images: [
        { src: 'images/tuning-ears.jpg', alt: { ko: '컨트롤러에 손을 얹고 듣는 관객', en: 'Visitors listening with their hands on the controllers' } },
        { src: 'images/tuning-ears-room.jpg', alt: { ko: '세화미술관 〈귀맞춤〉 전시 전경, 받침대 위의 컨트롤러', en: 'Installation view of Tuning the Ears, Sehwa Museum of Art, with the controllers on plinths' }, credit: { ko: '세화미술관 〈귀맞춤〉, 2023', en: 'Tuning the Ears, Sehwa Museum of Art, 2023' } },
      ],
      body: {
        ko: [
          '세화미술관 〈귀맞춤〉은 ‘논알고리즘 챌린지’의 첫 번째 전시로, 인간 고유의 감각인 청각에 관한 사유를 주제로 삼았다. 전형산, 이원우(원우리), 배인숙 작가가 참여했으며, 이원우 작가의 작품 〈음정응답〉과 〈주파수 응답〉을 위한 미디 컨트롤러 제작 전반 — 설계와 코딩을 포함한 — 에 참여했다.',
          '두 종류, 여덟 개의 컨트롤러를 만들었다. 하나는 스피커와 버튼 두 개로 주파수 대역을 조절해 직접 귀를 대고 듣는 형태였고, 다른 하나는 두 개의 노브와 OLED 스크린이 달려 주파수 조절 과정을 눈으로 확인할 수 있는 형태였다.',
        ],
        en: [
          'Tuning the Ears at Sehwa Museum of Art was the first exhibition of the Non-Algorithm Challenge, taking as its theme the human senses, above all hearing. Jun Hyoung San, Lee Wonwoo (Wonwoori) and Bae Insook took part, and I made the MIDI controllers for Lee Wonwoo’s works Pitch Response and Frequency Response, from design to coding.',
          'I built eight controllers of two kinds. One had a speaker and two buttons for adjusting a frequency band and was heard by putting one’s ear against it; the other had two knobs and an OLED screen so the frequency adjustment could be followed visually.',
        ],
      },
      facts: [
        { k: { ko: '전시', en: 'Shown' }, v: { ko: '2023.10.18–11.26, 세화미술관, 서울', en: '2023.10.18–11.26, Sehwa Museum of Art, Seoul' } },
      ],
      links: [{ label: { ko: '전시 정보', en: 'Exhibition' }, url: 'https://sehwamuseum.org/exhibition/%ea%b7%80%eb%a7%9e%ec%b6%a4/' }],
    },

  ],

  /* ── 워크숍 ───────────────────────────────────────────────── */
  workshops: [
    {
      id: 'city-walker',
      ground: '#d3a3c9',
      year: '2026.11',
      title: { ko: '도시 산책자의 N페이지', en: 'N Pages of the City Walker' },
      place: { ko: '바름책방, 원주', en: 'Bareum Bookshop, Wonju' },
      body: {
        ko: [
          '재개발 지역인 원주 구도심을 걸으며 선·색·소리·글로 도시를 채집하고, 각자 한 권의 ZINE으로 묶은 워크숍의 소리 파트를 맡았다.',
          '참여자들은 골목 한 자리에서 움직이지 않고 1–3분을 녹음한 뒤, 헤드폰으로 다시 들으며 소리가 바뀐 순간(사건)을 찾았다. 사건이 담기도록 1분을 골라 ‘등장·사건·여운’ 세 문장의 서사로 썼고, 그 1분들은 아카이브 웹에서 이어 들을 수 있다.',
        ],
        en: [
          'I led the sound part of a workshop that walked Wonju’s old downtown, a redevelopment area, collecting the city through line, colour, sound and writing, with each participant binding their own zine.',
          'Participants stood still at one spot in an alley and recorded one to three minutes, then listened back on headphones to find the moment the sound changed — the event. Choosing a minute that holds the event, they wrote it as a three-sentence narrative of entrance, event and afterglow; the minutes can be heard one after another on the archive site.',
        ],
      },
      images: [
        { src: 'images/ws-city-poster.jpg', alt: { ko: '〈도시 산책자의 N페이지〉 포스터', en: 'Poster for N Pages of the City Walker' } },
        { src: 'images/ws-city-walk.jpg', alt: { ko: '비 오는 구도심 골목을 걷는 참여자의 뒷모습', en: 'A participant walking an alley of the old downtown in the rain, seen from behind' } },
        { src: 'images/ws-city-desk.jpg', alt: { ko: '녹음기와 헤드폰 옆에서 골목을 그리는 손', en: 'Hands drawing an alley beside a recorder and headphones' } },
      ],
      facts: [{ k: { ko: '함께', en: 'With' }, v: { ko: '예술로 2026 (한국예술인복지재단)', en: 'Yesullo 2026 (Korean Artists Welfare Foundation)' } }],
      links: [{ label: { ko: '아카이브 웹', en: 'Archive' }, url: 'https://wonju-npage.github.io/' }],
    },
    {
      id: 'forest-walker',
      ground: '#a7c188',
      year: '2026.10',
      title: { ko: '숲속 산책자의 N페이지', en: 'N Pages of the Forest Walker' },
      place: { ko: '치악산, 원주', en: 'Chiaksan, Wonju' },
      body: {
        ko: ['숲에서 녹음한 소리 세 개를 과거·현재·미래의 서사로 엮어 웹 도구로 이어 붙인 사운드 워크숍.'],
        en: ['A sound workshop in which three sounds recorded in the forest were arranged as a past–present–future narrative and joined with a web tool.'],
      },
      images: [
        { src: 'images/ws-forest-poster.jpg', alt: { ko: '〈숲속 산책자의 N페이지〉 포스터', en: 'Poster for N Pages of the Forest Walker' } },
        { src: 'images/ws-forest-walk.jpg', alt: { ko: '치악산 숲길을 걷는 참여자의 뒷모습', en: 'A participant walking a forest path on Chiaksan, seen from behind' } },
        { src: 'images/ws-forest-listen.jpg', alt: { ko: '숲에서 휴대폰을 들어 소리를 녹음하는 참여자', en: 'A participant holding up a phone to record in the forest' } },
      ],
      facts: [{ k: { ko: '함께', en: 'With' }, v: { ko: '예술로 2026 (한국예술인복지재단)', en: 'Yesullo 2026 (Korean Artists Welfare Foundation)' } }],
    },
    {
      id: 'listening-session',
      ground: '#b6cad6',
      year: '2026.10',
      title: 'Listening Session',
      place: { ko: '《Grounding》, 해프닝, 서울', en: 'Grounding, Happening, Seoul' },
      body: {
        ko: [
          '1950년대 파리·쾰른·밀라노·뉴욕에 처음 문을 연 전자음악 스튜디오들이 ‘무엇이 음악으로 들릴 수 있는가’를 어떻게 바꿔놓았는지, 설명보다 직접 해보면서 따라가는 듣기 워크숍.',
          'La Monte Young의 〈Composition 1960 #7〉을 함께 연주하고 각자 들은 것을 나누는 데서 시작해, 참가자의 목소리로 Alvin Lucier의 〈I Am Sitting in a Room〉을 그 방에서 연주하며 공간의 울림을 쌓는다. Laurie Spiegel, Yasunao Tone, Jacob Kirkegaard, Holly Herndon의 네 작품으로 네 가지 기계를 들은 뒤, 같은 질문을 지금에게 던진다. 오늘의 스튜디오는 무엇을 바꾸고 있을까.',
        ],
        en: [
          'A listening workshop that follows, by doing rather than by explanation, how the first electronic music studios of the 1950s — Paris, Cologne, Milan and New York — changed what could be heard as music.',
          'It opens with performing La Monte Young’s Composition 1960 #7 together and sharing what each person heard, then builds the room’s resonance from a participant’s voice in a live performance of Alvin Lucier’s I Am Sitting in a Room. After four pieces for four kinds of machine — Laurie Spiegel, Yasunao Tone, Jacob Kirkegaard and Holly Herndon — it turns the same question on the present: what is today’s studio changing?',
        ],
      },
      facts: [{ k: { ko: '함께', en: 'With' }, v: 'RE#SISTER Korea × Irene de Boer × Happening' }],
      links: [{ label: { ko: '프로그램 소개 (RE#SISTER Korea)', en: 'Program page (RE#SISTER Korea)' }, url: { ko: 'https://resisterkorea.github.io/grounding2026/ko/programs/listening-session.html', en: 'https://resisterkorea.github.io/grounding2026/programs/listening-session.html' } }],
    },
    {
      id: 'gwanak',
      ground: '#e5b886',
      year: '2026.7–9',
      title: { ko: '새삶스런 예술 전파사', en: 'Sound workshop series' },
      place: { ko: '관악문화재단, 서울', en: 'Gwanak Cultural Foundation, Seoul' },
      body: {
        ko: [
          '사운드 워크숍 강사. 메이키메이키의 펌웨어를 고쳐, 닿았다/안 닿았다 대신 ‘얼마나 닿았는지’를 연속값으로 읽는 접촉 악기를 만들었다. 흑연 선처럼 저항이 높은 재료일수록 중간값이 살아나, 연필의 진하기가 곧 셈여림이 된다.',
          '결과 전시: 싱글벙글교육센터, 샤로수길 — 공동 작업 9개 접점(스피커)과 개인 작업 6개 접점(헤드폰).',
        ],
        en: [
          'Workshop instructor. Makey Makey firmware was modified to read not just touch or no touch but how much contact there is, as a continuous value. High-resistance materials such as pencil graphite keep the middle values alive, so the darkness of a pencil line becomes dynamics.',
          'Shown at Singgeulbeonggeul Education Center, Syarosu-gil, as nine shared contacts on speakers and six individual contacts on headphones.',
        ],
      },
      images: [
        { src: 'images/ws-gwanak-listen.jpg', alt: { ko: '숲에서 헤드폰을 끼고 녹음기를 든 참여자의 뒷모습', en: 'A participant in headphones holding a recorder in the forest, seen from behind' }, credit: { ko: '영상 스틸: 관악문화재단TV', en: 'Video still: Gwanak Cultural Foundation' } },
        { src: 'images/ws-gwanak-tree.jpg', alt: { ko: '나무줄기에 녹음 장비를 대고 있는 손', en: 'A hand holding recording equipment against a tree trunk' }, credit: { ko: '영상 스틸: 관악문화재단TV', en: 'Video still: Gwanak Cultural Foundation' } },
        { src: 'images/ws-gwanak-edit.jpg', alt: { ko: '이어폰을 끼고 녹음한 소리를 화면에서 편집하는 참여자', en: 'A participant with earphones editing recorded sounds on screen' }, credit: { ko: '영상 스틸: 관악문화재단TV', en: 'Video still: Gwanak Cultural Foundation' } },
      ],
      links: [{ label: { ko: '프로그램 영상 (강사 인터뷰)', en: 'Program video (instructor interview)' }, url: 'https://youtu.be/FbeNtdzPSI0?t=133' }],
    },
  ],

  /* ── 이력 ── tag: 'rs' = RE#SISTER Korea 멤버로, 'et' = 어스토피아 이름으로 */
  cv: [
    {
      head: { ko: '학력', en: 'Education' },
      items: [
        { y: '2022', ko: '한국예술종합학교 음악원 전문사, 컴퓨터음악 작곡', en: 'M.A. Computer Music Composition, School of Music, Korea National University of Arts' },
        { y: '2012', ko: '한국외국어대학교, 영미문학', en: 'B.A. English Literature, Hankuk University of Foreign Studies' },
        { y: '2007', ko: '서울재즈아카데미, 영화음악 작곡', en: 'Film Scoring, Seoul Jazz Academy' },
      ],
    },
    {
      head: { ko: '공연 및 선정', en: 'Performances and selections' },
      items: [
        { y: '2026', ko: 'REF Resilience Festival / CLAB Studios, 포자, 이탈리아', en: 'REF Resilience Festival / CLAB Studios, Foggia, Italy' },
        { y: '2026', ko: 'PAYSAGES | COMPOSÉS / 그르노블, 프랑스 — Mention spéciale', en: 'PAYSAGES | COMPOSÉS / Grenoble, France — Mention spéciale' },
        { y: '2026', ko: 'Cycle 30-004 / Sonic Nomads, 서울', en: 'Cycle 30-004 / Sonic Nomads, Seoul' },
        { y: '2026', ko: 'Cycle 30-001 / Sonic Nomads, 서울', en: 'Cycle 30-001 / Sonic Nomads, Seoul', tag: 'rs' },
        { y: '2026', ko: '퍼블릭: 하루들 Gathering / 두산갤러리, 서울', en: 'Public: Days Gathering / DOOSAN Gallery, Seoul', tag: 'rs' },
        { y: '2025', ko: '금천레지던시 오프닝 / 금천예술공장, 서울', en: 'Geumcheon Residency Opening / Geumcheon Art Factory, Seoul' },
        { y: '2025', ko: 'Festival SUPERSONIQUE / Friche la Belle de Mai, 마르세유, 프랑스', en: 'Festival SUPERSONIQUE / Friche la Belle de Mai, Marseille, France' },
        { y: '2024', ko: 'Ecological Futures / 파워플랜트, 서울', en: 'Ecological Futures / Power Plant, Seoul', tag: 'rs' },
        { y: '2023', ko: 'Skin Festival / 아트선재센터, 서울', en: 'Skin Festival / Art Sonje Center, Seoul', tag: 'rs' },
        { y: '2022', ko: 'ATM Festival / 문화비축기지, 서울', en: 'ATM Festival / Oil Tank Culture Park, Seoul', tag: 'rs' },
        { y: '2022', ko: '대구국제컴퓨터음악제 / 대구콘서트하우스', en: 'Daegu International Computer Music Festival / Daegu Concert House' },
        { y: '2022', ko: 'Espacios Sonoros / 살타, 아르헨티나', en: 'Espacios Sonoros / Salta, Argentina' },
        { y: '2022', ko: '브레멘 국립음대 전자음악 콘서트 / 브레멘, 독일', en: 'Electronic Music Concert, Hochschule für Künste Bremen / Germany' },
        { y: '2022', ko: 'Seoul New Music Festival / 꿈의숲아트센터 콘서트홀, 서울', en: 'Seoul New Music Festival / Dream Forest Arts Center, Seoul' },
        { y: '2022', ko: 'RE#SISTER X HAPPY ACCIDENTS: Textural Patterns / 로테르담, 네덜란드', en: 'RE#SISTER X HAPPY ACCIDENTS: Textural Patterns / Rotterdam, Netherlands', tag: 'rs' },
        { y: '2021', ko: 'Festival Futura / 크레스트, 프랑스', en: 'Festival Futura / Crest, France' },
        { y: '2021', ko: 'ICMC / 온라인 (칠레)', en: 'ICMC / online (Chile)' },
        { y: '2020', ko: 'SICMF and Fest-M / 예술의전당, 서울', en: 'SICMF and Fest-M / Seoul Arts Center, Seoul' },
        { y: '2020', ko: 'NYCEMF / 온라인 (뉴욕)', en: 'NYCEMF / online (New York)' },
        { y: '2019', ko: 'ATM (Audio-Trading Manual) Festival / 문화비축기지, 서울', en: 'ATM (Audio-Trading Manual) Festival / Oil Tank Culture Park, Seoul' },
      ],
    },
    {
      head: { ko: '전시', en: 'Exhibitions' },
      items: [
        { y: '2026', ko: 'City Sonic x Planned Accidents / 윈드밀, 서울', en: 'City Sonic x Planned Accidents / Windmill, Seoul', tag: 'et' },
        { y: '2025–26', ko: 'Next Hi-Light / DDP 뮤지엄, 서울', en: 'Next Hi-Light / DDP Museum, Seoul', tag: 'et' },
        { y: '2025', ko: 'Sónar+D / 바르셀로나, 스페인', en: 'Sónar+D / Barcelona, Spain', tag: 'et' },
        { y: '2024', ko: 'Vita Formatio / Plask, 서울', en: 'Vita Formatio / Plask, Seoul', tag: 'et' },
        { y: '2022', ko: 'ZER01NE / 성수팩토리, 서울', en: 'ZER01NE / Seongsu Factory, Seoul', tag: 'wc' },
      ],
    },
    {
      head: { ko: '레지던시 및 지원', en: 'Residencies and grants' },
      items: [
        { y: '2025', ko: '청년 창작자 양성사업 선정 / 서울디자인재단', en: 'Young Creators Program, selected / Seoul Design Foundation', tag: 'et' },
        { y: '2025', ko: '아트코리아랩 소나르+D 부스 참여 선정 / 예술경영지원센터', en: 'Art Korea Lab booth at Sónar+D, selected / Korea Arts Management Service', tag: 'et' },
        { y: '2024', ko: 'RE:SEARCH 사업 선정 / 서울문화재단', en: 'RE:SEARCH grant, selected / Seoul Foundation for Arts and Culture' },
        { y: '2024', ko: '아트코리아랩 슈퍼 테스트베드 선정 / 예술경영지원센터', en: 'Art Korea Lab Super Testbed, selected / Korea Arts Management Service' },
        { y: '2023–24', ko: 'WeSA Gathering Residency / WeSA, 제주', en: 'WeSA Gathering Residency / WeSA, Jeju', tag: 'rs' },
        { y: '2022', ko: '청년예술가 생애첫지원 / 한국문화예술위원회', en: 'First Grant for Young Artists / Arts Council Korea' },
        { y: '2021', ko: 'Sounds-on 선정 / 문래예술공장, 서울문화재단', en: 'Sounds-on, selected / Mullae Arts Factory, Seoul Foundation for Arts and Culture' },
        { y: '2020', ko: 'Fest-M 우수작품상 (공동 1위) / 한국전자음악협회', en: 'Fest-M Excellence Award (joint 1st) / Korean Electro-Acoustic Music Society' },
      ],
    },
    {
      head: { ko: '워크숍', en: 'Workshops' },
      items: [
        { y: '2026', ko: '〈도시 산책자의 N페이지〉 / 바름책방, 원주', en: 'N Pages of the City Walker / Bareum Bookshop, Wonju' },
        { y: '2026', ko: '〈숲속 산책자의 N페이지〉 / 치악산, 원주', en: 'N Pages of the Forest Walker / Chiaksan, Wonju' },
        { y: '2026', ko: '〈Listening Session〉, 《Grounding》 / 해프닝, 서울', en: 'Listening Session, Grounding / Happening, Seoul', tag: 'rs' },
        { y: '2026', ko: '〈새삶스런 예술 전파사〉 / 관악문화재단, 서울', en: 'Sound workshop series / Gwanak Cultural Foundation, Seoul' },
      ],
    },
    {
      head: { ko: '영화 음악', en: 'Film music' },
      items: [
        { y: '2023–24', ko: '〈Fly to You〉 VR 영화 / 음악감독, 작곡', en: 'Fly to You, VR film / music director, composer' },
        { y: '2019', ko: '〈Scarecrow〉 VR 영화 / 음악감독, 작곡', en: 'Scarecrow, VR film / music director, composer' },
        { y: '2019', ko: '〈Rain Fruits〉 VR 영화 / 음악감독, 작곡', en: 'Rain Fruits, VR film / music director, composer' },
      ],
    },
    {
      head: { ko: '기타', en: 'Other work' },
      items: [
        { y: '2024', ko: '〈Meta Beauty Innovation〉 / 작곡, 사운드 디자인', en: 'Meta Beauty Innovation / composition, sound design' },
        { y: '2023', ko: '〈귀맞춤〉 / 컨트롤러 설계, 피지컬 컴퓨팅, 코딩, 세화미술관, 서울', en: 'Tuning the Ears / controller design, physical computing, coding, Sehwa Museum of Art, Seoul' },
        { y: '2023', ko: '〈a fist is a fist is a fist〉 performance 1: 응결 / 작곡, 사운드, 음악감독, 연주, 보안여관, 서울', en: 'a fist is a fist is a fist, performance 1: Condensation / composition, sound, music direction, performance, Artspace Boan, Seoul' },
        { y: '2022', ko: '〈몸짓, 그리고, 뜻〉 / 전시 음악 총괄 및 음악감독, DKUNST, 서울', en: 'Gesture, and, Meaning / exhibition music director, DKUNST, Seoul' },
        { y: '2022', ko: '〈연애실험실〉 Meendart project / 사운드 디자인, 레피카, 서울', en: 'Love Laboratory, Meendart project / sound design, Repica, Seoul' },
      ],
    },
  ],
  tags: {
    rs: { ko: 'RE#SISTER Korea', en: 'RE#SISTER Korea' },
    et: { ko: '어스토피아', en: 'Earth-topia' },
    wc: { ko: 'Wow Collective 멤버로 참여', en: 'as a member of Wow Collective' },
  },

  /* ── 연락처 ── 이메일(누르면 메일 앱)과 인스타그램만.
     빈칸('')은 화면에 나오지 않는다 */
  contact: {
    email: 'rlatnwls00@gmail.com',
    instagram: 'https://www.instagram.com/lowlights1/',
  },
};
