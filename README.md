# QRNest

A free, responsive QR code generator for websites, text, phone numbers, and Wi-Fi networks.

## Features
- Generate QR codes for URLs, plain text, phone numbers, and Wi-Fi access.
- Customize foreground color, background color, and image dimensions.
- Download generated codes as PNG files.
- Client-side generation: content is processed in the browser and is not sent to a QRNest server.
- No account or sign-up required.

## Run locally
Open `index.html` in a modern browser. The QR generation library is loaded from cdnjs, so an internet connection is required.

## Deploy with GitHub Pages
1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the `main` branch and `/(root)`, then save.
4. After GitHub finishes publishing, the site should be available at:
   https://west05193-cell.github.io/QRNEST-/

## Privacy
QR content is encoded locally in the browser. It is not uploaded to a QRNest backend. The QR code itself may contain sensitive information (especially Wi-Fi passwords), so share downloaded codes carefully.

## Technology
HTML, CSS, JavaScript, and [QRCode.js / node-qrcode browser build](https://github.com/soldair/node-qrcode).