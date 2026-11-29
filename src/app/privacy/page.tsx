import { LegalPage } from "@/components/legal-page";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <p>
        Keyword Ninja uses Google sign-in so you can save a company and the
        questions you want watched. Google gives us your name, email address,
        and profile picture. We store those with the website you submit, the
        company profile you edit, and the questions you keep.
      </p>
      <p>
        To draft that profile, we read public pages on the website you enter
        and request brand information for that domain. We do not ask Google for
        your contacts, files, or mailbox.
      </p>
      <p>
        We use this information to run your account and the product. We do not
        sell it. Email{" "}
        <a href="mailto:vaibhavrichmishra@gmail.com">
          vaibhavrichmishra@gmail.com
        </a>{" "}
        to ask for your account to be deleted.
      </p>
    </LegalPage>
  );
}
