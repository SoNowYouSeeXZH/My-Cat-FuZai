// Run with Playwright MCP browser_run_code_unsafe's filename parameter.
// Every write is isolated in a new, temporary browser context.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- MCP evaluates this function expression.
async (sessionPage) => {
  const browser = sessionPage.context().browser();
  const origin = "http://localhost:3000";
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const results = [];
  const requests = [];
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const inputBackup = (payload) => page.locator("#backup input[type=file]").setInputFiles({
    name: "diary-backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)),
  });
  const rows = () => page.evaluate(() => new Promise((resolve, reject) => {
    const open = indexedDB.open("fuzai-photo-diary", 1);
    open.onsuccess = () => {
      const db = open.result;
      const request = db.transaction("photos").objectStore("photos").getAll();
      request.onsuccess = () => {
        resolve(request.result.map(({ image, ...row }) => ({ ...row, imageSize: image.size, imageType: image.type, blob: image instanceof Blob })));
        db.close();
      };
      request.onerror = () => reject(request.error);
    };
    open.onerror = () => reject(open.error);
  }));
  page.on("request", (request) => requests.push({ url: request.url(), method: request.method() }));
  try {
    await page.goto(origin);
    await page.getByText("猫咪的第一篇日记，等你来写", { exact: true }).waitFor();
    assert(await page.locator("[data-diary-cover]").isVisible(), "Empty album is missing its diary cover");
    assert(!(await page.locator("body").innerText()).includes("福仔"), "Generic site still has a hard-coded pet name");
    const sectionOrder = await page.evaluate(() => [...document.querySelector("main .xhs-shell").querySelectorAll(":scope > section")].map((section) => section.id || "hero"));
    assert(JSON.stringify(sectionOrder) === JSON.stringify(["hero", "gallery", "upload", "cat-keeper", "backup", "notes"]), "Homepage sections are not ordered by diary priority");
    assert(!await page.locator("#gallery #notes").count(), "Knowledge notes must not interrupt the photo timeline");
    results.push("首页照片优先、知识日记独立放在最后");
    const png = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 2560; canvas.height = 1600;
      const context = canvas.getContext("2d");
      const gradient = context.createLinearGradient(0, 0, 2560, 1600);
      gradient.addColorStop(0, "#f8d5c4"); gradient.addColorStop(1, "#a8d8ea");
      context.fillStyle = gradient; context.fillRect(0, 0, 2560, 1600);
      return canvas.toDataURL("image/png").split(",")[1];
    });
    await page.locator("input[name=title]").fill("本地测试 · 猫咪打盹");
    await page.locator("textarea[name=note]").fill("这段日记与照片一起留在本机。");
    await page.locator("input[name=photo]").setInputFiles({ name: "cat.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    await page.getByRole("button", { name: /保存到本机/ }).click();
    await page.getByText("已保存到当前浏览器，猫咪的新日记记好啦。", { exact: true }).waitFor();
    assert(await page.locator("[data-diary-cover]").count() === 0, "The cover should give way to the latest real photo");
    const saved = await rows();
    assert(saved.length === 1 && saved[0].blob && saved[0].pet_name === "猫咪", "Blob storage/default cat name failed");
    assert(saved[0].imageSize < Buffer.from(png, "base64").length, "Local compression failed");
    const dimensions = await page.evaluate(async () => {
      const image = document.querySelector("#gallery .xhs-photo-card img");
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    });
    assert(dimensions.width <= 1920 && dimensions.height <= 1920, "Image was not downscaled");
    await page.reload();
    await page.locator("#gallery").getByRole("heading", { name: "本地测试 · 猫咪打盹", exact: true }).waitFor();
    results.push("本地 Blob 保存、压缩、默认猫名、刷新持久化");

    const secondTab = await context.newPage();
    await secondTab.goto(origin);
    await secondTab.locator("#gallery").getByRole("heading", { name: "本地测试 · 猫咪打盹", exact: true }).waitFor();
    await page.locator("#gallery a[href*=photos]").first().click();
    await page.waitForURL("**/photos/view/?id=*");
    assert(new URL(page.url()).pathname === "/photos/view/", "Static detail route failed");
    for (const title of ["第一次本地修改", "第二次本地修改"]) {
      await page.locator("input[name=title]").fill(title);
      await page.getByRole("button", { name: "保存修改", exact: true }).click();
      await page.getByRole("heading", { name: title, exact: true }).waitFor();
      await page.getByText("文字修改已保存到本机。", { exact: true }).waitFor();
      await secondTab.locator("#gallery").getByRole("heading", { name: title, exact: true }).waitFor();
    }
    await secondTab.locator("#gallery a[href*=photos]").first().click();
    await secondTab.waitForURL("**/photos/view/?id=*");
    await page.locator("input[name=title]").fill("这份未保存的草稿不能丢");
    await secondTab.locator("input[name=title]").fill("其他页面的修改");
    await secondTab.getByRole("button", { name: "保存修改", exact: true }).click();
    await page.getByText(/其他页面更新了这条日记，已保留你正在编辑的草稿/).waitFor();
    assert(await page.locator("input[name=title]").inputValue() === "这份未保存的草稿不能丢", "External update erased the draft");
    await page.getByRole("button", { name: "放弃草稿，使用最新文字", exact: true }).click();
    assert(await page.locator("input[name=title]").inputValue() === "其他页面的修改", "Conflict resolution failed");
    await page.locator("input[name=title]").fill("第二次本地修改");
    await page.getByRole("button", { name: "保存修改", exact: true }).click();
    await page.getByRole("heading", { name: "第二次本地修改", exact: true }).waitFor();
    await secondTab.getByRole("link", { name: "返回相册", exact: true }).click();
    results.push("跨标签修改保留未保存草稿并提示冲突");
    await page.reload();
    await page.getByRole("heading", { name: "第二次本地修改", exact: true }).waitFor();
    const detailUrl = page.url();
    await page.getByRole("link", { name: "返回相册", exact: true }).click();
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "导出完整备份", exact: true }).click();
    const download = await downloadEvent;
    assert(download.suggestedFilename().endsWith(".json"), "Download not generated");
    const backup = await page.locator("#backup a[download]").evaluate((link) => fetch(link.href).then((response) => response.json()));
    assert(backup.photos.length === 1 && backup.photos[0].image_data_url.startsWith("data:image/"), "Backup did not include image content");
    results.push("静态详情、连续编辑、跨标签同步、完整备份下载");

    let acceptDelete = false;
    page.on("dialog", (dialog) => acceptDelete ? dialog.accept() : dialog.dismiss());
    await page.goto(detailUrl);
    await page.getByRole("button", { name: "删除这条记录", exact: true }).click();
    assert(await page.getByRole("heading", { name: "第二次本地修改", exact: true }).isVisible(), "Cancel deletion failed");
    acceptDelete = true;
    await page.getByRole("button", { name: "删除这条记录", exact: true }).click();
    await page.getByText("猫咪的第一篇日记，等你来写", { exact: true }).waitFor();
    await secondTab.getByText("猫咪的第一篇日记，等你来写", { exact: true }).waitFor();
    await inputBackup(backup);
    await page.getByText("已恢复 1 条日记，跳过 0 条已有记录。原有日记没有被覆盖。", { exact: true }).waitFor();
    await secondTab.locator("#gallery").getByRole("heading", { name: "第二次本地修改", exact: true }).waitFor();
    const old = structuredClone(backup);
    old.photos[0].title = "不覆盖已有文字";
    await inputBackup(old);
    await page.getByText("已恢复 0 条日记，跳过 1 条已有记录。原有日记没有被覆盖。", { exact: true }).waitFor();
    assert((await rows())[0].title === "第二次本地修改", "Import overwrote an existing record");
    const damaged = { ...backup, photos: [
      { ...backup.photos[0], id: "00000000-0000-4000-8000-000000000091" },
      { ...backup.photos[0], id: "00000000-0000-4000-8000-000000000092", image_data_url: "https://example.com/bad.png" },
    ] };
    await inputBackup(damaged);
    await page.locator("#backup [role=alert]").waitFor();
    assert((await rows()).length === 1, "Corrupt import partially wrote records");
    results.push("删除取消与确认、备份恢复、重复导入不覆盖、坏备份不部分写入");

    await page.evaluate(() => {
      window.diaryOriginalAdd = IDBObjectStore.prototype.add;
      let adds = 0;
      IDBObjectStore.prototype.add = function (...args) {
        if (++adds === 2) throw new DOMException("Test quota failure", "QuotaExceededError");
        return window.diaryOriginalAdd.apply(this, args);
      };
    });
    await inputBackup({ ...backup, photos: [
      { ...backup.photos[0], id: "00000000-0000-4000-8000-000000000093" },
      { ...backup.photos[0], id: "00000000-0000-4000-8000-000000000094" },
    ] });
    await page.locator("#backup [role=alert]").getByText(/存储空间不足/).waitFor();
    assert((await rows()).length === 1, "Quota failure did not roll back the whole transaction");
    await page.evaluate(() => { IDBObjectStore.prototype.add = window.diaryOriginalAdd; delete window.diaryOriginalAdd; });
    await page.locator("input[name=title]").fill("失败时保留的草稿");
    await page.locator("input[name=photo]").setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("broken") });
    await page.getByRole("button", { name: /保存到本机/ }).click();
    await page.getByText(/图片格式或文件头无法识别/).waitFor();
    assert(await page.locator("input[name=title]").inputValue() === "失败时保留的草稿", "Failed save cleared the draft");
    results.push("容量失败整批回滚、图片损坏报错、失败保留草稿");

    await secondTab.close();
    // Insert only test records to exercise count-based backup splitting.
    await page.evaluate(() => new Promise((resolve, reject) => {
      const open = indexedDB.open("fuzai-photo-diary", 1);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction("photos", "readwrite");
        const store = tx.objectStore("photos");
        const request = store.getAll();
        request.onsuccess = () => {
          const binary = atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aVv0AAAAASUVORK5CYII=");
          const image = new Blob([Uint8Array.from(binary, (character) => character.charCodeAt(0))], { type: "image/png" });
          for (let index = 100; index < 2100; index++) {
            store.add({ ...request.result[0], image, id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}` });
          }
        };
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onabort = () => reject(tx.error);
      };
    }));
    await page.getByRole("button", { name: "导出完整备份", exact: true }).click();
    await page.getByText(/已生成第 1 份备份，相册尚未备份完/).waitFor();
    const parts = [];
    const readPart = () => page.locator("#backup a[download]").evaluate(async (link) => {
      const blob = await fetch(link.href).then((response) => response.blob());
      return { size: blob.size, count: JSON.parse(await blob.text()).photos.length };
    });
    parts.push(await readPart());
    await page.getByRole("button", { name: "已保存这一份，准备下一份", exact: true }).click();
    await page.getByText(/全部 2 份备份已生成/).waitFor();
    parts.push(await readPart());
    assert(parts.length === 2 && parts[0].count === 2000 && parts[1].count === 1, `Backup splitting lost records: ${JSON.stringify(parts)}`);
    results.push("2001 条日记完整分卷导出（2000＋1）");

    const unsupported = await context.newPage();
    await unsupported.addInitScript(() => Object.defineProperty(window, "indexedDB", { value: undefined, configurable: true }));
    await unsupported.goto(origin);
    await unsupported.locator("#gallery [role=alert]").waitFor();
    assert(await unsupported.getByRole("button", { name: /保存到本机/ }).isDisabled(), "Unavailable storage still allowed writes");
    assert(!await unsupported.getByText("猫咪的第一篇日记，等你来写", { exact: true }).isVisible(), "Storage failure was treated as empty");
    await unsupported.close();
    const missing = await context.newPage();
    await missing.goto(`${origin}/photos/view/?id=missing`);
    await missing.getByRole("heading", { name: "这张照片不在当前浏览器里", exact: true }).waitFor();
    await missing.close();
    await inputBackup({
      ...backup,
      photos: [{
        ...backup.photos[0], id: "00000000-0000-4000-8000-000000000099",
        title: "旧备份中的福仔日记", pet_name: "福仔",
      }],
    });
    await page.getByText("已恢复 1 条日记，跳过 0 条已有记录。原有日记没有被覆盖。", { exact: true }).waitFor();
    const legacy = (await rows()).find((row) => row.id === "00000000-0000-4000-8000-000000000099");
    assert(legacy?.pet_name === "福仔" && legacy?.title === "旧备份中的福仔日记", "Rename changed existing pet names or broke legacy backups");
    results.push("通用默认名称为猫咪，旧备份与已保存猫名保持兼容");
    assert(!requests.some((request) => request.method === "POST" || request.url.includes("supabase.co")), "Photo operation sent backend requests");
    results.push("存储不可用与空库区分、缺失详情提示、无后端上传请求");
    return results;
  } finally {
    await context.close();
  }
}
