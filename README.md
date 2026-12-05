# Expend

Expend is a personal expense tracker for Indonesian rupiah. Type a line such as `Kopi Kenangan 25000 BCA two drinks`, or choose a transfer receipt from your device. Expend extracts the transaction details and opens an editable preview. You decide when to save the expense.

Your ledger stays in the browser profile where you created it. You can start recording expenses without an account and move your ledger to another device using a JSON backup.

![Expend interface for recording expenses from text and transfer receipts](public/og-image.png)

## Record your first expense

The interface is in Indonesian. The steps below include the labels you will see on screen.

1. Open **Catat** (Record). In **Baris pengeluaran** (Expense line), enter `Kopi Kenangan 25000 BCA two drinks`.
2. Select **Buat pratinjau transaksi** (Preview transaction). Check the date, the payee **Kopi Kenangan**, the amount **Rp 25.000**, the funding source **BCA**, and the note **two drinks**. You can edit any field.
3. Select **Simpan transaksi** (Save transaction). Your first entry appears in the ledger as `EXP-000001`. If another entry has the same date, payee, amount, and funding source, Expend warns you about a possible duplicate. You can still save a separate payment with the same details.

| View | What you can do |
| --- | --- |
| **Catat** (Record) | Enter an expense, read a receipt, review a draft, or browse recent entries. An unfinished line stays in the composer when you switch views. |
| **Daftar** (List) | Search, sort, edit, and delete transactions. Filter by date or funding source. |
| **Dasbor** (Dashboard) | Review month-to-date spending, compare it with the same period last month, and explore spending charts. |
| **Pengaturan** (Settings) | Change the theme, check browser storage, export or restore data, and see the application version. |

The eye button masks amounts on screen as **•••••**. Exported files contain the original amounts.

## Text input

Enter one expense per line in the following order. Brackets indicate optional fields.

```text
[date] payee amount funding-source [note]
```

| Example | Expected result |
| --- | --- |
| `Mitra 10 50000 BCA supplies` | Payee **Mitra 10**, amount Rp 50,000, paid from BCA. |
| `12/11 Coffee 25 rb cash` | November 12 of the current year, Rp 25,000 paid in cash. |
| `2026-01-05 Rent 1,5jt Mandiri room` | January 5, 2026, Rp 1,500,000 paid from Mandiri, with **room** as the note. |

- **Date.** Put the date first. Use day/month, day/month/year, or `YYYY-MM-DD`. With no date, Expend uses today in Western Indonesian Time (WIB, Asia/Jakarta). An invalid calendar date triggers a warning. A future date must be corrected before saving.
- **Amount.** Enter a whole number of rupiah between 1 and 999,999,999,999. The parser accepts forms such as `100000`, `Rp 100.000`, `50rb` (50 thousand), and `1,5 jt` (1.5 million). A fractional result such as `100,50` is rejected.
- **Funding source.** Put the bank or wallet immediately after the amount. Recognized sources include Mandiri, BCA, BRI, BNI, Jago, SeaBank, GoPay, OVO, DANA, ShopeePay, and Tunai (cash). Aliases include `livin`, `brimo`, and `cash`. Select **Lainnya** (Other) in the preview to enter a custom source.
- **Payee and note.** Payee names may contain spaces and numbers. The payee and funding source can each contain up to 80 characters, and the optional note can contain up to 200. If several amounts appear alongside funding sources, check the warning and confirm the intended pair.

## Read a transfer receipt

In **Catat**, select the image button and choose a receipt. Tesseract.js reads the image locally in your browser. On first use, you need an internet connection to download the OCR engine and its Indonesian and English language data from the application host.

Expend recognizes receipt layouts from Mandiri/Livin, BCA, BRI, Jago, SeaBank, and GoPay. For other layouts, it looks for field labels. Check the payee, date, total debited, and funding source in the preview. A blurry image or an unfamiliar layout can leave fields empty. If Expend detects a failed, pending, or refunded payment, confirm that the money actually left your account before recording it.

## Back up and restore your ledger

Transactions are stored in IndexedDB. Clearing site data removes both the ledger and its local restore snapshot. In **Pengaturan**, you can request persistent browser storage and download a copy to keep outside the browser.

| Goal | Action in Settings | What it contains |
| --- | --- | --- |
| Back up the ledger or move to another device | **Unduh backup JSON** (Download JSON backup) | All transactions, including transaction numbers, UUIDs, and creation times. The file is unencrypted. |
| Open transactions in a spreadsheet | **Unduh CSV** (Download CSV) | All transactions across six columns, including entries outside the active filter. Transaction numbers are included. UUIDs and creation times are available in JSON. |
| Undo the latest restore | **Pulihkan snapshot sebelum restore** (Restore previous snapshot) | The local ledger as it stood before replacement. The snapshot is available in the browser that performed the restore. |

**Restoring a file replaces the entire ledger on the destination device.** Open **Pengaturan**, choose a CSV or JSON file exported from Expend, review the summary, and select **Ganti semua data** (Replace all data). Expend validates the file and saves a local snapshot before replacing transactions. If validation fails, the import stops. Keep separate JSON backups if you need several points in time.

CSV exports use UTF-8 with a byte order mark, dates in `YYYY-MM-DD` format, and integer amounts without thousands separators. Keep the original column names and order when preparing a file for import.

```csv
nomor transaksi unik,tanggal,penerima,nominal,sumber dana,keterangan tambahan
```

Transaction numbers such as `EXP-000001` can be reused after deletion. Use the UUID in a JSON backup when you need to match the same transaction across files.

## Install and use offline

Open the application over HTTPS. If your browser supports installing progressive web apps, select its install option. Once the production app has loaded and its service worker is active, you can reopen Expend and record expenses offline. To read receipts offline, use OCR once while connected so the browser can cache the required files.

On supported Android browsers, you can send a receipt to an installed copy of Expend from the image share menu. You can also select the image directly in **Catat**.

## Run locally

Use Node.js 22 as specified in `.nvmrc`, along with npm. From the repository root, run the following commands and open the address printed by Vite. No API keys or backend setup are required.

```sh
npm ci
npm run dev
```

To test the production build and its offline cache, run:

```sh
npm run build
npm run preview
```

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript types. |
| `npm test` | Run Vitest unit tests for parsing, validation, and data handling. |
| `npm run build` | Check types, build the production app in `dist/`, and prepare the service worker cache. |
| `npm audit --audit-level=high` | Audit dependencies using the same failure threshold as CI. |
| `npx playwright install chromium` | Install the browser used by the end-to-end suite. |
| `npm run test:e2e` | Build and serve the production app on port 4174, then test user workflows in Chromium. |

### Project structure and deployment

The interface uses React and TypeScript. Dexie manages IndexedDB, Vite builds the static assets, and the service worker handles offline caching and images shared with the app.

| Location | Contents |
| --- | --- |
| `src/components/` | Recording, ledger, and dashboard views, plus dialogs and settings. |
| `src/lib/` | Text and receipt parsers, OCR, validation, storage, import, and export. |
| `public/` and `scripts/` | PWA manifest, service worker, OCR language data, and build-time asset preparation. |
| `e2e/` | Browser tests for recording expenses, restoring data, reading receipts, and working offline. |

For Cloudflare Pages or another static host, set the build command to `npm run build` and publish the contents of `dist/` at the domain root over HTTPS. Asset and service worker paths start with `/`. Navigation between views uses URL fragments.

### Application version

The `version` field in [package.json](package.json) is the source of the application's semantic version. Settings reads it through [version.ts](src/lib/version.ts). A Playwright test checks that the displayed version matches the package version. To update both the package metadata and lockfile, run `npm version <version> --no-git-tag-version`.

## References and credits

Product requirements and design decisions are documented in the [product requirements document](PRD.md) and [design guide](DESIGN.md). Code quality reports are available on [SonarQube Cloud](https://sonarcloud.io/project/overview?id=eiaiproject_Expend).

The visual design draws on [antislop](https://github.com/miqdadbadjuber/anti-slop) by miqdadbadjuber and [unslop](https://heydamir.design/unslop) by Damir Sokolovsky (CC BY 4.0). Icons are from [Lucide](https://lucide.dev).
