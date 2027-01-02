// Guides: each answers one question first, then shows the working. Keep "updated" true when you change one.
// A section is { h, p: [], list: [], table: { head, rows } }. Facts from outside carry a source.
export const guides = {
  'rent-split-joint-owners': {
    title: 'How to split one rent between joint owners', about: 'billing', updated: '2027-01-02', seo: 'Split rent between joint owners with GST: worked example | Nipunantra',
    meta: 'How co-owners divide one commercial rent and bill GST separately, with a worked example, rounding, and the mistakes to avoid.',
    answer: 'Write down each owner’s percentage, multiply the full rent by it, and let each owner send a bill for their own part with their own GSTIN and bill number. Give the last paise to one owner, so that the parts always add up to the full rent.',
    sections: [
      { h: 'A worked example', p: ['A shop pays ₹1,00,000 a month and three people own it. Two are registered for GST and the rate used here is 18%.'], table: { head: ['Owner', 'Share', 'Rent', 'GST 18%', 'Bill'], rows: [['Owner A (registered)', '50%', '₹50,000', '₹9,000', '₹59,000'], ['Owner B (registered)', '25%', '₹25,000', '₹4,500', '₹29,500'], ['Owner C (not registered)', '25%', '₹25,000', 'none', '₹25,000'], ['Together', '100%', '₹1,00,000', '₹13,500', '₹1,13,500']] } },
      { h: 'Does each owner get the GST limit separately?', p: ['Advance rulings in Kerala and West Bengal looked at co-owners whose share is fixed and paid separately, and applied the registration limit to each owner’s own share, not to the whole rent. An advance ruling binds only the person who asked for it, so confirm your case with your chartered accountant.'] },
      { h: 'Mistakes that cost time', list: ['One bill in the name of all owners. Each registered owner needs an own invoice with an own number series.', 'Three equal parts of 33.33%. They make 99.99%, so one owner should have 33.34%.', 'A rent increase applied to one owner and forgotten for another. Raise the full rent and split again.', 'A share nobody bills. Write it down as “not billed”, so the missing amount is explained.'] },
      { h: 'Put it in the agreement', p: ['Name each owner, their percentage, GSTIN and bank account in the lease. The tenant then knows why several bills arrive, and how much TDS belongs to whom.'] },
    ],
    faq: [['Can one owner collect the whole rent?', 'In practice yes, and the rulings below also deal with one person collecting for the others. Each share must stay definite and be passed on. Ask your accountant how to show it in the books.'], ['What if the shares change?', 'Use the new percentages from the first bill after the change, and leave the old bills as they are.']],
    sources: [['West Bengal advance ruling 28/2019, GST Council', 'https://www.gstcouncil.gov.in/sites/default/files/AAR/wb_aar_28_2019_21.10.2019_rst.pdf'], ['Kerala ruling on co-owners, Taxscan', 'https://www.taxscan.in/co-owner-obtain-gst-registration-individual-turnover-exceed-20-lakhs-aar/29439']],
  },
  'tenant-electricity-bill': {
    title: 'How to work out a tenant’s electricity bill from a sub-meter', about: 'billing', updated: '2027-01-02', seo: 'Tenant electricity bill from a sub-meter: formula | Nipunantra',
    meta: 'The formula for a tenant’s electricity bill: units, multiplier, rate, fixed charge, FPPA and duty, with a worked example you can copy.',
    answer: 'Units are this month’s reading minus last month’s reading, times the meter’s multiplier. Units times the rate gives the energy charge. Add the fixed charge for the tenant’s load, then the fuel adjustment (FPPA) and electricity duty as percentages.',
    sections: [
      { h: 'The example', p: ['The rates here are only an example. Use those on your own electricity bill for the same month.'], table: { head: ['Step', 'Working', 'Amount'], rows: [['Units', '13,390 − 12,480 = 910, multiplier 1', '910 units'], ['Energy charge', '910 × ₹8.32', '₹7,571.20'], ['Fixed charge', '30 kW × ₹430', '₹12,900.00'], ['Together', '', '₹20,471.20'], ['FPPA', '5.72% of ₹20,471.20', '₹1,170.95'], ['Duty', '7.5% of ₹20,471.20', '₹1,535.34'], ['Total', '', '₹23,177.49']] } },
      { h: 'Check these before you send it', list: ['The reading date is the same for every tenant, or the units are not comparable.', 'The multiplier. A meter with current transformers can need 20, 40 or more. A wrong one makes the bill many times too small or large.', 'Which amounts the percentages are charged on. Your supply company’s bill shows it.', 'Units compared with last month and with the same month last year. A jump usually means a typing mistake, a changed meter or a leak.'] },
      { h: 'Common areas and losses', p: ['All sub-meters together are always less than the main meter, because lifts, pumps, corridor lights and losses are not on any tenant’s meter. Show that difference as its own line in your records and charge it through CAM, not hidden in the unit rate.'] },
      { h: 'Ask first', p: ['Check with your supply company what it allows for sub-metering, and with your accountant whether GST applies to what you recover.'] },
    ],
    faq: [['What is FPPA on an electricity bill?', 'Fuel and power purchase adjustment: a percentage the supply company adds or takes away because its cost of fuel and power changed. It can change each month.'], ['What if the meter was changed in the month?', 'Add the units of the old meter up to its last reading and the units of the new one from its first reading.']],
    sources: [],
  },
  'diesel-generator-cost-sharing': {
    title: 'How to share diesel generator cost between tenants', about: 'billing', updated: '2027-01-02', seo: 'Share DG diesel cost between tenants: formula and example | Nipunantra',
    meta: 'Diesel used is opening plus filled minus closing. See how to turn litres into a fair bill for each tenant, with a worked example.',
    answer: 'Diesel used is the opening stock plus what was filled, minus the closing stock. Multiply by the price per litre, then divide the cost by a rule that every tenant has agreed to, such as load in kW or generator units.',
    sections: [
      { h: 'Step 1: litres used', p: ['Opening 420 litres, filled 300, closing 250. Used: 420 + 300 − 250 = 470 litres. At ₹92 a litre that is ₹43,240.'] },
      { h: 'Step 2: divide it', table: { head: ['Tenant', 'Load', 'Share', 'Amount'], rows: [['Shop 1', '40 kW', '40%', '₹17,296'], ['Shop 2', '35 kW', '35%', '₹15,134'], ['Common area', '25 kW', '25%', '₹10,810'], ['Together', '100 kW', '100%', '₹43,240']] } },
      { h: 'Which rule is fair?', table: { head: ['Rule', 'Good when', 'Weak point'], rows: [['By load', 'No generator meters', 'A closed shop still pays'], ['By generator units', 'Each tenant has a generator meter', 'Needs a second reading each month'], ['Fixed amount', 'Power cuts are few and similar', 'You lose money in a bad month']] } },
      { h: 'Keep the proof', list: ['Measure the tank at the same mark and time each month.', 'Keep the pump bill for every filling.', 'Write the running hours. Litres per hour that suddenly rise mean a leak, a theft or a fault.', 'If two months are billed together, show both dates on the bill.'] },
    ],
    faq: [['Should generator service be in the diesel bill?', 'Keep it apart. Oil, filters and service belong to a fixed power backup charge. The diesel bill then shows only litres and price, and can be checked by the tenant.']],
    sources: [],
  },
  'stp-daily-log': {
    title: 'STP daily log: what to write down and why', about: 'stp-solar', updated: '2027-01-02', seo: 'STP daily log sheet and discharge limits | Nipunantra',
    meta: 'What an STP operator should record each day, week and month, the 2017 and 2019 discharge limits side by side, and the signs of trouble.',
    answer: 'Each day write the inlet and outlet meter, electricity meter, pH, how the aeration tank looks, chemicals used and anything that stopped. Each week check the sludge. Each month send a sample to a laboratory and compare it with the limits in your consent letter.',
    sections: [
      { h: 'The log', table: { head: ['How often', 'Write down', 'It tells you'], rows: [['Every day', 'Inlet, outlet and reuse meters', 'Water treated and where the rest went'], ['Every day', 'Electricity meter', 'Cost for each thousand litres'], ['Every day', 'pH, colour, foam and smell', 'Trouble before the laboratory sees it'], ['Every day', 'Chemicals used and left', 'When to order'], ['Every week', 'Settled sludge and sludge removed', 'If the plant is overloaded'], ['Every month', 'Laboratory report: BOD, COD, TSS and others', 'If the water is inside your limits']] } },
      { h: 'Which limits apply?', p: ['Two sets are quoted most often. Your own consent letter from the State Pollution Control Board decides, and it can be stricter.'], table: { head: ['Value', 'Ministry rule, 13 October 2017', 'NGT order, 30 April 2019'], rows: [['pH', '6.5 to 9.0', '5.5 to 9.0'], ['BOD', '30 mg/l (20 in metro cities)', '10 mg/l'], ['TSS', 'below 100 mg/l (50 in metro cities)', '20 mg/l'], ['COD', 'not set', '50 mg/l'], ['Faecal coliform', 'below 1,000 MPN/100 ml', 'below 230, better below 100']] } },
      { h: 'Signs to act on', list: ['Outlet more than inlet: a meter is wrong, or rain water enters.', 'Electricity falls while the inlet stays the same: a blower may be off.', 'White foam for several days: the plant is young or overloaded.', 'No reading for a day: write why. A gap without a reason is the first question at an inspection.'] },
    ],
    faq: [['Is a paper register enough?', 'Ask your pollution control board. A register works, but it does not warn you when a value is wrong or a day is missing.'], ['How long should the log be kept?', 'At least as long as your consent is valid, including its renewal. Your consent letter may ask for more.']],
    sources: [['Ministry reply in Parliament on G.S.R. 1265(E) of 13.10.2017', 'https://eparlib.nic.in/bitstream/123456789/1059301/1/AU193.pdf'], ['CPCB report with both sets of limits, National Green Tribunal', 'https://www.greentribunal.gov.in/sites/default/files/news_updates/Compliance%20Report%20of%20CPCB%20in%20OA%20NO%20200%20of%202014%20(M.C.Mehta%20Vs.%20UOI%20&%20Ors.).pdf']],
  },
  'solar-plant-daily-units': {
    title: 'Is my solar plant making enough units?', about: 'stp-solar', updated: '2027-01-02', seo: 'Solar plant units per kW per day: is yours normal? | Nipunantra',
    meta: 'A 1 kWp plant makes 4 to 5.5 units on a clear day. See how to check your own plant with units per kWp, CUF and savings, with an example.',
    answer: 'Divide the day’s units by the size of the plant in kWp. The government’s guide says 1 kWp can make 4 to 5.5 units on a clear sunny day. Cloud, heat, dust and shade bring it down, so compare with your installer’s figure for the month.',
    sections: [
      { h: 'Example: a 100 kWp plant', table: { head: ['Check', 'Working', 'Result'], rows: [['Units per kWp each day', '12,000 units ÷ 100 kWp ÷ 30 days', '4.0'], ['CUF', '12,000 ÷ (100 × 24 × 30)', '16.7%'], ['Used yourself', '9,000 × ₹8', '₹72,000 saved'], ['Sent to the grid', '3,000 × ₹3', '₹9,000 credit']] } },
      { h: 'What to write each day', list: ['Units made, from the inverter or meter.', 'Units sent to the grid and taken from it.', 'Cloudy, rain or clear. One word is enough.', 'Any inverter alarm and the hours it was off.', 'The day the panels were washed.'] },
      { h: 'When units fall', p: ['Look for the easy causes first: dust, a new shadow from a tree or tank, a tripped string, or an inverter that stopped at noon because the grid voltage was high. Compare with the same month last year, not with last month, because the season changes the output.'] },
    ],
    faq: [['What is performance ratio?', 'The units made compared with what the sunlight of that day could have given. It needs a sunlight reading, and it is fairer than units alone because it removes the weather.'], ['How often should panels be cleaned?', 'It depends on dust. Wash one row, compare it with the next for a week, and let the difference decide.']],
    sources: [['Rooftop solar questions and answers, Press Information Bureau', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/apr/doc202242850101.pdf']],
  },
  'complaint-response-times': {
    title: 'Complaint response times: a starting table', about: 'complaint-management', updated: '2027-01-02', seo: 'Complaint response time and escalation table | Nipunantra',
    meta: 'A ready table of response and solving times for building complaints, who is told when it is late, and how to count waiting time fairly.',
    answer: 'Set two times for each kind of complaint: when somebody must answer, and when it must be solved. Make danger the shortest, tell one level higher each time it is late, and stop the clock while you wait for a part or for the person who complained.',
    sections: [
      { h: 'A table to begin with', p: ['These are our suggestions for a building with its own staff, not a legal standard. Change them after the first month with your real figures.'], table: { head: ['Kind', 'First answer', 'Solved', 'Example'], rows: [['Danger', '10 minutes', '2 hours', 'Spark, person in the lift, gas smell'], ['Work is stopped', '30 minutes', '8 hours', 'No electricity, no water'], ['Inconvenience', '2 hours', '2 days', 'Tap, light, AC not cooling'], ['Request', '1 day', '7 days', 'Paint, new point, key copy']] } },
      { h: 'Who is told when it is late', list: ['First warning: the person who has the complaint.', 'Second warning: the department head.', 'Third warning: the owner or general manager.'] },
      { h: 'Make the numbers honest', p: ['A complaint is solved when the person who wrote it says so, not when staff close it. Count the ones that were opened again. Ten quick closures with four reopened are worse than eight slow ones that stayed closed.'] },
      { h: 'Look for the cause', p: ['Every month list the same place with the same problem three times or more. Repairing that one cause usually removes more complaints than answering faster.'] },
    ],
    faq: [['Should nights and Sundays count?', 'For danger, yes, always. For requests, count working hours only, and say so on the form.'], ['What should the first answer say?', 'A name and a time: “Imran will come before 4 pm.” That alone stops most second calls.']],
    sources: [],
  },
  'hrms-checklist-india': {
    title: 'What to ready before you start an HRMS', about: 'hrms', updated: '2027-01-02', seo: 'HRMS checklist for India with PF and ESI, 2027 | Nipunantra',
    meta: 'The lists, rules and limits to prepare before you start HR software in India, including the PF limit of ₹25,000 and the ESI limit of ₹21,000.',
    answer: 'Ready five things: a clean list of people, the salary parts of each person, leave rules with today’s balances, shifts and holidays, and your letter formats. Then make one month’s salary in the software and by your old way, and compare before you switch.',
    sections: [
      { h: 'The lists', list: ['People: name, joining date, department, manager, bank account, UAN and ESI number.', 'Salary: basic, HRA and other parts, with the date of the last raise.', 'Leave: kinds, days in a year, what carries over, and each balance today.', 'Shifts, weekly off and holidays for each office.', 'Letters: offer, appointment, confirmation, raise, experience.'] },
      { h: 'PF and ESI today', p: ['Checked on 2 January 2027. These change, so confirm with your consultant before each financial year.'], table: { head: ['', 'PF', 'ESI'], rows: [['Employee pays', '12%', '0.75%'], ['Employer pays', '12%, plus charges', '3.25%'], ['Monthly wage limit', '₹25,000 since 17 September 2026 (₹15,000 before)', '₹21,000']] } },
      { h: 'The first month', list: ['Keep the old sheet running for one more month.', 'Compare the net pay of every person, not only the total.', 'Find the reason for each difference. Half days and late joining are the usual ones.', 'Show five people their payslip before you send all.'] },
      { h: 'Who may see salary', p: ['Decide it before the first login. Usually HR and the owner see all, a manager sees attendance and leave but no salary, and an employee sees only their own record.'] },
    ],
    faq: [['Is HR software needed for 10 people?', 'Not always. If salary takes you less than an hour a month and nobody disputes leave, a sheet is enough. It starts to pay when you have shifts, several sites or frequent joining and leaving.'], ['How long does it take to start?', 'For a small company usually 1 to 2 weeks, and most of that is getting the lists right.']],
    sources: [['PF wage limit raised to ₹25,000, Press Information Bureau', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2313790&lang=2&reg=48'], ['ESI limit and the PF change, SRF Capital', 'https://srfcapital.studio/resources/articles/epf-wage-ceiling-25000']],
  },
  'property-papers-checklist': {
    title: 'Which papers to keep for every property', about: 'estate-registry', updated: '2027-01-02', seo: 'Property papers checklist for owners in Uttar Pradesh | Nipunantra',
    meta: 'A checklist of the papers to keep for land, flats and shops in Uttar Pradesh, where the originals should be, and which dates to watch.',
    answer: 'Keep the registered deed, the chain of earlier deeds, the mutation order, the latest land or tax record, approved plans, tax receipts, and every loan and court paper. For each one write where the original is, who has it and when it has to be renewed.',
    sections: [
      { h: 'The checklist', table: { head: ['Paper', 'Land', 'Flat or shop', 'Why'], rows: [['Registered deed', 'yes', 'yes', 'Your purchase'], ['Earlier deeds', 'yes', 'yes', 'Where the seller’s right came from'], ['Mutation (dakhil kharij)', 'yes', 'yes', 'Your name in the revenue or municipal record'], ['Khatauni, latest', 'yes', '', 'Land record today'], ['Approved plan and completion', '', 'yes', 'What was allowed to be built'], ['House tax and lease rent receipts', '', 'yes', 'No old dues'], ['Loan and release letter', 'if any', 'if any', 'The bank’s charge is gone'], ['Court papers', 'if any', 'if any', 'Next date and orders']] } },
      { h: 'Write these beside each paper', list: ['Where the original is, and who signed for it.', 'The share of each owner, adding up to 100%.', 'Area in the unit of the deed and in square metres.', 'Next date: tax, lease rent, insurance, court.'] },
      { h: 'Check with the government record', p: ['In Uttar Pradesh the khatauni is on the Bhulekh portal and registered deeds can be searched on the IGRS portal. Your own list, on paper or in software, is not proof of ownership. Before you buy, have an advocate search the record.'] },
    ],
    faq: [['Is mutation proof of ownership?', 'It is mainly a record for tax and revenue. The registered deed and the chain before it matter more. Ask an advocate about your case.'], ['Should I keep scans?', 'Yes, in two places, and never as the only copy. Scan both sides, because stamps are often on the back.']],
    sources: [['UP Bhulekh, land records', 'https://upbhulekh.gov.in'], ['IGRS UP, registered deeds', 'https://igrsup.gov.in']],
  },
  'own-computer-or-online': {
    title: 'Business software on your own computer or online?', about: 'enterprise', updated: '2027-01-02', seo: 'On-premise or online business software: how to choose | Nipunantra',
    meta: 'The difference between software on your own office computer and online software: cost, speed, safety, backup and access from outside.',
    answer: 'Choose your own computer when most users sit in one office, the data is private and you want no monthly hosting bill. Choose online when people work in many places, or when nobody can look after a computer and its backup.',
    sections: [
      { h: 'Side by side', table: { head: ['', 'Own computer', 'Online'], rows: [['Monthly cost', 'Electricity', 'Hosting'], ['Without internet', 'Works in the office', 'Stops'], ['From outside', 'Through a secure link, while the computer is on', 'Always'], ['Backup', 'Your duty', 'Part of the service, but ask how often'], ['When it breaks', 'You need a second computer and the backup', 'The host repairs it'], ['Who can reach the data', 'You', 'You and the hosting company']] } },
      { h: 'If you choose your own computer', list: ['Use one that stays on, with a UPS.', 'Copy the backup to another disk every week, and keep one outside the office.', 'Bring a backup back once as a test. A backup nobody has tried is only a hope.', 'Give each person an own login, and remove it on the day they leave.'] },
      { h: 'You can change later', p: ['A program that uses a normal database can move from an office computer to a server with its data. Ask for this in writing before you buy.'] },
    ],
    faq: [['Is software on my own computer safer?', 'Only if you do the work: updates, passwords and a tested backup. A neglected office computer is less safe than a well kept server.']],
    sources: [],
  },
};
export const guideOrder = Object.keys(guides);
