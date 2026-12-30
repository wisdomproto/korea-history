export const storePassMonths = [3, 6, 12] as const;
export type StorePassMonths = (typeof storePassMonths)[number];

export interface PassPreview {
  months: StorePassMonths;
  premium_until: string;
  applied: boolean;
}

export interface StoreOrder {
  order_no: string;
  revision: number;
  months: StorePassMonths;
  issued_at: string;
  reissued_at: string | null;
  redeemed_at: string | null;
  redeemed_by: string | null;
  granted_until: string | null;
  cancelled_at: string | null;
  adjusted_until: string | null;
  code: string | null;
}

export function parsePass(value: string): string | null {
  const clean = value.toUpperCase().replace(/[\s-]/g, "");
  if (!/^GCNT[A-F0-9]{16}$/.test(clean)) return null;
  return clean.match(/.{4}/g)!.join("-");
}

export function orderState(order: StoreOrder) {
  return order.cancelled_at ? "취소 완료" : order.redeemed_at ? "등록 완료" : "등록 대기";
}

const errors: Record<string, string> = {
  invalid: "등록할 수 없는 코드예요. 구매 시 받은 코드를 다시 확인해 주세요.",
  limited: "시도 횟수가 많아요. 1분 후에 다시 시도해 주세요.",
  already: "이 계정에 이미 등록한 코드예요. 아래 이용권 내역을 확인해 주세요.",
  used: "다른 계정에서 이미 사용한 코드예요.",
  duplicate: "이미 발급한 주문이에요. 주문을 다시 조회해 주세요.",
  changed: "주문 상태가 바뀌었어요. 다시 조회한 뒤 진행해 주세요.",
  cancelled: "이미 취소한 주문이에요.",
};

export function storeError(reason: string) {
  return errors[reason] ?? "처리 결과를 확인할 수 없어요. 새로고침 후 다시 확인해 주세요.";
}
