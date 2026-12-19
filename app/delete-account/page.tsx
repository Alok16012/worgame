import type { Metadata } from "next";
import { DeleteAccountForm } from "../components/DeleteAccountForm";
import { LegalPage, supportEmail } from "../components/LegalPage";

export const metadata: Metadata = { title: "Delete Account and Data | Milan 777" };
const subject = "Milan 777 account and data deletion request";
const body =
  "Please delete my Milan 777 account and associated data.\n\nRegistered mobile number (including country code):\nAccount name:\n\nPlease confirm any identity verification needed, the expected completion date, and any records that must be retained with their reason and retention period.";

export default function DeleteAccount() {
  return (
    <LegalPage title="Delete account and data">
      <p>
        You can request permanent deletion of your Milan 777 account and associated data directly
        using the form below without signing in.
      </p>

      <section>
        <h2>Submit deletion request online</h2>
        <DeleteAccountForm />
      </section>

      <section>
        <h2>Or send via email</h2>
        <ol className="list-decimal pl-5">
          <li>
            Email <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with the subject “{subject}”.
          </li>
          <li>
            Include your registered mobile number with country code and account name so support can
            locate your account.
          </li>
          <li>
            Support may verify account ownership before removal. Never send your password, OTP or
            full bank account details.
          </li>
        </ol>
        <a
          className="mt-4 inline-block rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white"
          href={`mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
        >
          Email deletion request
        </a>
      </section>

      <section>
        <h2>Data covered by your request</h2>
        <p>
          Submitting a request removes your account profile, login information, submitted ideas,
          bank/payment details, bids, wallet transactions and withdrawal records associated with
          your account. Mention any specific information you want deleted if you wish to keep your
          account.
        </p>
      </section>

      <section>
        <h2>Processing and retained records</h2>
        <p>
          Requests submitted above are reviewed by support and processed within 7 business days. If
          records must be retained for an unresolved transaction, security matter or applicable
          requirement, support will inform you of the records, reason and retention period.
        </p>
      </section>

      <section>
        <h2>Remove data from your device</h2>
        <p>
          After confirmation, clear the app’s storage in Android Settings or uninstall the app. For
          the website, clear site data in your browser.
        </p>
      </section>
    </LegalPage>
  );
}
