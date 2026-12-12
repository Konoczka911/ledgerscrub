import type { RawCsvFile } from '../lib/engine/types';

const STRIPE_BALANCE_SAMPLE = `Balance Transaction ID,Created (UTC),Type,Description,Currency,Amount,Fee,Net,Customer Email,Status
txn_3Q9a01,2026-11-01 09:14:22,charge,Annual Pro Plan — Northwind Labs,usd,299.00,8.97,290.03,billing@northwind.io,available
txn_3Q9a02,2026-11-02 11:05:10,charge,Agency Retainer Invoice #1042,usd,1500.00,43.80,1456.20,ap@oakridge.co,available
txn_3Q9a02,2026-11-02 11:05:10,charge,Agency Retainer Invoice #1042,usd,1500.00,43.80,1456.20,ap@oakridge.co,available
txn_3Q9a03,2026-11-03 14:22:01,charge,Monthly Pro Plan — Beacon Health,usd,49.00,1.72,47.28,finance@beacon.org,available
txn_3Q9a04,2026-11-04 16:40:00,charge,Enterprise Onboarding Milestone,usd,2400.00,69.90,2330.10,ops@summitcloud.com,available
txn_3Q9a05,2026-11-05 08:11:19,refund,Refund — Order #8841 Duplicate Charge,usd,-49.00,0.00,-49.00,alex@harbor.dev,available
txn_3Q9a06,2026-11-06 10:02:44,charge,Starter Plan — Veridian Studio,usd,29.00,1.14,27.86,studio@veridian.design,available
txn_3Q9a07,2026-11-07 12:30:15,charge,Annual Pro Plan — Cedar Logistics,usd,299.00,8.97,290.03,acct@cedarlog.com,available
txn_3Q9a08,2026-11-08 15:18:09,charge,Monthly Pro Plan — Kestrel AI,usd,49.00,1.72,47.28,pay@kestrel.ai,available
txn_3Q9a09,2026-11-09 17:45:33,charge,Design Sprint Retainer — Cobalt Media,usd,1200.00,35.10,1164.90,ap@cobaltmedia.tv,available
txn_3Q9a10,2026-11-10 09:05:12,charge,Monthly Pro Plan — Pinecrest Legal,usd,49.00,1.72,47.28,admin@pinecrest.law,available
txn_3Q9a11,2026-11-11 11:27:50,charge,API Add-on Pack — Driftworks,usd,99.00,3.17,95.83,billing@driftworks.io,available
txn_3Q9a12,2026-11-12 13:19:02,charge,Annual Pro Plan — Redwood Analytics,usd,299.00,8.97,290.03,ap@redwooddata.com,available
txn_3Q9a13,2026-11-13 14:55:41,charge,Monthly Pro Plan — Solis Energy,usd,49.00,1.72,47.28,ops@solisenergy.com,available
txn_3Q9a14,2026-11-14 16:08:20,charge,Consulting Workshop — Horizon Retail,usd,850.00,24.95,825.05,finance@horizonretail.com,available
txn_3Q9a15,2026-11-15 07:49:11,charge,Monthly Pro Plan — Bramble Goods,usd,49.00,1.72,47.28,hello@bramblegoods.com,available
txn_3Q9a16,2026-11-16 10:12:00,charge,Team License (5 Seats) — Atlas Bio,usd,199.00,6.07,192.93,purchasing@atlasbio.org,available
txn_3Q9a17,2026-11-17 12:04:39,charge,Monthly Pro Plan — Larkspur Press,usd,49.00,1.72,47.28,books@larkspurpress.com,available
txn_3Q9a18,2026-11-18 14:33:18,refund,Partial Refund — Invoice #1039 Credit,usd,-120.00,0.00,-120.00,ap@meridian.co,available
txn_3Q9a19,2026-11-19 09:20:05,charge,Annual Pro Plan — Foundry Ops,usd,299.00,8.97,290.03,billing@foundryops.io,available
txn_3Q9a20,2026-11-20 11:41:28,charge,Monthly Pro Plan — Silverline Freight,usd,49.00,1.72,47.28,pay@silverline.net,available
txn_3Q9a21,2026-11-21 15:10:47,charge,Custom Integration Milestone — Spire Co,usd,1800.00,52.50,1747.50,ap@spireco.com,available
txn_3Q9a22,2026-11-22 18:02:14,charge,Starter Plan — Meadowbrook Vet,usd,29.00,1.14,27.86,office@meadowbrookvet.com,available
txn_3Q9a23,2026-11-23 08:30:00,charge,Monthly Pro Plan — Tarmac Robotics,usd,49.00,1.72,47.28,finance@tarmacrobotics.ai,available
txn_3Q9a24,2026-11-24 10:15:52,charge,Team License (10 Seats) — Granite Ventures,usd,399.00,11.87,387.13,ops@granitevc.com,available
txn_3Q9a25,2026-11-25 13:44:16,charge,Monthly Pro Plan — Birchwood Studios,usd,49.00,1.72,47.28,studio@birchwood.co,available
txn_3Q9a25,2026-11-25 13:44:16,charge,Monthly Pro Plan — Birchwood Studios,usd,49.00,1.72,47.28,studio@birchwood.co,available
txn_3Q9a26,2026-11-26 16:01:33,charge,Annual Pro Plan — Alder Architecture,usd,299.00,8.97,290.03,ap@alderarch.com,available
txn_3Q9a27,2026-11-27 09:11:09,charge,Monthly Pro Plan — Copperfield Labs,usd,49.00,1.72,47.28,billing@copperfield.dev,available
txn_3Q9a28,2026-11-28 11:29:44,charge,API Add-on Pack — Quarry Systems,usd,99.00,3.17,95.83,ap@quarrysys.com,available
txn_3Q9a29,2026-11-29 14:50:19,charge,Pending Authorization — Draft Test,usd,149.00,4.62,144.38,test@draft.io,pending
txn_3Q9a30,2026-11-30 17:12:03,charge,Annual Pro Plan — Beacon Hill Advisors,usd,299.00,8.97,290.03,finance@beaconhill.co,available
txn_3Q9a31,2026-02-30 12:00:00,charge,Malformed Calendar Date Row Example,usd,75.00,2.48,72.52,broken@example.com,available
txn_3Q9a32,2026-12-01 09:00:11,charge,Monthly Pro Plan — Harborview Dental,usd,49.00,1.72,47.28,admin@harborview.dds,available`;

const WISE_SAMPLE = `TransferWise ID,Date,Amount,Currency,Description,Payment Reference,Running Balance,Payer Name
TRANSFER-991041,14/11/2026,3200.00,EUR,Client Wire — Nordik Design GmbH,INV-2026-114,14850.00,Nordik Design GmbH
TRANSFER-991042,15/11/2026,-420.50,EUR,AWS EMEA SARL Cloud Hosting,AWS-NOV-8821,14429.50,Amazon Web Services
TRANSFER-991043,16/11/2026,-89.00,EUR,Figma Organization Monthly,FIG-2026-11,14340.50,Figma Inc
TRANSFER-991044,18/11/2026,1850.00,EUR,Retainer Payment — Atelier Verde,INV-2026-118,16190.50,Atelier Verde SRL
TRANSFER-991045,19/11/2026,-165.40,EUR,Eurostar Business Ticket,ES-77412,16025.10,Eurostar International
TRANSFER-991046,20/11/2026,-2400.00,EUR,Contractor Payout — Lukas Weber,CONT-NOV-01,13625.10,Lukas Weber
TRANSFER-991047,22/11/2026,950.00,EUR,Advisory Workshop — Bergen Bio,INV-2026-121,14575.10,Bergen Bio AS
TRANSFER-991048,25/11/2026,-54.90,EUR,Linear Workspace Annualized,LIN-9912,14520.20,Linear Orbit Inc`;

const PAYPAL_SAMPLE = `Date,Name,Type,Status,Currency,Gross,Fee,Net,Transaction ID,Item Title
11/05/2026,Brightleaf Digital LLC,Express Checkout Payment,Completed,USD,"1,250.00",-36.55,"1,213.45",PP-8841201,SEO Audit Retainer
11/07/2026,Cloudflare Inc,Preapproved Payment Bill User Payment,Completed,USD,-25.00,0.00,-25.00,PP-8841299,Cloudflare Pro Plan
11/10/2026,Silveroak Consulting,Express Checkout Payment,Completed,USD,780.00,-23.04,756.96,PP-8841340,Analytics Dashboard Setup
11/14/2026,GitHub Inc,Preapproved Payment Bill User Payment,Completed,USD,-48.00,0.00,-48.00,PP-8841402,GitHub Team Seats
11/18/2026,Pending Buyer Hold,Express Checkout Payment,Pending,USD,300.00,-9.19,290.81,PP-8841455,Pending Hold Example
11/21/2026,Kensington Press,Express Checkout Payment,Completed,USD,450.00,-13.55,436.45,PP-8841510,Editorial Workflow Template`;

const REVOLUT_SAMPLE = `Type,Product,Started Date,Completed Date,Description,Amount,Fee,Currency,State,Balance
CARD_PAYMENT,Current,2026-11-01 08:12:00,2026-11-01 08:15:10,SQ *Blue Bottle Coffee,-6.75,0.00,USD,COMPLETED,9450.25
TRANSFER,Current,2026-11-03 10:00:00,2026-11-03 10:02:11,Client Settlement — Alpine Studio,2150.00,0.00,USD,COMPLETED,11600.25
CARD_PAYMENT,Current,2026-11-05 14:22:18,2026-11-05 14:23:00,Notion Labs Inc,-24.00,0.00,USD,COMPLETED,11576.25
CARD_PAYMENT,Current,2026-11-08 19:01:44,2026-11-08 19:02:09,Uber Trip San Francisco,-34.80,0.00,USD,COMPLETED,11541.45
FEE,Current,2026-11-10 00:01:00,2026-11-10 00:01:00,Metal Business Monthly Plan,-30.00,0.00,USD,COMPLETED,11511.45
CARD_PAYMENT,Current,2026-11-12 11:30:00,,Vercel Pending Auth,-20.00,0.00,USD,PENDING,11511.45`;

const MERCURY_SAMPLE = `Date (UTC),Description,Amount,Status,Source Account,Bank Description,Reference,Note,Mercury Category,GL Code
11/01/2026,AWS Cloud Services,-312.40,Sent,Operating **4401,ACH DEBIT AMAZON WEB SERVICES 881201,MR-1001,Production cluster,Software,6100
11/03/2026,Stripe Payout,4820.15,Sent,Operating **4401,ACH CREDIT STRIPE TRANSFER 992014,MR-1002,Weekly payout,Sales,4000
11/06/2026,Gusto Payroll,-6400.00,Sent,Operating **4401,ACH WEB GUSTO PAY 771022,MR-1003,Biweekly payroll,Payroll,6200
11/10/2026,OpenAI API,-120.00,Sent,Operating **4401,CARD 4821* OPENAI *CHATGPT,MR-1004,API credits,Software,6100
11/15/2026,Enterprise Wire — Meridian,7500.00,Sent,Operating **4401,WIRE IN MERIDIAN CORP,MR-1005,Q4 Retainer,Sales,4000`;

const SHOPIFY_SAMPLE = `Payout Date,Payout ID,Type,Order,Amount,Fee,Net,Currency,Status
2026-11-02,PO-5501,charge,#SH-1041,189.00,5.78,183.22,USD,paid
2026-11-02,PO-5501,charge,#SH-1042,320.00,9.58,310.42,USD,paid
2026-11-02,PO-5501,refund,#SH-1033,-64.00,0.00,-64.00,USD,paid
2026-11-05,PO-5502,charge,#SH-1043,412.50,12.26,400.24,USD,paid
2026-11-05,PO-5502,charge,#SH-1044,95.00,3.06,91.94,USD,paid`;

const SQUARE_SAMPLE = `Date,Time,Transaction ID,Description,Gross Sales,Fees,Net Total,Card Brand
11/04/2026,09:15:00,SQ-9011,Espresso & Pastry Catering,485.00,-14.37,470.63,Visa
11/05/2026,12:40:00,SQ-9012,Retail Coffee Beans (6 Bags),132.00,-4.13,127.87,Mastercard
11/06/2026,15:10:00,SQ-9013,Workshop Group Booking,640.00,-18.86,621.14,Amex
11/07/2026,11:05:00,SQ-9014,Equipment Refund,-75.00,0.00,-75.00,Visa`;

const CHASE_SAMPLE = `Details,Posting Date,Description,Amount,Type,Balance,Check or Slip #
DEBIT,11/02/2026,POS DEBIT SQUARESPACE INC NEW YORK NY,-36.00,ACH_DEBIT,22410.50,
CREDIT,11/04/2026,ACH CREDIT STRIPE TRANSFER ST-99210,3420.88,ACH_CREDIT,25831.38,
DEBIT,11/06/2026,DEBIT CARD PURCHASE DELTA AIR LINES,-489.20,DEBIT_CARD,25342.18,
DEBIT,11/09/2026,ACH WEB DEEL CONTRACTOR PAYROLL,-1850.00,ACH_DEBIT,23492.18,
DEBIT,11/12/2026,CHECK # 1084,-600.00,CHECK_PAID,22892.18,1084`;

const EUROPEAN_CSV_SAMPLE = `Datum;Payee;Description;Paid Out;Paid In;Currency;Reference
15.11.2026;Hetzner Online GmbH;Cloud Server Dedicated EU;49,90 €;;EUR;HTZ-8812
16.11.2026;Bergman Consulting AB;Q4 Strategy Invoice;;3.450,00 €;EUR;INV-2026-88
18.11.2026;Deutsche Bahn AG;Business Rail Frankfurt;(142,50 €);;EUR;DB-4410
20.11.2026;Adobe Systems Ireland;Creative Cloud Teams;79,99 €;;EUR;ADB-9021
24.11.2026;Studio Nord BV;UX Audit Milestone;;1.280,50 €;EUR;INV-2026-91`;

const MERGE_FILE_OCT = `Posting Date,Description,Amount,Reference
10/28/2026,ACH WEB AWS CLOUD SERVICES,-215.00,CH-OCT-91
10/30/2026,STRIPE PAYOUT ST-7710,1920.50,CH-OCT-92
10/31/2026,POS DEBIT FIGMA INC,-45.00,CH-OCT-93`;

const MERGE_FILE_NOV = `Posting Date,Description,Amount,Reference
10/30/2026,STRIPE PAYOUT ST-7710,1920.50,CH-OCT-92
10/31/2026,POS DEBIT FIGMA INC,-45.00,CH-OCT-93
11/02/2026,ACH CREDIT WISE TRANSFER,2400.00,CH-NOV-01
11/04/2026,DEBIT CARD PURCHASE GITHUB INC,-21.00,CH-NOV-02`;

export type SamplePresetId =
  | 'stripe-balance'
  | 'wise-eu'
  | 'paypal-activity'
  | 'revolut-business'
  | 'mercury-checking'
  | 'shopify-payouts'
  | 'square-pos'
  | 'chase-checking'
  | 'european-semicolon'
  | 'multi-file-merge';

export interface SamplePreset {
  id: SamplePresetId;
  label: string;
  files: RawCsvFile[];
}

export const SAMPLE_PRESETS: Record<SamplePresetId, SamplePreset> = {
  'stripe-balance': {
    id: 'stripe-balance',
    label: 'Stripe Balance Export (34 rows + fees + duplicates)',
    files: [
      {
        id: 'sample-stripe',
        name: 'stripe-balance-november-2026.csv',
        content: STRIPE_BALANCE_SAMPLE,
        sizeBytes: STRIPE_BALANCE_SAMPLE.length,
      },
    ],
  },
  'wise-eu': {
    id: 'wise-eu',
    label: 'Wise EUR Statement (DD/MM/YYYY)',
    files: [
      {
        id: 'sample-wise',
        name: 'wise-eur-statement.csv',
        content: WISE_SAMPLE,
        sizeBytes: WISE_SAMPLE.length,
      },
    ],
  },
  'paypal-activity': {
    id: 'paypal-activity',
    label: 'PayPal Activity (Gross / Fee / Net)',
    files: [
      {
        id: 'sample-paypal',
        name: 'paypal-activity-nov-2026.csv',
        content: PAYPAL_SAMPLE,
        sizeBytes: PAYPAL_SAMPLE.length,
      },
    ],
  },
  'revolut-business': {
    id: 'revolut-business',
    label: 'Revolut Business Export',
    files: [
      {
        id: 'sample-revolut',
        name: 'revolut-business-usd.csv',
        content: REVOLUT_SAMPLE,
        sizeBytes: REVOLUT_SAMPLE.length,
      },
    ],
  },
  'mercury-checking': {
    id: 'mercury-checking',
    label: 'Mercury Bank Checking Export',
    files: [
      {
        id: 'sample-mercury',
        name: 'mercury-operating-nov.csv',
        content: MERCURY_SAMPLE,
        sizeBytes: MERCURY_SAMPLE.length,
      },
    ],
  },
  'shopify-payouts': {
    id: 'shopify-payouts',
    label: 'Shopify Payouts & Fees Export',
    files: [
      {
        id: 'sample-shopify',
        name: 'shopify-payouts-nov.csv',
        content: SHOPIFY_SAMPLE,
        sizeBytes: SHOPIFY_SAMPLE.length,
      },
    ],
  },
  'square-pos': {
    id: 'square-pos',
    label: 'Square POS Transactions',
    files: [
      {
        id: 'sample-square',
        name: 'square-transactions-nov.csv',
        content: SQUARE_SAMPLE,
        sizeBytes: SQUARE_SAMPLE.length,
      },
    ],
  },
  'chase-checking': {
    id: 'chase-checking',
    label: 'Chase Business Checking CSV',
    files: [
      {
        id: 'sample-chase',
        name: 'chase-business-checking.csv',
        content: CHASE_SAMPLE,
        sizeBytes: CHASE_SAMPLE.length,
      },
    ],
  },
  'european-semicolon': {
    id: 'european-semicolon',
    label: 'European Semicolon CSV (1.280,50 € & DD.MM.YYYY)',
    files: [
      {
        id: 'sample-eu',
        name: 'eu-bank-semicolon-export.csv',
        content: EUROPEAN_CSV_SAMPLE,
        sizeBytes: EUROPEAN_CSV_SAMPLE.length,
      },
    ],
  },
  'multi-file-merge': {
    id: 'multi-file-merge',
    label: '2 Overlapping Bank Statements (Oct + Nov Merge)',
    files: [
      {
        id: 'sample-merge-oct',
        name: 'chase-october-2026.csv',
        content: MERGE_FILE_OCT,
        sizeBytes: MERGE_FILE_OCT.length,
      },
      {
        id: 'sample-merge-nov',
        name: 'chase-november-overlap-2026.csv',
        content: MERGE_FILE_NOV,
        sizeBytes: MERGE_FILE_NOV.length,
      },
    ],
  },
};
