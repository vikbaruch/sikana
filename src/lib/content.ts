export type ToolKind = 'scan' | 'create' | 'barcode-scan' | 'barcode-create' | 'wifi';
export interface FAQ { q: string; a: string }
export interface Block { h?: string; p?: string[]; ul?: string[] }
export interface Article { slug: string; title: string; description: string; summary: string; updated: string; blocks: Block[]; cta?: { to: string; label: string } }
export interface ToolPageDef { path: string; title: string; description: string; h1: string; answer: string; tool: ToolKind; stepsTitle: string; steps: string[]; faq: number[]; related: string[] }

export const FAQS: FAQ[] = [
  { q: 'How do I scan a QR code?', a: 'Open the SIKANA scanner, allow camera access, and hold the code inside the frame. The result appears with the right action, such as open link, call or save contact. Your phone’s built-in camera app can also read most QR codes.' },
  { q: 'Can I scan a QR code from an image or screenshot?', a: 'Yes. Choose Upload image in the scanner and pick a photo or screenshot from your gallery. SIKANA reads the code on your device and nothing is uploaded.' },
  { q: 'Do I need an account to use SIKANA?', a: 'No. Scanning, barcodes and static QR codes work without an account. An account is only needed for codes you want to edit after printing and for scan analytics.' },
  { q: 'Is SIKANA free?', a: 'Yes, SIKANA is free to use today. There are no paid plans yet.' },
  { q: 'Can I change a QR code after it is printed?', a: 'Only a dynamic QR code can be changed. It holds a short link that you can point somewhere else at any time. A static QR code holds its content directly, so changing it means making a new code.' },
  { q: 'What is the difference between static and dynamic QR codes?', a: 'A static QR code stores the data itself and works forever without any service. A dynamic QR code stores a short link that redirects to your destination, which lets you edit the destination, pause the code and count scans.' },
  { q: 'Do QR codes expire?', a: 'Static QR codes never expire. A dynamic QR code keeps working as long as its owner’s account is active and the code is not paused or deleted.' },
  { q: 'How do I make a Wi-Fi QR code?', a: 'Choose Wi-Fi in the generator, enter the network name and password, and pick the security type (usually WPA). Guests scan the code with their phone camera and are prompted to join the network.' },
  { q: 'Can I make a WhatsApp QR code?', a: 'Yes. Enter the phone number with its country code and an optional starting message. The code opens a WhatsApp chat with that number when scanned.' },
  { q: 'Are QR codes safe to scan?', a: 'Scanning is safe. Opening the link inside is where the risk is, because a code can point to a fake website. SIKANA shows the destination before you open it and flags common warning signs, but you should still be careful on sites that ask for passwords or payments.' },
  { q: 'What is the difference between a QR code and a barcode?', a: 'A barcode is one-dimensional and holds a short number or text, such as a product number. A QR code is two-dimensional and can hold much more, such as a web link, contact or Wi-Fi details.' },
  { q: 'Does SIKANA store what I scan?', a: 'Your scan history stays on your device. If you make dynamic codes while signed in, SIKANA counts scans of those codes (time, device type, browser, approximate country) but does not store IP addresses or names of the people who scan.' },
  { q: 'Can I add my logo to a QR code?', a: 'Yes. In the generator, open Design your code and add a logo. SIKANA raises the error correction level automatically so the code stays readable. Test it before you print.' },
  { q: 'Does SIKANA work offline?', a: 'After your first visit the app opens offline, and scanning, creating and history work without a connection. Opening links, maps and WhatsApp, and anything that needs your account, still need internet.' },
];

export const TOOL_PAGES: ToolPageDef[] = [
  {
    path: '/qr-code-scanner', title: 'QR Code Scanner Online: Scan From Camera or Image', description: 'Free QR code reader. Scan with your phone camera or upload an image or screenshot. Link safety checks, no account, nothing uploaded.',
    h1: 'QR code scanner', answer: 'SIKANA is a free online QR code scanner. Use your camera, or upload an image or screenshot, and it shows what the code contains and what it will open before you tap anything. It runs in your browser, needs no app store download and no account, and never uploads your scans.',
    tool: 'scan', stepsTitle: 'How to scan a QR code', steps: ['Press Start camera and allow access, or switch to Upload image.', 'Fit the code inside the frame, or choose the image that contains it.', 'Read the result. Check the website address shown before you open a link.'], faq: [0, 1, 9, 11], related: ['/barcode-scanner', '/qr-code-generator', '/learn/are-qr-codes-safe'],
  },
  {
    path: '/qr-code-generator', title: 'Free QR Code Generator: Custom Colors, Logo and Frames', description: 'Create QR codes for links, text, Wi-Fi, WhatsApp, contacts, email, SMS and locations. Add colors, a logo and a frame. Download PNG or SVG.',
    h1: 'QR code generator', answer: 'SIKANA is a free QR code generator for links, text, Wi-Fi, email, phone numbers, SMS, contacts, WhatsApp and locations. Choose a shape, colors, a logo and a frame, then download a PNG or SVG. Codes you make this way are static: they never expire and need no account.',
    tool: 'create', stepsTitle: 'How to create a QR code', steps: ['Pick what the code should contain, such as a website or WhatsApp chat.', 'Fill in the details. The preview updates as you type.', 'Optional: open Design your code to change shape, colors, logo and frame.', 'Download as PNG or SVG, then scan it with another phone before you print.'], faq: [2, 4, 5, 12], related: ['/wifi-qr-code-generator', '/barcode-generator', '/business'],
  },
  {
    path: '/barcode-scanner', title: 'Barcode Scanner Online: Read EAN, UPC and Code 128', description: 'Scan product and inventory barcodes with your phone camera or from an image. Reads EAN-13, EAN-8, UPC-A, Code 128, Code 39 and QR codes.',
    h1: 'Barcode scanner', answer: 'SIKANA reads QR codes and common barcodes, including EAN-13, EAN-8, UPC-A, Code 128 and Code 39, using your phone camera or an uploaded image. It shows the code’s value and format. It does not look up product names or prices, because that needs a product database.',
    tool: 'barcode-scan', stepsTitle: 'How to scan a barcode', steps: ['Press Start camera, or switch to Upload image.', 'Hold the barcode flat and fill the frame, with good light.', 'Read the value and format. Copy it or search for it online.'], faq: [10, 1, 11], related: ['/barcode-generator', '/qr-code-scanner', '/learn/qr-codes-vs-barcodes'],
  },
  {
    path: '/barcode-generator', title: 'Free Barcode Generator: Code 128, EAN-13, UPC-A', description: 'Create barcodes online: Code 128, EAN-13, UPC-A, EAN-8 and Code 39, with validation. Download PNG or SVG.',
    h1: 'Barcode generator', answer: 'SIKANA creates Code 128, EAN-13, UPC-A, EAN-8 and Code 39 barcodes and checks your input against each format. Download them as PNG or SVG. A generated barcode is not registered to any product: retail shelves need numbers issued through GS1, while Code 128 and Code 39 suit your own labels and inventory.',
    tool: 'barcode-create', stepsTitle: 'How to create a barcode', steps: ['Choose a barcode type. Code 128 accepts any text.', 'Enter the value. The tool tells you if it does not fit the format.', 'Download as PNG or SVG and print it at a size your scanner can read.'], faq: [10, 2], related: ['/barcode-scanner', '/qr-code-generator', '/learn/qr-codes-vs-barcodes'],
  },
  {
    path: '/wifi-qr-code-generator', title: 'Wi-Fi QR Code Generator: Share Your Password Safely', description: 'Make a Wi-Fi QR code so guests join your network by scanning. Works on iPhone and Android. Free, private, no account.',
    h1: 'Wi-Fi QR code generator', answer: 'A Wi-Fi QR code lets guests join your network by scanning instead of typing a password. Enter your network name, password and security type in SIKANA, then print or display the code. Your password is turned into the code on your device and is never sent anywhere.',
    tool: 'wifi', stepsTitle: 'How to make a Wi-Fi QR code', steps: ['Enter the exact network name (it is case sensitive).', 'Enter the password and choose the security type, usually WPA.', 'Download the code and place it where guests will see it.'], faq: [7, 9], related: ['/qr-code-generator', '/learn/wifi-qr-code', '/business'],
  },
];

export const ARTICLES: Article[] = [
  {
    slug: 'what-is-a-qr-code', title: 'What Is a QR Code and How Does It Work?', description: 'A plain explanation of QR codes: what they store, how phones read them and why they still work when damaged.', updated: '2026-12-06',
    summary: 'A QR code is a two-dimensional barcode that stores data, such as a web address, as a pattern of squares a phone camera can read.',
    blocks: [
      { p: ['A QR code (Quick Response code) is a two-dimensional barcode. It stores data, most often a web address, as a grid of black and white squares that a phone camera can read in a moment. Denso Wave created it in 1994 to track car parts.'] },
      { h: 'What can a QR code hold?', ul: ['A website address', 'Plain text', 'Wi-Fi network details', 'A contact card (vCard)', 'An email, phone number or SMS', 'A map location'] },
      { h: 'How does it work?', p: ['Three large squares in the corners tell the camera where the code is and which way it faces. The rest of the grid encodes your data along with extra recovery data. That recovery data is why a code can still scan when it is dirty or partly covered.'] },
      { h: 'Error correction levels', ul: ['Low recovers about 7% of damage', 'Medium about 15%', 'Quartile about 25%', 'High about 30%'], p: ['Higher levels make the code denser. Use High when you place a logo in the middle.'] },
    ], cta: { to: '/qr-code-generator', label: 'Create a QR code' },
  },
  {
    slug: 'how-to-scan-a-qr-code', title: 'How to Scan a QR Code With Your Phone', description: 'Scan QR codes on iPhone and Android with the camera app, or use an online scanner, including from a screenshot.', updated: '2026-12-06',
    summary: 'Open your camera, point it at the code and tap the link that appears. For codes in screenshots, use a scanner that accepts images.',
    blocks: [
      { h: 'With the camera app', p: ['On most recent iPhones and Android phones, open the camera and hold it steady over the code. A notification or link appears. Tap it.'] },
      { h: 'With an online scanner', p: ['Open the SIKANA scanner, allow camera access and fit the code in the frame. It also shows the destination before you open it, which the camera app often does not.'] },
      { h: 'From a screenshot or photo', p: ['If the code is already on your phone, you cannot point a camera at it. Choose Upload image in the scanner and select the screenshot instead.'] },
      { h: 'If it will not scan', ul: ['Move closer or further away', 'Turn on the flashlight in dim light', 'Clean the lens', 'Make sure the whole code, including its blank border, is visible'] },
    ], cta: { to: '/qr-code-scanner', label: 'Open the scanner' },
  },
  {
    slug: 'how-to-create-a-qr-code', title: 'How to Create a QR Code for Free', description: 'Make a QR code for a link, text or contact in a minute, then download it as PNG or SVG and test it.', updated: '2026-12-06',
    summary: 'Choose the content type, enter the details, check the preview and download. Always test the printed code before you share it.',
    blocks: [
      { h: 'Steps', ul: ['Pick a type: website, text, Wi-Fi, WhatsApp, contact and others', 'Enter the details and watch the preview', 'Optional: change colors, shape, logo and frame', 'Download PNG for screens and documents, SVG for print'] },
      { h: 'Before you print', ul: ['Scan it with two different phones', 'Keep strong contrast, dark code on a light background', 'Leave a blank border around the code', 'Print it at least about 2 cm (1 inch) wide, larger for distance'] },
      { h: 'Static or dynamic?', p: ['Codes made without an account are static. They never expire but cannot be edited. If you may change the destination later, make a dynamic code instead.'] },
    ], cta: { to: '/qr-code-generator', label: 'Create a QR code' },
  },
  {
    slug: 'wifi-qr-code', title: 'How to Create a Wi-Fi QR Code', description: 'Let guests join your Wi-Fi by scanning a code. What to enter, how it works and how to keep it secure.', updated: '2026-12-06',
    summary: 'A Wi-Fi QR code stores your network name, password and security type so a phone can join without typing.',
    blocks: [
      { h: 'What you need', ul: ['The exact network name (SSID)', 'The password', 'The security type, usually WPA or WPA2'] },
      { h: 'How it works', p: ['The code stores text in a standard format, WIFI:T:WPA;S:NetworkName;P:Password;;. Phone cameras recognise it and offer to join the network.'] },
      { h: 'Keep it safe', p: ['Anyone who can see the code can read the password from it. Use a guest network for public places and change the password if it leaks.'] },
    ], cta: { to: '/wifi-qr-code-generator', label: 'Make a Wi-Fi QR code' },
  },
  {
    slug: 'whatsapp-qr-code', title: 'How to Create a WhatsApp QR Code', description: 'Send customers straight into a WhatsApp chat with your business by scanning a QR code.', updated: '2026-12-06',
    summary: 'A WhatsApp QR code opens a chat with your number, with an optional first message already typed.',
    blocks: [
      { h: 'How to make one', ul: ['Choose WhatsApp in the generator', 'Enter your number with the country code and no spaces, for example 250788000000', 'Add an optional opening message', 'Download, print and test'] },
      { h: 'How it works', p: ['The code contains a wa.me link, such as https://wa.me/250788000000. Scanning opens WhatsApp with a chat to that number.'] },
      { h: 'Good places to use it', ul: ['Shop counters and receipts', 'Posters and flyers', 'Business cards', 'Delivery packaging'] },
    ], cta: { to: '/qr-code-generator', label: 'Create a WhatsApp QR code' },
  },
  {
    slug: 'static-vs-dynamic-qr-codes', title: 'Static vs Dynamic QR Codes Explained', description: 'The difference between static and dynamic QR codes, and how to choose.', updated: '2026-12-06',
    summary: 'Static codes hold the data and never change. Dynamic codes hold a short link you can edit and track.',
    blocks: [
      { h: 'Static QR codes', ul: ['Store the data directly in the pattern', 'Work forever with no service behind them', 'Cannot be edited or tracked', 'Best for Wi-Fi, contacts and text'] },
      { h: 'Dynamic QR codes', ul: ['Store a short link that redirects to your destination', 'Destination can be changed after printing', 'Can be paused', 'Scan counts by day, device and country', 'Need the service and account to stay active'] },
      { h: 'Which should you choose?', p: ['If the content will never change, use static. If you print menus, posters or packaging and might update the link, or you want to know how many people scan, use dynamic.'] },
    ], cta: { to: '/business', label: 'See business tools' },
  },
  {
    slug: 'qr-codes-vs-barcodes', title: 'QR Codes vs Barcodes: What Is the Difference?', description: 'How QR codes and barcodes differ, and when to use each, including EAN-13, UPC-A and Code 128.', updated: '2026-12-06',
    summary: 'Barcodes are one-dimensional and hold short numbers. QR codes are two-dimensional and hold far more.',
    blocks: [
      { h: 'Barcodes', p: ['A barcode is a row of bars of different widths. It holds a short number or text. Common types:'], ul: ['EAN-13: 13 digits, used on products in most countries', 'UPC-A: 12 digits, used on products in North America', 'Code 128: any characters, good for shipping and inventory', 'Code 39: capital letters and digits, common in industry'] },
      { h: 'QR codes', p: ['A QR code is a grid that can hold thousands of characters, so it can carry a web address, contact or Wi-Fi details.'] },
      { h: 'Product barcodes need registration', p: ['A barcode image does not make a product valid for retail. Retail EAN and UPC numbers are issued through GS1. For your own inventory, Code 128 needs no registration.'] },
    ], cta: { to: '/barcode-generator', label: 'Create a barcode' },
  },
  {
    slug: 'are-qr-codes-safe', title: 'Are QR Codes Safe? How to Spot a Bad One', description: 'QR code scams, the warning signs to look for and how to check a link before you open it.', updated: '2026-12-06',
    summary: 'Scanning is safe, but the link inside can lead to a fake site. Check the address before you open it.',
    blocks: [
      { h: 'The real risk', p: ['A QR code is just a way to carry a link. A scammer can stick a fake code over a real one, or send one by message. The danger is the page it opens.'] },
      { h: 'Warning signs', ul: ['The website name looks slightly wrong or uses odd characters', 'The link is a shortener that hides the destination', 'It asks for a password, card or mobile money PIN right away', 'It starts a USSD code (like *123#) that moves money', 'The sticker looks pasted over another code'] },
      { h: 'What to do', ul: ['Read the address before you open it', 'Type the official address yourself for banks and payments', 'Never share one-time codes or PINs', 'Use a scanner that shows the destination first'] },
    ], cta: { to: '/qr-code-scanner', label: 'Scan with safety checks' },
  },
  {
    slug: 'qr-codes-for-small-businesses-in-rwanda', title: 'QR Codes for Small Businesses in Rwanda: Practical Ideas', description: 'Ways shops, restaurants, salons and event organisers can use QR codes: menus, WhatsApp, reviews and more.', updated: '2026-12-06',
    summary: 'Menus, WhatsApp chats, review links and event details are the simplest QR uses for a small business.',
    blocks: [
      { h: 'Four easy starts', ul: ['Menu: link to a menu page or PDF so you can update prices without reprinting', 'WhatsApp: let customers start a chat with one scan', 'Reviews: send happy customers straight to your Google review page', 'Events: link to details, a map or a registration form'] },
      { h: 'Make it work', ul: ['Say what the code does, for example “Scan for menu”', 'Print at a readable size with a clear border', 'Test on both Android and iPhone', 'Use a dynamic code for anything that may change'] },
      { h: 'A note on payments', p: ['A QR code that opens a payment link is only as safe as the payment provider behind it. Use links your provider gives you, and do not invent payment codes.'] },
    ], cta: { to: '/business', label: 'See business kits' },
  },
];
