// Captures TabQuest v2 screens (1440x900) against its dev server with the e2e API mock and demo merchant names.
// Run from this folder with tabquest-v2/node_modules linked here: OUT=<dir> npx playwright test -c pw.config.ts
// home-maya.png and ranks.png become public/shots/tabquest-{home,ranks}.webp; the rest feed the deep-dive video.
import "./rename"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { test, waitForLoaded } from "/home/uzuki_p/projects/_sandbox/tabquest-v2/e2e/support/test"
const OUT = process.env.OUT!
const HIDE = `[title^="Local dev server"]{display:none!important} *{caret-color:transparent!important}`
const boxes: Record<string, any> = {}
test.use({ allowedErrors: [/.*/] })
async function go(page: any, path: string) { await page.goto(path); await waitForLoaded(page); await page.addStyleTag({ content: HIDE }); await page.waitForTimeout(1200) }
const snap = async (page: any, n: string) => { await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/${n}.png` }) }
const box = async (n: string, loc: any) => { const b = await loc.boundingBox(); boxes[n] = b && { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2), w: Math.round(b.width), h: Math.round(b.height) } }
const pick = (name: string) => () => localStorage.setItem("tq-theme", "light")
test.afterAll(() => { const f = `${OUT}/boxes.json`; const old = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}; writeFileSync(f, JSON.stringify({ ...old, ...boxes }, null, 1)) })

test("guest", async ({ page }) => {
  await page.addInitScript(pick(""))
  await go(page, "/"); await snap(page, "home-dewi")
  const chip = page.getByRole("region", { name: "Who are you?" }).getByRole("button", { name: /\bMaya\b/ })
  await box("maya-chip", chip); await chip.click(); await page.mouse.move(700, 880); await page.waitForTimeout(600); await snap(page, "home-maya")
  const chunk = page.getByRole("button", { name: /^Maya, owes .*unpaid/ }).first()
  await box("maya-chunk", chunk); await chunk.hover(); await snap(page, "home-hover")
  await page.mouse.move(5, 5)
  await go(page, "/ranks"); await snap(page, "ranks")
  await go(page, "/bills"); await snap(page, "bills")
})

test.describe("admin", () => {
  test.use({ api: { as: "admin" } })
  test("pay", async ({ page }) => {
    await page.addInitScript(pick(""))
    await go(page, "/"); await snap(page, "pay-home")
    const btn = page.getByRole("button", { name: "Pay & confirm" }); await box("pay-btn", btn); await btn.click(); await snap(page, "pay-exact")
    const dlg = page.getByRole("dialog", { name: "Pay & confirm" })
    const r1k = dlg.getByRole("button", { name: /^Round 1k/ }); await box("pay-1k", r1k); await r1k.click(); await snap(page, "pay-1k")
    const first = dlg.getByRole("button", { name: /^#1 / }); await box("pay-first", first); await first.click(); await snap(page, "pay-first")
  })
  test("collect", async ({ page }) => {
    await page.addInitScript(pick(""))
    await go(page, "/admin"); await snap(page, "admin")
    const btn = page.getByRole("button", { name: /Collect all/ }); await box("collect-btn", btn); await btn.click(); await snap(page, "collect-0")
    const drawer = page.getByRole("dialog", { name: "Admin Collect All" })
    const input = drawer.getByLabel("Received amount").first(); await box("collect-input", input)
    await input.fill(""); await input.pressSequentially("15000", { delay: 60 }); await input.evaluate((e: any) => e.blur()); 
    await snap(page, "collect-typed")
    await box("collect-confirm", drawer.getByRole("button", { name: "Confirm payment" }).first())
  })
  test("receipt", async ({ page, browser }) => {
    const rp = await browser.newPage({ viewport: { width: 560, height: 860 } })
    await rp.setContent(`<body style="margin:0;background:#fff;font:20px/1.5 'Courier New',monospace;color:#222">
<div style="padding:36px 40px">
<div style="text-align:center;font-weight:700;font-size:28px">SATE PADANG AJO</div>
<div style="text-align:center">Jl. Gatot Subroto No. 88</div>
<div style="border-top:2px dashed #999;margin:18px 0"></div>
<div>Order #SP-40712 · 23/11/2026</div>
<div id="cust">Cust: Laras W. · 0813-5521-0907</div>
<div style="border-top:2px dashed #999;margin:18px 0"></div>
${[["2x Sate Padang", "56.000"], ["1x Kerupuk Jangek", "8.000"], ["3x Teh Talua", "45.000"], ["1x Es Jeruk", "9.000"]].map(([a, b]) => `<div style="display:flex;justify-content:space-between"><span>${a}</span><span>${b}</span></div>`).join("")}
<div style="border-top:2px dashed #999;margin:18px 0"></div>
<div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>118.000</span></div>
<div style="display:flex;justify-content:space-between"><span>Delivery</span><span>8.000</span></div>
<div style="display:flex;justify-content:space-between"><span>Promo</span><span>-49.000</span></div>
<div style="display:flex;justify-content:space-between;font-weight:700;font-size:24px"><span>TOTAL</span><span>77.000</span></div>
<div style="border-top:2px dashed #999;margin:18px 0"></div>
<div id="drv">Driver: Budi Hartono · B 4129 KXY</div>
<div style="text-align:center;margin-top:18px">Terima kasih!</div></div></body>`)
    const rel = async (sel: string) => rp.locator(sel).evaluate((e: any) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
    const cust = await rel("#cust"), drv = await rel("#drv")
    await rp.screenshot({ path: `${OUT}/receipt-src.png` }); await rp.close()
    await page.addInitScript(pick(""))
    await go(page, "/admin/bills/new")
    await page.locator('input[type="file"]').first().setInputFiles(`${OUT}/receipt-src.png`)
    await snap(page, "receipt-picked")
    const open = page.getByRole("button", { name: /Crop & censor/ }).first(); await box("receipt-open", open); await open.click(); await snap(page, "editor-0")
    const img = page.getByTestId("image-editor-viewport").locator("img").first()
    const ib = (await img.boundingBox())!
    const s = ib.width / 560
    const drag = async (n: string, r: any) => {
      const x1 = ib.x + (r.x - 8) * s, y1 = ib.y + (r.y - 4) * s, x2 = ib.x + (r.x + r.w + 8) * s, y2 = ib.y + (r.y + r.h + 4) * s
      boxes[n] = { x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(x2), y2: Math.round(y2) }
      await page.mouse.move(x1, y1); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 12 }); await page.mouse.up()
    }
    await drag("cens-1", cust); await page.mouse.move(5, 300); await snap(page, "editor-1")
    await drag("cens-2", drv); await page.mouse.move(5, 300); await snap(page, "editor-2")
    const apply = page.getByRole("button", { name: /Apply|Done|Save/ }).last(); await box("editor-apply", apply); await apply.click(); await snap(page, "receipt-applied")
  })
})
