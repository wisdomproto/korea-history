from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUTPUT = Path('web/public/study-illustrations')
FONT = 'C:/Windows/Fonts/malgun.ttf'
BOLD = 'C:/Windows/Fonts/malgunbd.ttf'
NAVY = '#20365a'
TEAL = '#126759'
BLUE = '#e8f1fe'
GOLD = '#fff0d7'
GREEN = '#e1f4ec'
RED = '#8a3f2e'


def diagram(panel, title, rows, footer):
    image = Image.new('RGB', (840, 840), '#f7f8fc')
    draw = ImageDraw.Draw(image)
    def text(pos, value, size, color=NAVY, bold=False):
        draw.text(pos, value, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=color, anchor='mm')
    draw.rounded_rectangle((28,28,812,812), radius=28, fill='white', outline='#cfd8e6', width=2)
    draw.rounded_rectangle((50,50,790,132), radius=16, fill=NAVY)
    text((420,91),title,34,'white',True)
    count = len(rows)
    height = min(150, 526//count)
    top = 160 + (526-count*height)//2
    for index,(label,value,color) in enumerate(rows):
        y=top+index*height
        draw.rounded_rectangle((70,y,770,y+height-15),radius=14,fill=color)
        text((420,y+29),label,22,TEAL,True)
        text((420,y+(height-5)*.65),value,29,NAVY,True)
    text((420,748),footer,23,TEAL,True)
    image.save(OUTPUT/f'accounting-{panel:02d}.webp',quality=90)


diagram(1,'복식부기와 회계등식',[
 ('재무상태표','자산 = 부채 + 자본',GREEN),
 ('차변 증가','자산 · 비용',BLUE),
 ('대변 증가','부채 · 자본 · 수익',GOLD),
 ('균형 검산','차변 합계 = 대변 합계',GREEN),
 ],'거래 → 분개 → 원장 → 시산표')
diagram(2,'재고자산 수불 흐름',[
 ('판매가능상품','기초재고 + 순매입',BLUE),
 ('기말에 남은 상품','- 기말재고',GOLD),
 ('판매한 상품의 원가','= 매출원가',GREEN),
 ],'순매출액 - 매출원가 = 매출총이익')
diagram(3,'유형자산 감가상각',[
 ('취득원가','구입대가 + 직접 관련 원가',BLUE),
 ('감가상각대상금액','취득원가 - 잔존가치',GOLD),
 ('정액법','상각대상금액 ÷ 내용연수',GREEN),
 ('장부금액','취득원가 - 감가상각누계액',BLUE),
 ],'손상차손·처분 등은 별도 검토')
diagram(4,'결산 수정 분류',[
 ('자산','선급비용 · 미수수익',BLUE),
 ('부채','선수수익 · 미지급비용',GOLD),
 ('당기 귀속','현금 수수와 무관한 기간 배분',GREEN),
 ],'발생한 금액과 미리 받은 금액의 차이')
diagram(5,'제조원가 흐름',[
 ('세 요소','직접재료 + 직접노무 + 제조간접',BLUE),
 ('당기제품제조원가','기초재공 + 당기총원가 - 기말재공',GOLD),
 ('매출원가','기초제품 + 당기제품원가 - 기말제품',GREEN),
 ],'원재료 → 재공품 → 제품 → 매출원가')
diagram(6,'원가계산 비교',[
 ('개별원가계산','작업 · 주문 단위 집계',BLUE),
 ('종합원가계산','공정 · 기간 단위 집계',GREEN),
 ('완성품환산량','미완성 수량 × 완성도',GOLD),
 ],'재료와 가공비의 투입시점을 구분')
diagram(7,'부가가치세 계산 구조',[
 ('매출세액','과세 공급에 대한 세액',BLUE),
 ('공제가능 매입세액','사업 관련 · 증빙 · 불공제 검토',GOLD),
 ('납부 또는 환급','매출세액 - 공제가능 매입세액',GREEN),
 ],'영세율·면세 및 불공제 여부를 따로 확인')
diagram(8,'소득세 정산 구조',[
 ('소득금액','수입금액 및 필요경비 검토',BLUE),
 ('과세표준','소득금액 - 소득공제 등',GOLD),
 ('결정세액','산출세액 - 세액공제 등',GREEN),
 ('추가납부 또는 환급','결정세액 - 기납부세액',BLUE),
 ],'소득 유형·과세기간별 세부 규칙 확인')
diagram(9,'법인세의 세무조정',[
 ('출발점','회계상 당기순손익',BLUE),
 ('가산 방향','익금산입 · 손금불산입',GOLD),
 ('차감 방향','손금산입 · 익금불산입',GREEN),
 ('결과','각 사업연도 소득금액',BLUE),
 ],'과세표준과 산출세액은 후속 단계')
