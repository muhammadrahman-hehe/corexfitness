import PolicyPage from '../../components/PolicyPage.jsx';
import { Section, BulletList } from '../../components/PolicyHelpers.jsx';

export default function ShippingPolicy() {
  return (
    <PolicyPage title="Shipping Policy" lastUpdated="28 March 2026">

      <p className="text-pashm-muted">
        At Pashm, we aim to deliver your orders quickly and safely across Pakistan.
      </p>

      <Section icon="📦" title="Order Processing">
        <BulletList items={[
          'Orders are processed within 1–2 business days',
          'Orders are not processed on Sundays or public holidays',
          'You will receive a confirmation once your order is placed',
        ]} />
      </Section>

      <Section icon="🚛" title="Delivery Time">
        <BulletList items={[
          'Estimated delivery time: 3–5 business days across Pakistan',
          'Delivery time may vary depending on your location',
        ]} />
      </Section>

      <Section icon="💵" title="Cash on Delivery (COD)">
        <BulletList items={[
          'We offer Cash on Delivery (COD) all over Pakistan',
          'Our team may contact you for order confirmation before dispatch',
          'Orders may be cancelled if confirmation is not received',
        ]} />
      </Section>

      <Section icon="💰" title="Shipping Charges">
        <p>Shipping charges will be calculated at checkout based on your location and order total.</p>
      </Section>

      <Section icon="📍" title="Order Tracking">
        <BulletList items={[
          'Once your order is shipped, you will receive a tracking number',
          'You can track your order through the courier service',
        ]} />
      </Section>

      <Section icon="⚠️" title="Delivery Issues">
        <p>Please ensure your address and phone number are correct. We are not responsible for delays caused by:</p>
        <BulletList items={[
          'Courier companies',
          'Weather conditions',
          'Incorrect shipping details provided by the customer',
        ]} />
      </Section>

      <Section icon="❌" title="Failed Deliveries">
        <p>If a customer is unavailable or refuses delivery:</p>
        <BulletList items={[
          'The order may be cancelled',
          'Future orders may require advance payment',
        ]} />
      </Section>

      <Section icon="📩" title="Contact Us">
        <p>If you have any questions about shipping:</p>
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
