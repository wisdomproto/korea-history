"""Create original explanatory WebP diagrams for the pastry and baking study pages."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


OUT = Path(__file__).resolve().parents[1] / 'public' / 'study-illustrations'
FONT_ROOT = Path('C:/Windows/Fonts')
W, H = 960, 560
BG = '#fffaf0'
INK = '#203d3b'
TEAL = '#156a60'
BLUE = '#2f6488'
GOLD = '#bd792f'
RED = '#a7483f'


def font(size, bold=False):
    return ImageFont.truetype(str(FONT_ROOT / ('malgunbd.ttf' if bold else 'malgun.ttf')), size)


def label(draw, xy, content, size=26, color=INK, bold=False, anchor='mm'):
    draw.multiline_text(xy, content, font=font(size, bold), fill=color, anchor=anchor, align='center', spacing=6)


def card(draw, box, title, detail, accent=TEAL):
    left, top, right, bottom = box
    draw.rounded_rectangle(box, radius=20, fill='white', outline=accent, width=3)
    draw.rounded_rectangle((left + 14, top + 14, right - 14, top + 60), radius=12, fill=accent)
    label(draw, ((left + right) / 2, top + 37), title, 24, 'white', True)
    label(draw, ((left + right) / 2, (top + 60 + bottom) / 2), detail, 23)


def arrow(draw, x, y, x2, y2, color=GOLD):
    draw.line((x, y, x2, y2), fill=color, width=5)
    if x2 > x:
        draw.polygon([(x2, y2), (x2 - 15, y2 - 9), (x2 - 15, y2 + 9)], fill=color)
    elif x2 < x:
        draw.polygon([(x2, y2), (x2 + 15, y2 - 9), (x2 + 15, y2 + 9)], fill=color)
    else:
        draw.polygon([(x2, y2), (x2 - 9, y2 - 15), (x2 + 9, y2 - 15)], fill=color)


def page(panel, heading, subheading):
    image = Image.new('RGB', (W, H), BG)
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((24, 24, W - 24, H - 24), radius=26, outline='#dbccae', width=2)
    draw.rounded_rectangle((42, 42, 105, 103), radius=16, fill=TEAL)
    label(draw, (73, 73), f'{panel:02d}', 24, 'white', True)
    label(draw, (122, 53), heading, 34, TEAL, True, 'lt')
    label(draw, (123, 102), subheading, 20, INK, False, 'lt')
    return image, draw


def save(image, panel):
    image.save(OUT / f'baking-{panel:02d}.webp', quality=92, method=6)


def three_cards(panel, title, subtitle, cards, footer):
    image, draw = page(panel, title, subtitle)
    for i, (name, detail, accent) in enumerate(cards):
        x = 54 + i * 288
        card(draw, (x, 162, x + 265, 390), name, detail, accent)
    label(draw, (480, 468), footer, 24, TEAL, True)
    save(image, panel)


def flow(panel, title, subtitle, steps, footer):
    image, draw = page(panel, title, subtitle)
    for i, (name, detail) in enumerate(steps):
        column = i if i < 3 else 5 - i
        row = 0 if i < 3 else 1
        x, y = 55 + column * 295, 155 + row * 166
        card(draw, (x, y, x + 244, y + 136), name, detail, (TEAL, BLUE, GOLD)[i % 3])
    for i in range(2):
        arrow(draw, 301 + i * 295, 223, 346 + i * 295, 223)
        arrow(draw, 346 + i * 295, 389, 301 + i * 295, 389)
    arrow(draw, 767, 293, 767, 319)
    label(draw, (480, 499), footer, 21, TEAL, True)
    save(image, panel)


three_cards(1, '케이크 반죽의 세 가지 기포 형성', '재료 투입 순서와 공기의 포집 방식을 비교한다.', [
    ('공립법', '전란 + 설탕\n거품 형성\n가루 혼합', TEAL),
    ('별립법', '흰자 / 노른자\n분리하여 혼합\n기포 유지', BLUE),
    ('크림법', '유지 + 설탕\n공기 포집\n달걀을 나누어 혼합', GOLD),
], '보존된 작은 기포가 굽는 과정에서 팽창하여 조직을 만든다.')

flow(2, '빵 제조의 흐름', '직접반죽법의 대표적인 공정 순서', [
    ('1. 계량·믹싱', '재료 수화·글루텐 형성'), ('2. 1차 발효', '가스와 반죽 숙성'),
    ('3. 분할·둥글리기', '질량·가스 분포 정돈'), ('4. 중간 발효·성형', '반죽 이완과 성형'),
    ('5. 최종 발효', '형태에 맞춰 부피 회복'), ('6. 굽기·냉각', '조직 고정·수분 재분포'),
], '시간·온도·습도와 반죽 상태를 공정별로 확인한다.')

image, draw = page(3, '밀 단백질과 글루텐', '수화와 믹싱에 의해 가스 보유망이 형성된다.')
card(draw, (54, 162, 295, 388), '글리아딘', '신장성\n늘어나는 성질', BLUE)
card(draw, (330, 162, 571, 388), '글루테닌', '탄성·강도\n되돌아오는 성질', TEAL)
arrow(draw, 573, 275, 626, 275)
draw.rounded_rectangle((628, 162, 904, 388), radius=20, fill='#edf4e5', outline=GOLD, width=3)
for i in range(5):
    points = [(644 + j * 49, 183 + i * 42 + (8 if j % 2 else -8)) for j in range(6)]
    draw.line(points, fill=TEAL, width=4)
for j in range(5):
    points = [(669 + j * 45 + (7 if i % 2 else -7), 187 + i * 42) for i in range(5)]
    draw.line(points, fill=BLUE, width=4)
for x, y in [(700, 234), (813, 297), (745, 351)]:
    draw.ellipse((x-16, y-16, x+16, y+16), fill='#fffaf0', outline=GOLD, width=3)
label(draw, (766, 420), '글루텐 망 + 기포', 24, TEAL, True)
label(draw, (480, 496), '강력분은 빵의 구조, 박력분은 부드러운 과자 조직에 적합하다.', 23, INK, True)
save(image, 3)

three_cards(4, '영양소의 열량', '탄수화물·단백질·지방의 일반적인 환산계수', [
    ('탄수화물', '4 kcal/g\n주요 에너지원', TEAL),
    ('단백질', '4 kcal/g\n조직과 효소의 구성', BLUE),
    ('지방', '9 kcal/g\n높은 에너지 밀도', GOLD),
], '총 열량 = 탄수화물(g)×4 + 단백질(g)×4 + 지방(g)×9')

three_cards(5, '식중독 예방의 핵심', '오염을 막고 미생물 증식 기회를 줄인다.', [
    ('분리', '생재료 / 완성품\n도마·칼·용기 분리', RED),
    ('청결', '손 세척\n기구·작업대 관리', TEAL),
    ('온도·시간', '필요한 충분 가열\n적정 보관·신속 냉각', BLUE),
], '생물학적 · 화학적 · 물리적 위해요소를 함께 관리한다.')

image, draw = page(6, '페이스트리의 층상 구조', '반죽과 충전용 유지의 반복된 층으로 부피와 조직이 형성된다.')
for i in range(8):
    y = 180 + i * 25
    draw.rounded_rectangle((80, y, 395, y+20), radius=4, fill=('#e1b36f' if i % 2 == 0 else '#f5dfaa'), outline=GOLD, width=1)
arrow(draw, 422, 280, 534, 280)
label(draw, (480, 246), '굽기', 21, INK, True)
for i in range(6):
    y = 165 + i * 35
    draw.arc((560, y, 867, y+45), start=180, end=359, fill=GOLD, width=5)
    draw.arc((560, y, 867, y+70), start=0, end=180, fill='#c4873d', width=4)
label(draw, (238, 425), '반죽과 유지층', 24, BLUE, True)
label(draw, (716, 425), '수증기 팽창 → 층 분리', 24, TEAL, True)
label(draw, (480, 495), '휴지로 반죽 긴장을 완화하고 유지의 가소성을 유지한다.', 23, INK, True)
save(image, 6)

three_cards(7, '발효와 팽창의 원리', '기체가 반죽 구조 안에서 팽창하는 세 경로', [
    ('생물학적', '효모 + 발효당\nCO₂ + 에탄올', TEAL),
    ('화학적', '산 + 탄산수소염\nCO₂ 발생', BLUE),
    ('물리적', '공기 포집\n열로 수증기 팽창', GOLD),
], '팽창제 종류와 제품 반죽 구조가 서로 맞아야 한다.')

three_cards(8, '전분과 당의 변화', '반죽의 수분과 가열, 냉각에 따른 변화', [
    ('호화', '전분 + 물 + 열\n팽윤·점도 상승', TEAL),
    ('분해', '전분 + 효소\n덱스트린·당 생성', BLUE),
    ('노화', '냉각·저장 중\n분자 재배열', GOLD),
], '노화는 단순한 수분 증발과 구분한다.')

three_cards(9, '지방 산패와 품질 관리', '유지는 향미와 반죽 물성을 좌우하는 재료다.', [
    ('산화 촉진', '산소 · 빛 · 열\n촉진 물질', RED),
    ('보관', '밀폐 · 차광\n제품별 보관 조건', TEAL),
    ('점검', '산가 · 과산화물가\n향미와 사용기한', BLUE),
], '사용 전 원재료의 보관 조건과 변질 여부를 확인한다.')
