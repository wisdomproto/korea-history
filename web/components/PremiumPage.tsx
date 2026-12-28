import type { ReactNode } from "react";
import { premiumAccess } from "@/lib/premium-server";
import PremiumGate, { type Feature } from "./PremiumGate";

// Do not build or serialize the private tree until the server grants access.
export function premiumPage<Props extends object>(
  render: (props: Props) => ReactNode | Promise<ReactNode>,
  feature: Feature = "요약노트",
  outline?: () => ReactNode,
) {
  return async function ProtectedPage(props: Props) {
    const { member } = await premiumAccess();
    return <PremiumGate member={member} feature={feature} outline={!member && outline?.()}>
      {member ? await render(props) : null}
    </PremiumGate>;
  };
}
