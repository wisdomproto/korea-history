# 역사 지도 자료 출처

## 삼국·발해·고려·조선 학습용 추정 경계

지도에 표시되는 산맥은 [태백산맥](https://encykorea.aks.ac.kr/Article/E0058925), [차령산맥](https://encykorea.aks.ac.kr/Article/E0055139) 등 주요 산지의 대표점을 고도 자료로 연결한 개략도입니다. 하천은 Natural Earth를 기본으로 하며 [양수리 합류부](https://encykorea.aks.ac.kr/Article/E0012254)를 기준으로 한강과 남한강을 구분했습니다. 북한강·임진강·대동강·금강·섬진강·영산강·청천강·금호강·남강은 고도 자료의 계곡을 참고한 추정 경로입니다. 유적은 대표 지점으로 표시하고 각 설명에서 한국민족문화대백과사전으로 연결합니다.

- `scripts/build-region-terrain.py`는 `web/lib/study-regions.ts`의 시대별 기준점 사이에서 Mapzen Terrarium 고도 자료(줌 7)를 따라 주변보다 높은 능선이나 낮은 계곡을 우선해 경로를 계산합니다. 인접한 두 영역은 한 경로를 공유합니다. 경로 탐색은 역사적 경계의 위치를 입증하지 않습니다.
- [소백산맥](https://encykorea.aks.ac.kr/Article/E0030079)의 위치를 영남 서쪽 기준점에 반영했습니다. 섬진강 하류와 금강 일부는 계곡을 따라 추정했습니다.
- 조선 북부는 [4군 6진 개척 이후](https://contents.history.go.kr/front/ta/view.do?levelId=ta_m61_0080_0040)의 참고 경계입니다. 압록강과 두만강은 [Natural Earth 1:10m 하천 중심선](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/)을 따라갑니다. 파란 선은 동일 자료의 현대 주요 하천입니다. 옛 물길과 다를 수 있습니다.

## 기본 지도와 기타 연도

- 지형 및 수심: [Mapzen Terrain Tiles (AWS Open Data)](https://registry.opendata.aws/terrain-tiles/), Web Mercator Terrarium elevation tiles. 동아시아 범위의 고도와 수심으로 음영 지형 및 평면 해안선 이미지를 생성했습니다.
- 역사 경계: [Historical Basemaps](https://github.com/aourednik/historical-basemaps), Alexandre Ourednik 및 기여자. 19개 기준연도 데이터를 동아시아 범위로 잘라 일반화하고 한글 명칭을 연결했습니다. 변환된 독립 지도 데이터(`historical-boundaries.json`)의 라이선스는 GPL-3.0이며 원본 라이선스는 같은 폴더에 있습니다. 원본 기준연도의 개별 GeoJSON은 [원본 저장소](https://github.com/aourednik/historical-basemaps/tree/master/geojson)에서 확인할 수 있습니다. 생성 스크립트는 `scripts/build-history-map-assets.py`입니다.
- 역사 흐름 및 사건: [국사편찬위원회 우리역사넷](https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_h71_0040) 등. 사건이 일어난 연도와 경계 데이터 기준연도는 화면에 각각 표시합니다. 고대 국경과 영향권의 경우 추정 범위이며 현대의 정확한 측량선으로 해석할 수 없습니다. 잘못된 시대 표기가 있는 일부 경계 스냅샷들은 제외했습니다.

The small locator for sites outside the main map uses [Natural Earth 1:110m land](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/), public domain. The [land polygons](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) are projected to longitude/latitude at 0.1° precision in locator-land.svg.

### 확대 지도

- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)의 Terrarium 고도 자료를 사용합니다. 동아시아는 줌 9, 한반도 중남부는 줌 10 자료를 참고합니다. 해안선은 고도 0m를 기준으로 추출해 단순화한 현대 지형이며 역사적 간척과 물길 변화를 재현하지 않습니다.
- 저장소 루트에서 `python scripts/build-atlas-hd.py`로 지형 타일과 해안선을 생성합니다. `node scripts/build-strategy-map.mjs`로 산과 파도 기호를 생성합니다.
- 웹 디렉터리에서 `node --import tsx scripts/export-imjin-atlas.tsx`를 실행하면 1592년 조선 팔도와 지도 기호를 90초 해설 화면에 반영합니다.

### 임진왜란 전투 확대 지도

- 진주성·평양성·행주산성·충주 인근의 현대 하천 및 수면은 [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 ODbL 공개 지리 데이터를 사용합니다. Overpass API에서 `waterway=river`, `natural=water`와 `water=river` 자료를 조회해 해당 지역으로 잘라 Web Mercator 좌표로 변환했습니다. `web/lib/imjin-tactical-water.json`에 변환한 선·면 자료를 저장합니다.
- 부산진 및 옥포·한산도·칠천량·명량·노량의 실제 확대 해안선도 같은 OSM 데이터의 `natural=coastline`에서 해당 해역을 추출했습니다. 육지 면을 구성해 자르고 단순화한 자료는 `web/lib/imjin-tactical-coast.json`에 저장합니다.
