export interface ComicPanel {
  speaker: string;
  line: string;
  reply?: {speaker: string; line: string};
  narration: string;
  caption?: string;
  event?: string;
  sources?: string[];
}

export interface ComicChapter {
  id: string;
  title: string;
  date: string;
  color: string;
  image: string;
  cuts: [number, number];
  panels: ComicPanel[];
  places: {event: string; name: string}[];
  keywords: string[];
}

export interface UnitComic {
  noteId: string;
  title: string;
  subtitle: string;
  unitTitle: string;
  chapters: ComicChapter[];
}

export const unitComics: Record<string, UnitComic> = {
  "s1-01": {
    noteId: "s1-01",
    title: "돌이의 시간여행",
    subtitle: "제1화 · 돌도끼에서 철까지!",
    unitTitle: "시대별 유물·유적지",
    chapters: [
      {
        id: "paleolithic", title: "구석기 · 짐 싸는 하루", date: "구석기 시대", color: "#c77a45",
        image: "/comics/s1-01/paleolithic.webp", cuts: [530,1033],
        panels: [
          {speaker: "돌이", line: "어? 어제랑 집이 또 달라졌어!", reply: {speaker:"구석기 친구", line:"먹을 게 있는 곳으로 이사 가는 거야!"}, caption:"이동 생활 · 수렵과 채집", narration: "구석기 사람들은 먹을 것을 찾아 무리 지어 이동하며 사냥하고 열매를 채집했어요. 가죽옷을 걸치고 동굴이나 막집에서 생활했죠."},
          {speaker: "구석기 친구", line: "돌끼리 딱! 뗀석기 완성! 이건 주먹도끼야!", caption:"연천 전곡리 · 주먹도끼", narration: "뗀석기는 돌을 깨뜨려 만든 도구예요. 연천 전곡리에서 주먹도끼가 발견됐어요.", event: "n101-bc10000", sources: ["heritage-jeongok-handaxe"]},
          {speaker: "돌이", line: "오늘도 사냥, 채집, 이사! 다 같이 힘내자!", caption:"구석기 · 평등한 무리 사회", narration: "무리 사회는 대체로 평등했어요. 공주 석장리, 단양 금굴과 흥수아이 뼈가 발견된 것으로 알려진 청주 두루봉 동굴도 기억해요. 흥수아이의 연대와 성격에는 논쟁이 있어요.", event: "n101-bc10000-1", sources: ["heritage-seokjangni-tools"]},
        ],
        places: [
          {event:"n101-bc10000", name:"연천 전곡리"}, {event:"n101-bc10000-1", name:"공주 석장리"},
          {event:"n101-bc10000-2", name:"단양 금굴"}, {event:"n101-bc10000-3", name:"청주 두루봉 동굴"},
        ],
        keywords: ["무리 사회", "이동 생활", "수렵·채집", "가죽옷", "동굴·막집", "뗀석기", "주먹도끼", "흥수아이"],
      },
      {
        id: "neolithic", title: "신석기 · 드디어 내 집!", date: "기원전 8000년경부터", color: "#428e73",
        image: "/comics/s1-01/neolithic.webp", cuts: [563,1113],
        panels: [
          {speaker: "돌이", line: "앗! 이제 매일 짐 안 싸도 되는 거야?", reply:{speaker:"신석기 친구",line:"응! 움집에서 농사짓고 살 거야!"}, caption:"농경 시작 · 정착 생활", narration: "농경이 시작되면서 강가나 바닷가에 움집을 짓고 정착했어요. 씨족·부족 사회가 형성되었죠. 서울 암사동이 대표 유적이에요.", event: "neolithic", sources: ["heritage-amsa-dwellings"]},
          {speaker: "신석기 친구", line: "가락바퀴로 실을 잣고 빗살무늬 토기에 곡식을 담자!", caption:"간석기 · 갈돌 · 뼈바늘", narration: "돌을 갈아 만든 간석기, 곡식을 가는 갈돌을 사용했어요. 가락바퀴로 실을 잣고 뼈바늘로 옷을 만들었죠. 빗살무늬 토기에는 음식을 저장하거나 조리했어요.", event: "neolithic", sources: ["heritage-amsa-comb-pottery","heritage-quern","heritage-neolithic-axes"]},
          {speaker: "돌이", line: "조개 껍데기가 산처럼 쌓였네!", caption:"부산 동삼동 패총", narration: "해안에서는 조개를 채취하고 물고기를 잡았어요. 부산 동삼동 패총은 당시 바닷가 생활을 보여 주는 조개더미 유적이에요.", event: "n101-bc8000", sources: ["heritage-dongsam-shell-mound","heritage-dongsam-shell-mask"]},
        ],
        places: [{event:"neolithic", name:"서울 암사동"}, {event:"n101-bc8000", name:"부산 동삼동 패총"}],
        keywords: ["농경 시작", "정착 생활·움집", "간석기·갈돌", "가락바퀴·뼈바늘", "빗살무늬 토기", "패총"],
      },
      {
        id: "bronze", title: "청동기 · 농사가 풍년!", date: "기원전 2000년경 이후", color: "#b28b3d",
        image: "/comics/s1-01/bronze.webp", cuts: [543,1064],
        panels: [
          {speaker: "청동기 친구", line: "반달 돌칼로 벼 이삭을 싹둑싹둑!", caption:"벼농사 확대 · 민무늬 토기", narration: "벼농사가 확대되었고 반달 돌칼과 민무늬 토기를 썼어요. 농사를 지을 때는 여전히 돌로 만든 도구를 많이 사용했어요.", sources: ["plate-7","heritage-bronze-age-tools"]},
          {speaker: "돌이", line: "우와, 이 커다란 돌을 어떻게 옮긴 거야?!", reply:{speaker:"마을 사람",line:"으쌰으쌰! 힘을 모으자!"}, caption:"고인돌 · 계층 분화", narration: "농업 생산이 늘면서 재산과 권력의 차이가 생겼어요. 고인돌은 지배층의 힘과 계층 분화를 보여 주는 대표 유적이에요.", event: "bronze", sources: ["plate-6","plate-8"]},
          {speaker: "청동기 친구", line: "비파형 동검은 특별한 사람이 쓰는 귀한 물건이지!", caption:"청동 무기와 의례 도구", narration: "비파형 동검처럼 청동으로 무기와 의례 도구를 만들었어요. 고창·강화·화순 등에서 고인돌이 발견되었죠.", event: "bronze", sources: ["heritage-bronze-dagger"]},
        ],
        places: [{event:"bronze", name:"화순 고인돌 유적"}],
        keywords: ["벼농사 확대", "계층 분화", "반달 돌칼", "민무늬 토기", "고인돌", "비파형 동검"],
      },
      {
        id: "iron", title: "철기 · 새로운 도구와 교류", date: "기원전 수세기", color: "#517798",
        image: "/comics/s1-01/iron.webp", cuts: [567,1069],
        panels: [
          {speaker: "돌이", line: "이번엔 반짝이는 철!", reply:{speaker:"철기 친구",line:"철제 농기구로 밭을 갈면 훨씬 수월해!"}, caption:"철제 농기구 · 생산력 향상", narration: "철로 농기구와 무기를 만들면서 생산력이 향상되고 전쟁의 양상도 달라졌어요.", event: "iron"},
          {speaker: "철기 친구", line: "철기 시대에도 청동검이 있네? 저 돈은 또 뭐지?", caption:"세형 동검 · 중국계 화폐 · 붓", narration: "세형 동검은 청동제 유물이에요. 명도전과 반량전, 붓은 중국과의 교류를 보여 주는 단서예요. 널무덤과 독무덤도 철기 시대 무덤의 시험 단서예요.", event: "iron", sources: ["heritage-slender-dagger"]},
          {speaker: "돌이", line: "뗀석기, 간석기, 청동기, 철기! 이제 기억할 수 있어!", caption:"생활과 도구가 발전해요", narration: "사람들의 도구와 집, 먹고사는 방식이 바뀌며 사회도 달라졌어요. 이제 시대별 유물을 비교해 볼까요?"},
        ],
        places: [{event:"iron", name:"철기 문화의 지도·연표"}],
        keywords: ["철제 농기구·무기", "세형 동검", "명도전·반량전", "붓", "널무덤·독무덤", "교류 확대"],
      },
    ],
  },
  "s1-02": {
    noteId: "s1-02",
    title: "돌이의 시간여행",
    subtitle: "제2화 · 다섯 나라 여행!",
    unitTitle: "연맹국가 (부여, 고구려, 옥저, 동예, 삼한)",
    chapters: [
      {
        id: "buyeo", title: "부여 · 네 마리 동물 친구?", date: "쑹화강 유역 · 만주 평야", color: "#9b6745",
        image: "/comics/s1-02/buyeo.webp", cuts: [582,1050],
        panels: [
          {speaker: "돌이", line: "말, 소, 돼지, 강아지? 동물 나라야?", reply: {speaker:"부여 친구",line:"여긴 부여! 마가·우가·저가·구가야."}, caption:"부여 · 5부족 연맹 · 사출도", narration:"부여는 쑹화강 유역의 평야에서 성장한 5부족 연맹체였어요. 왕이 중앙을 다스리고 마가·우가·저가·구가가 사출도를 다스렸죠. 대사자와 사자 등의 관직도 있었어요.", event:"n102-1"},
          {speaker:"돌이",line:"추운데 다들 신나게 춤추네!",reply:{speaker:"부여 친구",line:"12월의 영고 축제야!"},caption:"영고 · 12월 제천행사", narration:"12월에 하늘에 제사를 지내는 영고는 수렵 사회의 전통에서 비롯되었어요. 부여의 특산물은 말, 주옥, 모피 등이었어요.",event:"n102-1"},
          {speaker:"돌이",line:"앗, 훔친 물건을 열두 배로 갚는다고?!",caption:"1책12법 · 우제점",narration:"부여는 절도에 12배 배상하도록 하는 1책12법을 시행했어요. 살인자에게 사형을 집행하고 그 가족을 노비로 삼는 등 엄한 법이 있었어요. 소의 발굽으로 길흉을 점치는 우제점과 지배층의 순장 풍습도 기억해요.",event:"n102-1"},
        ],
        places:[{event:"n102-1",name:"쑹화강 유역 · 부여"}],
        keywords:["사출도", "마가·우가·저가·구가", "영고(12월)", "1책12법", "순장", "우제점", "말·주옥·모피"],
      },
      {
        id:"goguryeo", title:"고구려 · 산 위의 마을", date:"압록강 유역 · 졸본과 국내성", color:"#aa6260",
        image:"/comics/s1-02/goguryeo.webp", cuts:[513,1050],
        panels:[
          {speaker:"돌이",line:"우와, 산 위에 나라가 있어!",reply:{speaker:"고구려 친구",line:"여긴 고구려의 졸본이야!"},caption:"고구려 · 5부 연맹 · 제가 회의",narration:"고구려는 압록강 유역 산악 지대에서 성장했어요. 전통적인 건국 연대는 기원전 37년이고, 졸본에서 국내성으로 천도했어요. 계루부 중심의 5부족 연맹체로, 초기에는 제가 회의가 국가의 중대사를 결정했고 대가들은 사자·조의·선인 등의 관리를 거느렸어요.",event:"goguryeo",sources:["heritage-wunu-mountain"]},
          {speaker:"고구려 친구",line:"10월엔 동맹! 곡식은 부경에 보관하지.",caption:"동맹 · 10월 제천행사",narration:"10월에 제천행사 동맹을 열었어요. 산악 지대의 부족한 농경지를 보완하려 약탈 경제가 발달했고, 부경이라는 창고를 두었어요. 맥궁이라는 활도 유명했어요.",event:"n102-1-1"},
          {speaker:"돌이",line:"신랑이 장인어른 집 뒤에 작은 집을 짓네?",reply:{speaker:"고구려 친구",line:"이게 바로 서옥제래!"},caption:"서옥제 · 데릴사위제",narration:"혼인 후 남자가 여자 집 뒤의 작은 집인 서옥에 머무르다가 자녀가 자라면 아내와 아이를 데리고 자기 집으로 돌아가는 풍습이 있었어요. 고구려의 서옥제와 옥저의 민며느리제를 구별해요.",event:"n102-1-1"},
        ],
        places:[{event:"goguryeo",name:"졸본"},{event:"n102-1-1",name:"국내성"},{event:"n102-3",name:"국내성 천도"}],
        keywords:["졸본 → 국내성", "계루부·제가 회의", "동맹(10월)", "서옥제", "부경", "맥궁"],
      },
      {
        id:"okjeo",title:"옥저 · 바닷가 마을",date:"함경도 동해안",color:"#478b9b",
        image:"/comics/s1-02/okjeo.webp",cuts:[524,1031],
        panels:[
          {speaker:"돌이",line:"생선과 소금이 이렇게 많아?",reply:{speaker:"옥저 친구",line:"여긴 옥저야. 고구려에 공물을 바쳐."},caption:"옥저 · 읍군·삼로 · 공납",narration:"옥저는 함경도 동해안에 자리했어요. 왕 없이 읍군·삼로가 읍락을 다스렸고, 해산물과 소금이 풍부했으며 토지도 비옥했어요. 고구려에 소금·어물·해초 등을 공물로 바쳤고 독자적인 제천행사는 전해지지 않아요.",event:"n102-1-2"},
          {speaker:"돌이",line:"어린 여자아이가 다른 집에서 자란다고?",reply:{speaker:"옥저 어른",line:"옛날의 민며느리제라는 풍습이야."},caption:"민며느리제",narration:"여자가 어릴 때 장차 혼인할 남자의 집에 가서 살다가 성장한 뒤 혼인하는 풍습을 민며느리제라고 해요. 고구려의 서옥제는 남자가 처가에서 머무는 풍습이라는 점이 달라요.",event:"n102-1-2"},
          {speaker:"옥저 친구",line:"가족들이 함께 모이는 무덤도 있었어.",caption:"골장제 · 가족 공동 무덤",narration:"옥저는 가족 공동 무덤에 뼈를 추려 안치하는 골장제(세골장) 풍습이 있었어요. 공동 무덤 입구의 나무 곽에 쌀을 담은 항아리를 매달았다는 기록도 전해져요.",event:"n102-1-2"},
        ],
        places:[{event:"n102-1-2",name:"함흥 일대 · 옥저"}],
        keywords:["왕 없음", "읍군·삼로", "고구려에 공물", "어물·소금", "민며느리제", "골장제", "독자 제천행사 없음"],
      },
      {
        id:"dongye",title:"동예 · 앗, 경계를 넘었다!",date:"강원 북부 동해안",color:"#61936c",
        image:"/comics/s1-02/dongye.webp",cuts:[562,1083],
        panels:[
          {speaker:"돌이",line:"어라? 옆 마을까지 걸어왔네!",reply:{speaker:"동예 친구",line:"여긴 동예야! 책화 때문에 배상해야 해."},caption:"동예 · 책화 · 부족의 독립성",narration:"동예는 강원 북부 동해안에 있었고 왕 없이 후·읍군·삼로 등의 군장이 각 읍락을 다스렸어요. 다른 읍락의 영역을 침범하면 소나 말 등으로 배상하게 하는 책화가 있었고, 같은 씨족 안에서 혼인하지 않는 족외혼을 지켰어요.",event:"n102-1-3"},
          {speaker:"돌이",line:"이번에도 10월인데 다들 춤추고 있어!",reply:{speaker:"동예 친구",line:"여기는 무천이야!"},caption:"무천 · 10월 제천행사",narration:"동예에서는 10월에 무천이라는 제천행사를 열었어요. 하늘에 제사를 지내며 춤을 춘다는 특징을 기억해요. 같은 10월인 고구려의 동맹과 구별해야 해요.",event:"n102-1-3"},
          {speaker:"돌이",line:"말이 나만큼 작아! 과하마라고?",caption:"단궁 · 과하마 · 반어피",narration:"동예의 특산물은 단궁(짧은 활), 과하마(몸집이 작은 말), 반어피(바다표범 가죽), 삼베 등이었어요. 산과 바다가 가까운 지형과 연결해 기억하면 좋아요.",event:"n102-1-3"},
        ],
        places:[{event:"n102-1-3",name:"강원 북부 해안 · 동예"}],
        keywords:["왕 없음", "후·읍군·삼로", "책화", "족외혼", "무천(10월)", "단궁·과하마·반어피"],
      },
      {
        id:"samhan",title:"삼한 · 철이 돈이라고?",date:"한반도 남부 · 낙동강 유역",color:"#ae894e",
        image:"/comics/s1-02/samhan.webp",cuts:[541,1050],
        panels:[
          {speaker:"돌이",line:"저 숲에선 군장도 힘을 못 쓴다고?",reply:{speaker:"삼한 친구",line:"삼한의 소도야! 천군이 제사를 지내."},caption:"삼한 · 천군 · 소도 · 제정 분리",narration:"삼한은 한반도 남부의 마한(54개 소국), 진한(12개), 변한(12개)으로 이루어졌어요. 신지·읍차가 정치를 맡고 천군은 소도에서 제사를 주관했어요. 소도에는 군장의 권력이 미치지 않았고 도망자도 강제로 잡아갈 수 없었어요. 이를 제정 분리라 해요.",event:"n102-1-4"},
          {speaker:"삼한 친구",line:"5월에 씨 뿌리고 10월에 추수를 감사해!",caption:"5월·10월 계절제",narration:"삼한은 벼농사가 발달했어요. 5월 수릿날에는 파종과 관련된 제사를, 10월에는 추수에 감사하는 제천행사를 열었어요. 널무덤과 독무덤도 시험에 등장하는 장례 유물이에요.",event:"n102-1-4"},
          {speaker:"돌이",line:"동전 대신 무거운 덩이쇠를 쓴다고?!",reply:{speaker:"변한 친구",line:"응! 낙랑과 왜에도 팔았어!"},caption:"변한 · 철 생산과 교역",narration:"변한의 철은 화폐처럼 사용했고 낙랑과 왜에 수출했어요. 덩이쇠는 이러한 가야 철 생산과 교류를 기억하는 유물이에요. 마한 지역에서 백제가 성장했고 진한에서는 신라, 변한에서는 가야가 성장했어요.",event:"n102-250",sources:["heritage-gaya-iron-ingots"]},
        ],
        places:[{event:"n102-1-4",name:"익산 · 삼한"},{event:"n102-250",name:"김해 · 변한 철 교역"},{event:"iron",name:"철기 문화"}],
        keywords:["마한·진한·변한", "신지·읍차", "천군·소도", "제정 분리", "5월·10월 계절제", "변한 철 생산", "낙랑·왜 교역"],
      },
    ],
  },
};
