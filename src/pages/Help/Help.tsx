
import MessageDisplay from "../../components/communication/MessageDisplay/MessageDisplay";

import { helpCard } from "../../data/communication";

export default function Help() {
  return (
    <section aria-label="Ik heb hulp nodig">
      <MessageDisplay card={helpCard} />
    </section>
  );
}
