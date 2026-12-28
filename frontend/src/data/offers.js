export const packages = [
  { name: 'Basic website', price: '₹15,000', time: '1 to 2 weeks', fit: 'A new shop, clinic or consultant that needs to be found online.',
    items: ['Up to 5 pages', 'Works on phones', 'Contact form and Google Maps', 'Basic search setup', 'SSL and domain for 1 year', '1 month of support'] },
  { name: 'Business website', price: '₹35,000', time: '2 to 4 weeks', fit: 'An established business that updates its own content.',
    items: ['Up to 15 pages', 'Admin panel and blog', 'Full search setup', 'Google Analytics', 'Domain 1 year, hosting 6 months', '3 months of support'] },
  { name: 'Web application', price: '₹75,000', time: '1 to 3 months', fit: 'Customers or staff need to log in, pay or manage records.',
    items: ['User accounts and roles', 'Payment gateway', 'Connections to other software', 'Installable on phones', 'Hosting for 1 year', '6 months of support'] },
];

export const services = {
  'web-development-agra': {
    nav: 'Web development', title: 'Websites that bring in enquiries', demo: null, interest: 'Website', from: '₹15,000',
    intro: 'We design, write and build business websites, online stores and web applications for companies in Agra and across India.',
    parts: [['Business websites', 'Up to 15 pages, quick on mobile data, easy to update.', 'From ₹15,000'], ['Online stores', 'Catalogue, cart, online payment and stock.', 'From ₹25,000'],
      ['Content-managed sites', 'Your team adds pages and posts without a developer.', 'From ₹20,000'], ['Web applications', 'Logins, dashboards and workflows built for you.', 'From ₹35,000']],
    faq: [['How much does a website cost?', 'A basic site starts at ₹15,000 and a larger business site at ₹35,000. You get a fixed quote before any work starts.'],
      ['How long does it take?', 'Simple sites take 1 to 2 weeks and business sites 2 to 4 weeks. Web applications take 1 to 3 months.'],
      ['Will you maintain it afterwards?', 'Yes. Every package includes a support period, and you can continue on a maintenance plan after that.']] },
  'hrms-software': {
    nav: 'HRMS software', title: 'Attendance, leave and payroll without the registers', demo: 'hrms', interest: 'HRMS', from: '₹25,000',
    intro: 'An HR system set up around your office: your departments, your leave rules, your salary structure.',
    parts: [['Attendance', 'Daily marking, or connected to your biometric device.', ''], ['Payroll', 'Salary from days worked, with deductions and slips.', ''],
      ['Leave', 'Requests, approvals and balances in one place.', ''], ['Employee records', 'Documents and details, with access you control.', '']],
    faq: [['What does it cost?', 'From ₹25,000 for a small business. The final price depends on the number of employees and the features you need.'],
      ['Can it run on our own server?', 'Yes. It can be hosted online, or installed on your premises if your policy requires it.'],
      ['How long does setup take?', 'Usually 1 to 2 weeks for a small company and 3 to 4 weeks for a larger one, including training.']] },
  'property-management': {
    nav: 'Property management', title: 'Know which unit owes what, today', demo: 'property-management', interest: 'Property management', from: '₹30,000',
    intro: 'For owners and managers of shops, offices, flats and warehouses who are tired of tracking rent in a spreadsheet.',
    parts: [['Units and tenants', 'Occupancy, lease terms and contact details.', ''], ['Rent and dues', 'Record payments, see arrears immediately.', ''],
      ['Maintenance', 'Requests logged against the unit and followed through.', ''], ['Reports', 'Collections and occupancy, month by month.', '']],
    faq: [['What does it cost?', 'From ₹30,000 for a small portfolio. Larger portfolios are quoted after we see how you work.'],
      ['Can it handle several properties?', 'Yes. Units are grouped by property, and reports work for one property or all of them.'],
      ['Can you import our existing data?', 'Yes, if you have it in Excel or a similar format.']] },
  'whatsapp-automation': {
    nav: 'WhatsApp bots', title: 'Answer customers on WhatsApp, even after hours', demo: 'whatsapp-bot', interest: 'WhatsApp bot', from: '₹20,000',
    intro: 'A bot that handles the questions you get every day and hands the rest to your staff.',
    parts: [['Instant answers', 'Prices, timings, location, availability.', ''], ['Lead capture', 'Name, number and requirement, saved for follow-up.', ''],
      ['Order status', 'Customers check without calling you.', ''], ['Hand-over', 'A person takes over whenever it is needed.', '']],
    faq: [['What does it cost?', 'From ₹20,000 to build. Meta charges separately for messages on the WhatsApp Business Platform.'],
      ['Is it allowed by WhatsApp?', 'We build on the official WhatsApp Business Platform, so your number follows Meta’s rules. Unofficial tools can get a number banned.'],
      ['Can we change the replies ourselves?', 'Yes. You get a panel to edit replies and menus.']] },
  'enterprise-software': {
    nav: 'Custom software', title: 'Software built around how you already work', demo: 'billing', interest: 'Custom software', from: 'Custom quote',
    intro: 'When ready-made software forces you to change your process, we build the process into the software instead.',
    parts: [['ERP modules', 'Stock, purchase, sales and accounts, sharing one set of data.', ''], ['Dashboards', 'The numbers you ask for every week, always up to date.', ''],
      ['Integrations', 'Connect Tally, payment gateways, SMS and other systems.', ''], ['Upgrades', 'Move from Excel or an old system without losing history.', '']],
    faq: [['How is it priced?', 'After a free consultation we write down what will be built and quote for it. Work is billed in stages.'],
      ['How long does it take?', 'Most systems take 3 to 6 months. We release working parts early, so you can start using them.'],
      ['Who owns the code?', 'This is agreed in writing before work starts.']] },
};
