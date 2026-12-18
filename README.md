# QRNest

A free, responsive, browser-based QR code generator. No account, no signup, and QR content is not uploaded to a QRNest server.

## QR types
- Website URLs and custom profile links
- Plain text
- Phone calls
- Wi-Fi access (WPA/WPA2/WPA3, WEP, open and hidden networks)
- Email with subject and message
- SMS with prefilled message
- WhatsApp chat with optional prefilled message
- Contact cards (vCard 3.0)
- Map locations using latitude and longitude
- Calendar events (iCalendar)
- Facebook, Instagram, YouTube, TikTok, LinkedIn, Telegram and X profiles
- Bitcoin payment URI

## Customization and export
- Foreground and background colors
- Image size (200–1200 px)
- Quiet-zone margin and error correction level
- Download PNG or SVG
- Copy the encoded content

## Privacy and compatibility
QR data is generated locally in the browser. The QR library is loaded from cdnjs, so an internet connection is required to load the generator. Some QR types (such as Wi-Fi, vCard, calendar and Bitcoin) depend on the scanning app's support for their standard formats. Always test a QR code with the target device/app before printing or distributing it. Avoid putting passwords or sensitive data in a QR code unless you intend to share them.

## Run locally
Open `index.html` in a modern browser with an internet connection.

## Deploy with GitHub Pages
1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then save.
4. Site: https://west05193-cell.github.io/QRNEST-/

## Technology
HTML, CSS, JavaScript and [node-qrcode](https://github.com/soldair/node-qrcode).
