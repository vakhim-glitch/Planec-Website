export const AUTHORIZED_PRODUCT_SELLER_OPTIONS = [
  {
    id: 'structured-cabling-systems',
    label: 'Structured Cabling Systems',
    labelKh: 'ប្រព័ន្ធខ្សែកាបរចនាសម្ព័ន្ធ',
  },
  {
    id: 'rack-cabinet',
    label: 'Rack Cabinet',
    labelKh: 'ទូដាក់ឧបករណ៍បណ្តាញ (Rack Cabinet)',
  },
  {
    id: 'network-security-access-control',
    label: 'Network Security & Access Control',
    labelKh: 'សុវត្ថិភាពបណ្តាញ & គ្រប់គ្រងច្រកចូល',
  },
  {
    id: 'fire-alarm-systems',
    label: 'Fire Alarm Systems',
    labelKh: 'ប្រព័ន្ធប្រកាសអាសន្នអគ្គិភ័យ',
  },
  {
    id: 'professional-tools-tester',
    label: 'Professional Tools Tester',
    labelKh: 'ឧបករណ៍ធ្វើតេស្ត & ជាងជំនាញ',
  },
  {
    id: 'media-conversion',
    label: 'Media Conversion',
    labelKh: 'ឧបករណ៍បម្លែងសញ្ញាអុបទិក',
  },
  {
    id: 'network-switches',
    label: 'Network Switches',
    labelKh: 'ស្វីតបណ្តាញ & គ្រប់គ្រងបណ្តាញ',
  },
  {
    id: 'industrial-switches',
    label: 'Industrial Switches',
    labelKh: 'ស្វីតបណ្តាញឧស្សាហកម្ម',
  },
  {
    id: 'peripherals',
    label: 'Peripherals',
    labelKh: 'គ្រឿងបរិក្ខារបន្ថែម Wi-Fi & VoIP',
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function toggleProductCategorySelection(selected = [], label = '') {
  const cleanLabel = String(label || '').trim();
  if (!cleanLabel) return [...selected];
  if (selected.includes(cleanLabel)) {
    return selected.filter((item) => item !== cleanLabel);
  }
  return [...selected, cleanLabel];
}

export function validatePartnerApplication(form = {}) {
  const companyName = String(form.company_name || '').trim();
  const contactName = String(form.contact_name || '').trim();
  const email = String(form.email || '').trim();
  const address = String(form.address || '').trim();
  const position = String(form.position || '').trim();
  const phone = String(form.phone || '').trim();
  const notes = String(form.notes || '').trim();
  const productCategories = Array.isArray(form.productCategories)
    ? form.productCategories.map((item) => String(item || '').trim()).filter(Boolean)
    : [];

  if (!companyName || !contactName || !email || !address || !position || !phone) {
    return {
      valid: false,
      errorCode: 'MISSING_REQUIRED_FIELDS',
      errorEn:
        'Please complete all required fields: Company Legal Name / Shop Name, Key Contact Person, Email, Address, Position, and Telegram Number.',
      errorKh:
        'សូមបំពេញព័ត៌មានចាំបាច់ទាំងអស់៖ ឈ្មោះក្រុមហ៊ុន / ឈ្មោះហាង អ្នកទំនាក់ទំនង អ៊ីមែល អាសយដ្ឋាន តួនាទី និងលេខ Telegram។',
    };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return {
      valid: false,
      errorCode: 'INVALID_EMAIL',
      errorEn: 'Please enter a valid email address.',
      errorKh: 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។',
    };
  }

  const productList =
    productCategories.length > 0 ? productCategories.join(', ') : 'General PLANEC Portfolio';

  return {
    valid: true,
    normalized: {
      companyName,
      contactName,
      email,
      address,
      position,
      phone,
      productCategories,
      notes,
      messageBody: `Reseller / Partner application for ${companyName}. Email: ${email}. Position: ${position}. Address: ${address}. Telegram: ${phone}. Authorized Product Seller: ${productList}.${notes ? ` Notes: ${notes}` : ''}`,
    },
  };
}
