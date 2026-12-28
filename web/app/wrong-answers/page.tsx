import { premiumPage } from "@/components/PremiumPage";
import WrongAnswers from "./WrongAnswers";

export const dynamic = "force-dynamic";
export default premiumPage(() => <WrongAnswers />, "오답노트");
