import PolicyPage from '../../components/PolicyPage.jsx';
import { Section, BulletList } from '../../components/PolicyHelpers.jsx';

export default function PrivacyPolicy() {
  return (
    <PolicyPage title="Privacy Policy">

      <p className="text-pashm-muted">
        This Privacy Policy describes how Pashm collects, uses, and protects your personal information when you use our website and services.
      </p>

      <Section icon="📌" title="Information We Collect">
        <p className="font-medium text-pashm mb-1">Personal Details</p>
        <BulletList items={['Name', 'Email address', 'Phone number', 'Billing & shipping address']} />
        <p className="font-medium text-pashm mt-4 mb-1">Payment Information</p>
        <BulletList items={[
          'Payment method details (processed securely via Shopify)',
          'Transaction details',
        ]} />
        <p className="font-medium text-pashm mt-4 mb-1">Account Information</p>
        <BulletList items={['Username and password', 'Preferences and settings']} />
        <p className="font-medium text-pashm mt-4 mb-1">Usage & Device Data</p>
        <BulletList items={['IP address', 'Browser type', 'Device information', 'Pages visited and interactions']} />
        <p className="font-medium text-pashm mt-4 mb-1">Communication</p>
        <BulletList items={['Messages or inquiries you send to us']} />
      </Section>

      <Section icon="📥" title="How We Collect Information">
        <BulletList items={[
          'Directly from you (when you place an order or contact us)',
          'Automatically (through cookies and website tracking)',
          'From Shopify and service providers',
        ]} />
      </Section>

      <Section icon="⚙️" title="How We Use Your Information">
        <BulletList items={[
          'Process and deliver your orders',
          'Manage your account',
          'Provide customer support',
          'Improve our website and services',
          'Send updates, promotions, and offers',
          'Prevent fraud and ensure security',
          'Comply with legal obligations',
        ]} />
      </Section>

      <Section icon="🤝" title="Sharing Your Information">
        <p>We may share your information with:</p>
        <BulletList items={[
          'Shopify (to operate our store)',
          'Payment providers (to process transactions)',
          'Shipping partners (to deliver your orders)',
          'Marketing and analytics partners',
        ]} />
        <p className="mt-2">We only share necessary data and ensure it is handled securely.</p>
      </Section>

      <Section icon="🛒" title="Shopify Integration">
        <p>
          Our store is powered by Shopify, which may process your data to provide and improve services, enable secure payments, and support marketing and analytics.
          Learn more at{' '}
          <a href="https://privacy.shopify.com/en" target="_blank" rel="noreferrer"
            className="underline underline-offset-2 text-pashm hover:opacity-70 transition-opacity">
            privacy.shopify.com
          </a>.
        </p>
      </Section>

      <Section icon="🍪" title="Cookies">
        <p>We use cookies to:</p>
        <BulletList items={[
          'Improve your browsing experience',
          'Remember your preferences',
          'Show relevant ads',
        ]} />
        <p className="mt-2">You can disable cookies in your browser settings.</p>
      </Section>

      <Section icon="🔐" title="Data Security">
        <p>We take reasonable steps to protect your data. However, no system is 100% secure. Avoid sharing sensitive information through unsecured channels.</p>
      </Section>

      <Section icon="⏳" title="Data Retention">
        <p>We keep your information only as long as necessary to:</p>
        <BulletList items={[
          'Provide services',
          'Comply with legal obligations',
          'Resolve disputes',
        ]} />
      </Section>

      <Section icon="👤" title="Your Rights">
        <p>Depending on your location, you may have the right to:</p>
        <BulletList items={[
          'Access your personal data',
          'Correct inaccurate data',
          'Request deletion of your data',
          'Opt out of marketing emails',
        ]} />
        <p className="mt-2">To exercise your rights, contact us anytime.</p>
      </Section>

      <Section icon="👶" title="Children's Privacy">
        <p>Our services are not intended for children under 16. We do not knowingly collect their data.</p>
      </Section>

      <Section icon="🌍" title="International Data Transfers">
        <p>Your information may be processed outside your country, including by Shopify and its partners.</p>
      </Section>

      <Section icon="🔄" title="Updates to This Policy">
        <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated date.</p>
      </Section>

      <Section icon="📩" title="Contact Us">
        <p>If you have any questions or requests:</p>
        <p className="mt-2">
          <strong className="text-pashm">Email:</strong>{' '}
          <a href="mailto:pashmshop@gmail.com" className="underline underline-offset-2 text-pashm hover:opacity-70 transition-opacity">
            pashmshop@gmail.com
          </a>
        </p>
      </Section>

    </PolicyPage>
  );
}
