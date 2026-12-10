import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import ExcelJS from "exceljs";
import { prisma } from "../lib/db/prisma";
import { hashPassword } from "../lib/core/password";
import { processNextDataset } from "../lib/modules/datasets/dataset-processing.service";
import * as loginRoute from "../app/api/v1/auth/login/route";
import * as meRoute from "../app/api/v1/auth/me/route";
import * as logoutRoute from "../app/api/v1/auth/logout/route";
import * as datasetsRoute from "../app/api/v1/datasets/route";
import * as datasetRoute from "../app/api/v1/datasets/[id]/route";
import * as processRoute from "../app/api/v1/datasets/[id]/process/route";
import * as housesRoute from "../app/api/v1/houses/route";
import * as houseRoute from "../app/api/v1/houses/[id]/route";
import * as correctionRoute from "../app/api/v1/houses/[id]/correction/route";
import * as statsRoute from "../app/api/v1/program-statistics/[tahun]/route";
import * as draftRoute from "../app/api/v1/publications/draft/route";
import * as approveRoute from "../app/api/v1/publications/[id]/approve/route";
import * as unpublishRoute from "../app/api/v1/publications/[id]/unpublish/route";
import * as publicRoute from "../app/api/v1/public/summary/route";
import * as usersRoute from "../app/api/v1/users/route";
import * as userRoute from "../app/api/v1/users/[id]/route";

process.env.JWT_SECRET = randomUUID() + randomUUID();
const suffix = randomUUID(); const year = 2099;
const userIds: number[] = []; const datasetIds: number[] = []; const emails: string[] = [];
let statsId: number | undefined;
const password = "synthetic-test-password-123";
function req(path: string, method = "GET", token?: string, data?: unknown) {
  return new Request(`http://localhost/api/v1/${path}`, { method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(data ? { "Content-Type": "application/json" } : {}) },
    body: data ? JSON.stringify(data) : undefined });
}
async function body(response: Response, status = 200) {
  const data = await response.text(); assert.equal(response.status, status, data); return data ? JSON.parse(data) : null;
}
const ctx = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
try {
  assert.equal(await prisma.statistikProgram.count({ where: { tahun: year } }), 0, "Tahun uji sudah digunakan");
  assert.equal(await prisma.publikasi.count({ where: { tahun: year } }), 0, "Test year already used");
  const adminEmail = `api-smoke-${suffix}@example.invalid`; emails.push(adminEmail);
  const admin = await prisma.user.create({ data: { nama: "API smoke admin", email: adminEmail, passwordHash: await hashPassword(password), role: "ADMIN" } }); userIds.push(admin.id);
  const adminLogin = await body(await loginRoute.POST(req("auth/login", "POST", undefined, { email: adminEmail, password })));
  const adminToken = adminLogin.data.token;
  assert.equal((await body(await meRoute.GET(req("auth/me", "GET", adminToken)))).data.id, admin.id);
  const staffEmail = `staff-smoke-${suffix}@example.invalid`; emails.push(staffEmail);
  const staff = (await body(await usersRoute.POST(req("users", "POST", adminToken, { nama: "API smoke staff", email: staffEmail, password, role: "PETUGAS" })), 201)).data;
  userIds.push(staff.id); assert.ok(!("passwordHash" in staff));
  const staffToken = (await body(await loginRoute.POST(req("auth/login", "POST", undefined, { email: staffEmail, password })))).data.token;
  await body(await usersRoute.GET(req("users", "GET", staffToken)), 403);
  await body(await datasetsRoute.GET(req("datasets")), 401);
  await body(await datasetsRoute.GET(req("datasets", "GET", adminToken)), 200);
  const wb = new ExcelJS.Workbook(); const sheet = wb.addWorksheet("input");
  sheet.addRow(["nama", "nik", "atap", "dinding", "lantai", "kolom_balok", "kecukupan_ruang", "status_penanganan", "tahun_bantuan_terakhir"]);
  sheet.addRow(["PRIVATE_SENTINEL", "1234567890123456", "Genteng", "GRC", "Tanah", "Tidak Ada", "Rusak Sedang", "sudah ditangani", 2096]);
  sheet.addRow(["PRIVATE_SENTINEL", "1234567890123456", "Genteng", "Tembok", "Plesteran", "Tidak Ada", "Baik", null, null]);
  const form = new FormData(); form.set("file", new File([await wb.xlsx.writeBuffer()], "private-source.xlsx"));
  for (const [key, value] of Object.entries({ nama: "Synthetic smoke dataset", tahun: String(year), kecamatan: "Contoh", desa: "Contoh", is_dummy: "true" })) form.set(key, value);
  const uploaded = (await body(await datasetsRoute.POST(new Request("http://localhost/api/v1/datasets", { method: "POST", headers: { Authorization: `Bearer ${staffToken}` }, body: form })), 201)).data;
  datasetIds.push(uploaded.id); assert.equal(uploaded.jumlahBarisValid, 2);
  await body(await processRoute.POST(req("datasets/process", "POST", staffToken), ctx(uploaded.id)), 202);
  await body(await processRoute.POST(req("datasets/process", "POST", staffToken), ctx(uploaded.id)), 202);
  assert.equal(await processNextDataset(uploaded.id), true);
  assert.equal((await body(await datasetRoute.GET(req("datasets", "GET", staffToken), ctx(uploaded.id)))).data.status, "SELESAI");
  const completed = await body(await datasetsRoute.GET(req("datasets?status=SELESAI&limit=100", "GET", staffToken)));
  assert.ok(completed.data.some((row: { id: number }) => row.id === uploaded.id));
  assert.ok(completed.data.every((row: { status: string }) => row.status === "SELESAI"));
  await body(await datasetsRoute.GET(req("datasets?status=unknown", "GET", staffToken)), 422);
  const list = await body(await housesRoute.GET(req(`houses?dataset_id=${uploaded.id}`, "GET", staffToken)));
  assert.deepEqual(list.data.map((h: { skor_dinas: number }) => h.skor_dinas), [3.2, 2.75]);
  assert.equal(list.data[0].memenuhi_jeda_bantuan, false);
  assert.equal(list.data[1].memenuhi_jeda_bantuan, null);
  assert.equal(list.data[0].rank_model, null);
  assert.ok(!JSON.stringify(list).includes("PRIVATE_SENTINEL")); assert.ok(!JSON.stringify(list).includes("1234567890123456"));
  await body(await houseRoute.GET(req("houses", "GET", staffToken), ctx(list.data[0].id)));
  const corrected = await body(await correctionRoute.PUT(req("correction", "PUT", staffToken, { kategori_koreksi: "sedang", catatan: "Catatan sintetis" }), ctx(list.data[0].id)));
  assert.equal(corrected.data.koreksi.kategori_koreksi, "sedang");
  const cleared = await body(await correctionRoute.PUT(req("correction", "PUT", staffToken, { kategori_koreksi: null, catatan: "Catatan tanpa kategori" }), ctx(list.data[0].id)));
  assert.equal(cleared.data.koreksi.kategori_koreksi, null);
  const partialVillage = await body(await housesRoute.GET(req(`houses?dataset_id=${uploaded.id}&desa=ont`, "GET", staffToken)));
  assert.equal(partialVillage.meta.total, 2);
  const ascending = await body(await housesRoute.GET(req(`houses?dataset_id=${uploaded.id}&sort=skor_dinas&direction=asc`, "GET", staffToken)));
  assert.deepEqual(ascending.data.map((h: { skor_dinas: number }) => h.skor_dinas), [2.75, 3.2]);
  const statistics = { total_rtlh: 20, kuota: 10, realisasi: 5, sumber: "Sumber sintetis", is_dummy: true, per_kecamatan: [{ kecamatan: "Contoh", total_rtlh: 20, kuota: 10, realisasi: 5 }] };
  const stats = await body(await statsRoute.PUT(req("statistics", "PUT", adminToken, statistics), { params: Promise.resolve({ tahun: String(year) }) })); statsId = stats.data.id;
  const draft = (await body(await draftRoute.POST(req("draft", "POST", adminToken, { dataset_id: uploaded.id })), 201)).data;
  await body(await publicRoute.GET(req(`public/summary?tahun=${year}`)), 404);
  await body(await approveRoute.PUT(req("approve", "PUT", adminToken), ctx(draft.id)));
  assert.equal((await body(await publicRoute.GET(req(`public/summary?tahun=${year}`)))).data.total_rtlh, 20);
  const draft2 = (await body(await draftRoute.POST(req("draft", "POST", adminToken, { dataset_id: uploaded.id })), 201)).data;
  await body(await approveRoute.PUT(req("approve", "PUT", adminToken), ctx(draft2.id)));
  assert.equal(await prisma.publikasi.count({ where: { tahunAktif: year } }), 1);
  assert.equal((await prisma.publikasi.findUniqueOrThrow({ where: { id: draft.id } })).status, "DITARIK");
  await body(await unpublishRoute.PUT(req("unpublish", "PUT", adminToken), ctx(draft2.id)));
  await body(await publicRoute.GET(req(`public/summary?tahun=${year}`)), 404);
  await body(await logoutRoute.POST(req("auth/logout", "POST", staffToken)), 204);
  await body(await meRoute.GET(req("auth/me", "GET", staffToken)), 401);
  await body(await userRoute.DELETE(req("users", "DELETE", adminToken), ctx(staff.id)), 204);
  await body(await loginRoute.POST(req("auth/login", "POST", undefined, { email: staffEmail, password })), 401);
  console.log("PASS: real MySQL + route handlers: auth/RBAC, anonymous XLSX, worker, scores, corrections, statistics, publication replacement/withdrawal, logout and deactivation.");
} finally {
  await prisma.publikasi.deleteMany({ where: { datasetId: { in: datasetIds } } });
  await prisma.dataset.deleteMany({ where: { id: { in: datasetIds } } });
  if (statsId) await prisma.statistikProgram.delete({ where: { id: statsId } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.loginThrottle.deleteMany({ where: { key: { in: emails.map(email => createHash("sha256").update(email).digest("hex")) } } });
  await prisma.$disconnect();
}
